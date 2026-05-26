import { MemberModel, IMemberDocument } from '../models/MemberModel.js';
import { Member, MemberStatus } from '../domain/Member.js';

export class MemberRepository {
  private mapToEntity(doc: IMemberDocument): Member {
    // Map dependents with new field structure
    const dependents = doc.dependents?.map((dep: any) => ({
      name: dep.name,
      dob: dep.dob,
      relationship: dep.relationship || dep.relation || 'Other', // Handle old 'relation' field
      relationshipComment: dep.relationshipComment,
      phone: dep.phone,
    })) || [];

    return new Member(
      doc._id.toString(),
      doc.firstName,
      doc.lastName,
      doc.phone,
      doc.email,
      doc.status as MemberStatus,
      doc.edirId.toString(),
      doc.registrationDate,
      doc.photoUrl,
      doc.address,
      doc.emergencyContact,
      dependents,
      (doc as any).createdAt,
      (doc as any).updatedAt
    );
  }

  async findByEmail(email: string): Promise<Member | null> {
    const doc = await MemberModel.findOne({ email });
    return doc ? this.mapToEntity(doc) : null;
  }

  async findById(id: string): Promise<Member | null> {
    const doc = await MemberModel.findById(id);
    return doc ? this.mapToEntity(doc) : null;
  }

  async findAll(
    edirId: string,
    options?: { page?: number; limit?: number; sortBy?: string; sortOrder?: 'asc' | 'desc' }
  ): Promise<{ members: Member[]; total: number; page: number; totalPages: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;
    
    const sortField = options?.sortBy || 'firstName';
    const sortDirection = options?.sortOrder === 'desc' ? -1 : 1;
    
    const [docs, total] = await Promise.all([
      MemberModel.find({ edirId })
        .sort({ [sortField]: sortDirection, lastName: sortDirection })
        .skip(skip)
        .limit(limit),
      MemberModel.countDocuments({ edirId, isDeleted: false }),
    ]);
    
    const totalPages = Math.ceil(total / limit);
    
    return {
      members: docs.map((doc: IMemberDocument) => this.mapToEntity(doc)),
      total,
      page,
      totalPages,
    };
  }

  async save(member: Member): Promise<Member> {
    const data = {
      firstName: member.firstName,
      lastName: member.lastName,
      phone: member.phone,
      email: member.email,
      status: member.status,
      edirId: member.edirId,
      registrationDate: member.registrationDate,
      photoUrl: member.photoUrl,
      address: member.address,
      emergencyContact: member.emergencyContact,
      dependents: member.dependents,
    };

    if (member.id) {
      const doc = await MemberModel.findByIdAndUpdate(member.id, data, { new: true });
      if (!doc) throw new Error('Member not found');
      return this.mapToEntity(doc);
    } else {
      const doc = await MemberModel.create(data);
      return this.mapToEntity(doc);
    }
  }

  async count(edirId: string): Promise<number> {
    return await MemberModel.countDocuments({ edirId });
  }

  async deleteById(id: string): Promise<boolean> {
    // Soft delete - mark as deleted instead of removing
    const result = await MemberModel.findByIdAndUpdate(
      id,
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    );
    return !!result;
  }

  async restore(id: string): Promise<boolean> {
    const result = await MemberModel.findByIdAndUpdate(
      id,
      { isDeleted: false, deletedAt: null },
      { new: true }
    );
    return !!result;
  }
}
