import mongoose from 'mongoose';
import { ContributionModel, IContributionDocument } from '../models/ContributionModel.js';
import { Contribution, ContributionStatus } from '../domain/Contribution.js';

export class ContributionRepository {
  private mapToEntity(doc: IContributionDocument): Contribution {
    return new Contribution(
      doc._id.toString(),
      doc.memberId.toString(),
      doc.amount,
      doc.month,
      doc.year,
      doc.status as ContributionStatus,
      doc.edirId.toString(),
      doc.paymentDate,
      (doc as any).createdAt,
      (doc as any).updatedAt
    );
  }

  async findById(id: string): Promise<Contribution | null> {
    const doc = await ContributionModel.findById(id);
    return doc ? this.mapToEntity(doc) : null;
  }

  async findByMember(memberId: string, edirId: string): Promise<Contribution[]> {
    const docs = await ContributionModel.find({ memberId, edirId }).sort({ year: -1, month: -1 });
    return docs.map((doc: IContributionDocument) => this.mapToEntity(doc));
  }

  async save(contribution: Contribution): Promise<Contribution> {
    const data = {
      memberId: contribution.memberId,
      amount: contribution.amount,
      month: contribution.month,
      year: contribution.year,
      status: contribution.status,
      edirId: contribution.edirId,
      paymentDate: contribution.paymentDate,
    };

    if (contribution.id) {
      const doc = await ContributionModel.findByIdAndUpdate(contribution.id, data, { new: true });
      if (!doc) throw new Error('Contribution not found');
      return this.mapToEntity(doc);
    } else {
      const doc = await ContributionModel.create(data);
      return this.mapToEntity(doc);
    }
  }

  async getMonthlyStats(month: number, year: number, edirId: string): Promise<{ total: number, paidCount: number, totalCount: number }> {
    const docs = await ContributionModel.find({ month, year, edirId });
    const paidCount = docs.filter((d: any) => d.status === ContributionStatus.PAID).length;
    return {
      total: docs.reduce((acc: number, d: any) => acc + (d.status === ContributionStatus.PAID ? d.amount : 0), 0),
      paidCount,
      totalCount: docs.length
    };
  }

  async getGlobalTotal(edirId: string): Promise<number> {
    const result = await ContributionModel.aggregate([
      { $match: { edirId: new mongoose.Types.ObjectId(edirId), status: ContributionStatus.PAID } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    return result.length > 0 ? result[0].total : 0;
  }

  async deductFunds(amount: number, description: string, edirId: string, funeralCaseId: string): Promise<void> {
    // Create a negative contribution record (disbursement/expense)
    await ContributionModel.create({
      memberId: new mongoose.Types.ObjectId(funeralCaseId), // Link to case
      amount: -amount, // Negative amount for deduction
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      status: ContributionStatus.PAID,
      edirId: new mongoose.Types.ObjectId(edirId),
      paymentDate: new Date(),
      notes: `Disbursement: ${description}`
    });
  }

  async getRecentActivities(edirId: string, limit: number = 5): Promise<any[]> {
    const docs = await ContributionModel.find({ edirId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate({
        path: 'memberId',
        select: 'firstName lastName',
        model: 'Member'
      });
    return docs;
  }

  async findByEdir(edirId: string): Promise<Contribution[]> {
    const docs = await ContributionModel.find({ edirId }).sort({ year: -1, month: -1 });
    return docs.map((doc: IContributionDocument) => this.mapToEntity(doc));
  }

  async getMemberStats(memberId: string): Promise<{ totalAmount: number, paidMonths: number }> {
    const result = await ContributionModel.aggregate([
      { $match: { memberId: new mongoose.Types.ObjectId(memberId), status: ContributionStatus.PAID } },
      { $group: { _id: null, totalAmount: { $sum: '$amount' }, paidMonths: { $sum: 1 } } }
    ]);
    return result.length > 0 ? { 
      totalAmount: result[0].totalAmount, 
      paidMonths: result[0].paidMonths 
    } : { 
      totalAmount: 0, 
      paidMonths: 0 
    };
  }

  async exists(memberId: string, month: number, year: number, edirId: string): Promise<boolean> {
    const doc = await ContributionModel.findOne({ memberId, month, year, edirId, status: ContributionStatus.PAID });
    return !!doc;
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await ContributionModel.findByIdAndDelete(id);
    return !!result;
  }
}
