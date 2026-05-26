import { FuneralCaseModel, IFuneralCaseDocument } from '../models/FuneralCaseModel.js';
import { FuneralCase, CaseStatus } from '../domain/FuneralCase.js';

export class FuneralCaseRepository {
  private mapToEntity(doc: IFuneralCaseDocument): FuneralCase {
    return new FuneralCase(
      doc._id?.toString() || '',
      doc.deceasedType || 'MEMBER',
      doc.deceasedMemberId?.toString() || '',
      doc.deceasedDependentId?.toString() || null,
      doc.beneficiaryId?.toString() || '',
      doc.incidentDate || new Date(),
      (doc.status as CaseStatus) || CaseStatus.OPEN,
      doc.amountDisbursed || 0,
      doc.description || '',
      doc.edirId?.toString() || '',
      doc.deathCertificateUrl || null,
      doc.disbursements || [],
      (doc as any).createdAt,
      (doc as any).updatedAt
    );
  }

  async findById(id: string): Promise<FuneralCase | null> {
    const doc = await FuneralCaseModel.findById(id)
      .populate('deceasedMemberId')
      .populate('beneficiaryId');
    
    if (!doc) return null;
    
    const entity = this.mapToEntity(doc);
    
    // Add populated names
    if (doc.deceasedMemberId && typeof doc.deceasedMemberId === 'object' && 'firstName' in doc.deceasedMemberId) {
      (entity as any).deceasedMemberName = `${(doc.deceasedMemberId as any).firstName} ${(doc.deceasedMemberId as any).lastName}`;
      
      // If deceased is a dependent, extract dependent name from the member's dependents
      if (entity.deceasedType === 'DEPENDENT' && entity.deceasedDependentId) {
        const depIndex = parseInt(entity.deceasedDependentId.split('_dep_')[1] || '-1');
        const dependents = (doc.deceasedMemberId as any).dependents || [];
        if (depIndex >= 0 && depIndex < dependents.length) {
          (entity as any).deceasedDependentName = dependents[depIndex].name;
        }
      }
    }
    if (doc.beneficiaryId && typeof doc.beneficiaryId === 'object' && 'firstName' in doc.beneficiaryId) {
      (entity as any).beneficiaryName = `${(doc.beneficiaryId as any).firstName} ${(doc.beneficiaryId as any).lastName}`;
    }
    
    return entity;
  }

  async findAll(edirId: string): Promise<FuneralCase[]> {
    const docs = await FuneralCaseModel.find({ edirId })
      .populate('deceasedMemberId')
      .populate('beneficiaryId')
      .sort({ incidentDate: -1 });
    return docs.map(doc => {
      const entity = this.mapToEntity(doc);
      if (doc.deceasedMemberId && typeof doc.deceasedMemberId === 'object' && 'firstName' in doc.deceasedMemberId) {
        (entity as any).deceasedMemberName = `${(doc.deceasedMemberId as any).firstName} ${(doc.deceasedMemberId as any).lastName}`;
      }
      if (doc.beneficiaryId && typeof doc.beneficiaryId === 'object' && 'firstName' in doc.beneficiaryId) {
        (entity as any).beneficiaryName = `${(doc.beneficiaryId as any).firstName} ${(doc.beneficiaryId as any).lastName}`;
      }
      return entity;
    });
  }

  async save(funeralCase: FuneralCase): Promise<FuneralCase> {
    const data: any = {
      deceasedType: funeralCase.deceasedType,
      deceasedMemberId: funeralCase.deceasedMemberId,
      beneficiaryId: funeralCase.beneficiaryId,
      incidentDate: funeralCase.incidentDate,
      status: funeralCase.status,
      amountDisbursed: funeralCase.amountDisbursed,
      description: funeralCase.description,
      deathCertificateUrl: funeralCase.deathCertificateUrl,
      edirId: funeralCase.edirId,
      disbursements: funeralCase.disbursements,
    };
    // Only add deceasedDependentId if it exists
    if (funeralCase.deceasedDependentId) {
      data.deceasedDependentId = funeralCase.deceasedDependentId;
    }

    if (funeralCase.id) {
      const doc = await FuneralCaseModel.findByIdAndUpdate(funeralCase.id, data, { new: true });
      if (!doc) throw new Error('Funeral Case not found');
      return this.mapToEntity(doc);
    } else {
      const doc = await FuneralCaseModel.create(data);
      return this.mapToEntity(doc);
    }
  }

  async getActiveCount(edirId: string): Promise<number> {
    return await FuneralCaseModel.countDocuments({ edirId, status: { $ne: CaseStatus.CLOSED } });
  }

  async findByMemberId(memberId: string): Promise<FuneralCase[]> {
    const docs = await FuneralCaseModel.find({ 
      $or: [
        { deceasedMemberId: memberId },
        { beneficiaryId: memberId }
      ]
    })
      .populate('deceasedMemberId')
      .populate('beneficiaryId')
      .sort({ incidentDate: -1 });
    return docs.map(doc => {
      const entity = this.mapToEntity(doc);
      if (doc.deceasedMemberId && typeof doc.deceasedMemberId === 'object' && 'firstName' in doc.deceasedMemberId) {
        (entity as any).deceasedMemberName = `${(doc.deceasedMemberId as any).firstName} ${(doc.deceasedMemberId as any).lastName}`;
      }
      if (doc.beneficiaryId && typeof doc.beneficiaryId === 'object' && 'firstName' in doc.beneficiaryId) {
        (entity as any).beneficiaryName = `${(doc.beneficiaryId as any).firstName} ${(doc.beneficiaryId as any).lastName}`;
      }
      return entity;
    });
  }
}
