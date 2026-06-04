import { MemberRepository } from '../repositories/MemberRepository.js';
import { ContributionRepository } from '../repositories/ContributionRepository.js';
import { Member, MemberStatus } from '../domain/Member.js';

export class MemberService {
  constructor(
    private memberRepository: MemberRepository,
    private contributionRepository: ContributionRepository
  ) {}

  async createMember(data: any, edirId: string): Promise<Member> {
    // Check if email already exists
    const existingMember = await this.memberRepository.findByEmail(data.email);
    if (existingMember) {
      throw new Error('Email already registered');
    }

    const member = new Member(
      null,
      data.firstName,
      data.lastName,
      data.phone,
      data.email,
      MemberStatus.ACTIVE,
      edirId,
      new Date(),
      data.photoUrl,
      data.address,
      data.emergencyContact,
      data.dependents || []
    );
    return await this.memberRepository.save(member);
  }

  async getAllMembers(
    edirId: string,
    options?: { page?: number; limit?: number; sortBy?: string; sortOrder?: 'asc' | 'desc' }
  ): Promise<{ members: Member[]; total: number; page: number; totalPages: number }> {
    return await this.memberRepository.findAll(edirId, options);
  }

  async getMemberById(id: string): Promise<Member | null> {
    return await this.memberRepository.findById(id);
  }

  async updateMember(id: string, data: any): Promise<Member> {
    const member = await this.memberRepository.findById(id);
    if (!member) throw new Error('Member not found');
    
    if (data.firstName) member.firstName = data.firstName;
    if (data.lastName) member.lastName = data.lastName;
    if (data.phone) member.phone = data.phone;
    if (data.email) member.email = data.email;
    if (data.address) member.address = data.address;
    if (data.emergencyContact) member.emergencyContact = data.emergencyContact;
    if (data.photoUrl) member.photoUrl = data.photoUrl;
    if (data.status) member.status = data.status;
    if (data.dependents) member.dependents = data.dependents;

    return await this.memberRepository.save(member);
  }

  async deleteMember(id: string): Promise<boolean> {
    return await this.memberRepository.deleteById(id);
  }

  async addDependent(memberId: string, dependent: { name: string; dob?: Date; relationship: string; relationshipComment?: string; phone?: string }): Promise<Member> {
    const member = await this.memberRepository.findById(memberId);
    if (!member) throw new Error('Member not found');
    
    member.dependents.push(dependent);
    return await this.memberRepository.save(member);
  }

  async removeDependent(memberId: string, dependentIndex: number): Promise<Member> {
    const member = await this.memberRepository.findById(memberId);
    if (!member) throw new Error('Member not found');
    
    if (dependentIndex < 0 || dependentIndex >= member.dependents.length) {
      throw new Error('Dependent not found');
    }
    
    member.dependents.splice(dependentIndex, 1);
    return await this.memberRepository.save(member);
  }

  async getProfile(memberId: string, edirId: string): Promise<any> {
    const [member, stats] = await Promise.all([
      this.memberRepository.findById(memberId),
      this.contributionRepository.getMemberStats(memberId)
    ]);

    if (!member) throw new Error('Member not found');
    
    return {
      ...member.toJSON(),
      stats
    };
  }

  async getAdminProfile(edirId: string): Promise<any> {
    const totalManaged = await this.contributionRepository.getGlobalTotal(edirId);
    return {
      totalManagedFunds: totalManaged
    };
  }
}
