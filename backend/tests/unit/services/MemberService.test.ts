/**
 * MemberService Unit Tests
 */

import { MemberService } from '../../../src/services/MemberService.js';
import { MemberRepository } from '../../../src/repositories/MemberRepository.js';
import { Member, MemberStatus } from '../../../src/domain/Member.js';

// Mock the repository
jest.mock('../../../src/repositories/MemberRepository.js', () => {
  return {
    MemberRepository: jest.fn().mockImplementation(() => ({
      create: jest.fn(),
      save: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      deleteById: jest.fn(),
      addDependent: jest.fn(),
    })),
  };
});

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
        memberData.phone,
        memberData.email,
        MemberStatus.ACTIVE,
        memberData.edirId,
        new Date(),
        undefined,
        undefined,
        undefined,
        [],
        new Date(),
        new Date(),
        memberData.monthlyContribution
      );

      mockMemberRepository.save.mockResolvedValue(expectedMember);

      const result = await memberService.createMember(memberData);

      expect(result).toBeDefined();
      expect(result.firstName).toBe(memberData.firstName);
      expect(result.email).toBe(memberData.email);
      expect(mockMemberRepository.save).toHaveBeenCalledWith(expect.any(Member));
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
          '+251922222222',
          'existing@example.com',
          MemberStatus.ACTIVE,
          'edir-id',
          new Date(),
          undefined,
          undefined,
          undefined,
          [],
          new Date(),
          new Date(),
          100
        )
      );

      await expect(memberService.createMember(memberData)).rejects.toThrow('Email already registered');
    });
  });

  describe('getAllMembers', () => {
    it('should return paginated members', async () => {
      const mockMembers = [
        new Member('1', 'John', 'Doe', '+251911111111', 'john@example.com', MemberStatus.ACTIVE, 'edir-id', new Date(), undefined, undefined, undefined, [], new Date(), new Date(), 100),
        new Member('2', 'Jane', 'Doe', '+251922222222', 'jane@example.com', MemberStatus.ACTIVE, 'edir-id', new Date(), undefined, undefined, undefined, [], new Date(), new Date(), 100),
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
        '+251911111111',
        'john@example.com',
        MemberStatus.ACTIVE,
        'edir-id',
        new Date(),
        undefined,
        undefined,
        undefined,
        [],
        new Date(),
        new Date(),
        100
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
        '+251911111111',
        'john@example.com',
        MemberStatus.ACTIVE,
        'edir-id',
        new Date(),
        undefined,
        undefined,
        undefined,
        [],
        new Date(),
        new Date(),
        100
      );

      mockMemberRepository.findById.mockResolvedValue(existingMember);
      mockMemberRepository.save.mockResolvedValue({
        ...existingMember,
        firstName: 'Jane',
      } as Member);

      const result = await memberService.updateMember('member-id', { firstName: 'Jane' });

      expect(result).toBeDefined();
      expect(mockMemberRepository.save).toHaveBeenCalled();
    });

    it('should throw error for non-existent member', async () => {
      mockMemberRepository.findById.mockResolvedValue(null);

      await expect(
        memberService.updateMember('non-existent', { firstName: 'Jane' })
      ).rejects.toThrow('Member not found');
    });
  });

  describe('deleteMember', () => {
    it('should delete member successfully', async () => {
      mockMemberRepository.deleteById.mockResolvedValue(true);

      const result = await memberService.deleteMember('member-id');

      expect(result).toBe(true);
      expect(mockMemberRepository.deleteById).toHaveBeenCalledWith('member-id');
    });
  });

  describe('addDependent', () => {
    it('should add dependent to member', async () => {
      const member = new Member(
        'member-id',
        'John',
        'Doe',
        '+251911111111',
        'john@example.com',
        MemberStatus.ACTIVE,
        'edir-id',
        new Date(),
        undefined,
        undefined,
        undefined,
        [],
        new Date(),
        new Date(),
        100
      );

      mockMemberRepository.findById.mockResolvedValue(member);
      mockMemberRepository.save.mockResolvedValue({
        ...member,
        dependents: [{ name: 'Spouse', relationship: 'SPOUSE', dob: new Date('1990-01-01') }],
      } as Member);

      const result = await memberService.addDependent('member-id', {
        name: 'Spouse',
        relationship: 'SPOUSE',
        dob: new Date('1990-01-01'),
      });

      expect(result).toBeDefined();
      expect(result.dependents).toHaveLength(1);
      expect(mockMemberRepository.save).toHaveBeenCalled();
    });
  });
});
