/**
 * MemberService Unit Tests
 */

import { MemberService } from '../../../src/services/MemberService.js';
import { MemberRepository } from '../../../src/repositories/MemberRepository.js';
import { Member } from '../../../src/domain/Member.js';

// Mock the repository
jest.mock('../../../src/repositories/MemberRepository.js');

describe('MemberService', () => {
  let memberService: MemberService;
  let mockMemberRepository: jest.Mocked<MemberRepository>;

  beforeEach(() => {
    mockMemberRepository = new MemberRepository() as jest.Mocked<MemberRepository>;
    memberService = new MemberService(mockMemberRepository);
  });

  describe('createMember', () => {
    it('should create a new member successfully', async () => {
      const memberData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '+251911111111',
        edirId: 'edir-id',
        monthlyContribution: 100,
      };

      const expectedMember = new Member(
        'new-id',
        memberData.firstName,
        memberData.lastName,
        memberData.email,
        memberData.phone,
        memberData.edirId,
        new Date(),
        'ACTIVE',
        memberData.monthlyContribution,
        new Date(),
        new Date()
      );

      mockMemberRepository.create.mockResolvedValue(expectedMember);

      const result = await memberService.createMember(memberData);

      expect(result).toBeDefined();
      expect(result.firstName).toBe(memberData.firstName);
      expect(result.email).toBe(memberData.email);
      expect(mockMemberRepository.create).toHaveBeenCalledWith(expect.any(Member));
    });

    it('should throw error if email already exists', async () => {
      const memberData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'existing@example.com',
        phone: '+251911111111',
        edirId: 'edir-id',
        monthlyContribution: 100,
      };

      mockMemberRepository.findByEmail.mockResolvedValue(
        new Member(
          'existing-id',
          'Existing',
          'User',
          'existing@example.com',
          '+251922222222',
          'edir-id',
          new Date(),
          'ACTIVE',
          100,
          new Date(),
          new Date()
        )
      );

      await expect(memberService.createMember(memberData)).rejects.toThrow('Email already registered');
    });
  });

  describe('getAllMembers', () => {
    it('should return paginated members', async () => {
      const mockMembers = [
        new Member('1', 'John', 'Doe', 'john@example.com', '+251911111111', 'edir-id', new Date(), 'ACTIVE', 100, new Date(), new Date()),
        new Member('2', 'Jane', 'Doe', 'jane@example.com', '+251922222222', 'edir-id', new Date(), 'ACTIVE', 100, new Date(), new Date()),
      ];

      mockMemberRepository.findAll.mockResolvedValue({
        members: mockMembers,
        total: 2,
        page: 1,
        totalPages: 1,
      });

      const result = await memberService.getAllMembers('edir-id', { page: 1, limit: 10 });

      expect(result.members).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.page).toBe(1);
    });

    it('should filter by status', async () => {
      mockMemberRepository.findAll.mockResolvedValue({
        members: [],
        total: 0,
        page: 1,
        totalPages: 0,
      });

      await memberService.getAllMembers('edir-id', { page: 1, limit: 10, status: 'ACTIVE' });

      expect(mockMemberRepository.findAll).toHaveBeenCalledWith(
        'edir-id',
        expect.objectContaining({ status: 'ACTIVE' })
      );
    });
  });

  describe('getMemberById', () => {
    it('should return member by id', async () => {
      const mockMember = new Member(
        'member-id',
        'John',
        'Doe',
        'john@example.com',
        '+251911111111',
        'edir-id',
        new Date(),
        'ACTIVE',
        100,
        new Date(),
        new Date()
      );

      mockMemberRepository.findById.mockResolvedValue(mockMember);

      const result = await memberService.getMemberById('member-id', 'edir-id');

      expect(result).toBeDefined();
      expect(result?.id).toBe('member-id');
    });

    it('should return null for non-existent member', async () => {
      mockMemberRepository.findById.mockResolvedValue(null);

      const result = await memberService.getMemberById('non-existent', 'edir-id');

      expect(result).toBeNull();
    });
  });

  describe('updateMember', () => {
    it('should update member successfully', async () => {
      const existingMember = new Member(
        'member-id',
        'John',
        'Doe',
        'john@example.com',
        '+251911111111',
        'edir-id',
        new Date(),
        'ACTIVE',
        100,
        new Date(),
        new Date()
      );

      mockMemberRepository.findById.mockResolvedValue(existingMember);
      mockMemberRepository.update.mockResolvedValue({
        ...existingMember,
        firstName: 'Jane',
      } as Member);

      const result = await memberService.updateMember('member-id', 'edir-id', { firstName: 'Jane' });

      expect(result).toBeDefined();
      expect(mockMemberRepository.update).toHaveBeenCalled();
    });

    it('should throw error for non-existent member', async () => {
      mockMemberRepository.findById.mockResolvedValue(null);

      await expect(
        memberService.updateMember('non-existent', 'edir-id', { firstName: 'Jane' })
      ).rejects.toThrow('Member not found');
    });
  });

  describe('deleteMember', () => {
    it('should delete member successfully', async () => {
      mockMemberRepository.delete.mockResolvedValue(true);

      const result = await memberService.deleteMember('member-id', 'edir-id');

      expect(result).toBe(true);
      expect(mockMemberRepository.delete).toHaveBeenCalledWith('member-id', 'edir-id');
    });
  });

  describe('addDependent', () => {
    it('should add dependent to member', async () => {
      const member = new Member(
        'member-id',
        'John',
        'Doe',
        'john@example.com',
        '+251911111111',
        'edir-id',
        new Date(),
        'ACTIVE',
        100,
        new Date(),
        new Date(),
        []
      );

      mockMemberRepository.findById.mockResolvedValue(member);
      mockMemberRepository.addDependent.mockResolvedValue({
        ...member,
        dependents: [{ name: 'Spouse', relationship: 'SPOUSE', dob: new Date('1990-01-01') }],
      } as Member);

      const result = await memberService.addDependent('member-id', 'edir-id', {
        name: 'Spouse',
        relationship: 'SPOUSE',
        dob: new Date('1990-01-01'),
      });

      expect(result).toBeDefined();
      expect(result.dependents).toHaveLength(1);
      expect(mockMemberRepository.addDependent).toHaveBeenCalled();
    });
  });
});
