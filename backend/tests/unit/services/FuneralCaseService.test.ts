/**
 * FuneralCaseService Unit Tests
 */

import { FuneralCaseService } from '../../../src/services/FuneralCaseService.js';
import { FuneralCaseRepository } from '../../../src/repositories/FuneralCaseRepository.js';
import { MemberRepository } from '../../../src/repositories/MemberRepository.js';
import { ContributionRepository } from '../../../src/repositories/ContributionRepository.js';
import { FuneralCase, CaseStatus } from '../../../src/domain/FuneralCase.js';
import { Member } from '../../../src/domain/Member.js';

// Mock repositories
jest.mock('../../../src/repositories/FuneralCaseRepository.js', () => {
  return {
    FuneralCaseRepository: jest.fn().mockImplementation(() => ({
      create: jest.fn(),
      save: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
    })),
  };
});
jest.mock('../../../src/repositories/MemberRepository.js', () => {
  return {
    MemberRepository: jest.fn().mockImplementation(() => ({
      findById: jest.fn(),
    })),
  };
});
jest.mock('../../../src/repositories/ContributionRepository.js', () => {
  return {
    ContributionRepository: jest.fn().mockImplementation(() => ({
      getGlobalTotal: jest.fn(),
      deductFunds: jest.fn(),
    })),
  };
});

describe('FuneralCaseService', () => {
  let funeralCaseService: FuneralCaseService;
  let mockFuneralCaseRepository: jest.Mocked<FuneralCaseRepository>;
  let mockMemberRepository: jest.Mocked<MemberRepository>;
  let mockContributionRepository: jest.Mocked<ContributionRepository>;

  beforeEach(() => {
    mockFuneralCaseRepository = new FuneralCaseRepository() as jest.Mocked<FuneralCaseRepository>;
    mockMemberRepository = new MemberRepository() as jest.Mocked<MemberRepository>;
    mockContributionRepository = new ContributionRepository() as jest.Mocked<ContributionRepository>;

    funeralCaseService = new FuneralCaseService(
      mockFuneralCaseRepository,
      mockMemberRepository,
      mockContributionRepository
    );
  });

  describe('openCase', () => {
    it('should create a funeral case for member', async () => {
      const caseData = {
        deceasedType: 'MEMBER' as const,
        deceasedMemberId: 'member-id',
        deceasedDependentId: null,
        beneficiaryId: 'beneficiary-id',
        incidentDate: new Date(),
        description: 'Test case',
        deathCertificateUrl: null,
        edirId: 'edir-id',
      };

      mockMemberRepository.findById.mockResolvedValue(
        new Member('member-id', 'John', 'Doe', 'john@example.com', '+251911111111', 'edir-id', new Date(), 'ACTIVE', 100, new Date(), new Date())
      );

      const expectedCase = new FuneralCase(
        'new-case-id',
        'MEMBER',
        'member-id',
        null,
        'beneficiary-id',
        caseData.incidentDate,
        CaseStatus.OPEN,
        0,
        'Test case',
        'edir-id',
        null,
        [],
        new Date(),
        new Date()
      );

      mockFuneralCaseRepository.save.mockResolvedValue(expectedCase);

      const result = await funeralCaseService.openCase(caseData);

      expect(result).toBeDefined();
      expect(result.deceasedType).toBe('MEMBER');
      expect(result.status).toBe(CaseStatus.OPEN);
      expect(mockFuneralCaseRepository.save).toHaveBeenCalled();
    });

    it('should create a funeral case for dependent', async () => {
      const caseData = {
        deceasedType: 'DEPENDENT' as const,
        deceasedMemberId: 'member-id',
        deceasedDependentId: 'member-id_dep_0',
        beneficiaryId: 'beneficiary-id',
        incidentDate: new Date(),
        description: 'Test dependent case',
        deathCertificateUrl: null,
        edirId: 'edir-id',
      };

      mockMemberRepository.findById.mockResolvedValue(
        new Member(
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
          [{ name: 'Spouse', relationship: 'SPOUSE', dob: new Date('1990-01-01') }]
        )
      );

      const expectedCase = new FuneralCase(
        'new-case-id',
        'DEPENDENT',
        'member-id',
        'member-id_dep_0',
        'beneficiary-id',
        caseData.incidentDate,
        CaseStatus.OPEN,
        0,
        'Test dependent case',
        'edir-id',
        null,
        [],
        new Date(),
        new Date()
      );

      mockFuneralCaseRepository.save.mockResolvedValue(expectedCase);

      const result = await funeralCaseService.openCase(caseData);

      expect(result).toBeDefined();
      expect(result.deceasedType).toBe('DEPENDENT');
      expect(result.deceasedDependentId).toBe('member-id_dep_0');
    });

    it('should throw error if deceased member not found', async () => {
      const caseData = {
        deceasedType: 'MEMBER' as const,
        deceasedMemberId: 'non-existent',
        deceasedDependentId: null,
        beneficiaryId: 'beneficiary-id',
        incidentDate: new Date(),
        description: 'Test case',
        deathCertificateUrl: null,
        edirId: 'edir-id',
      };

      mockMemberRepository.findById.mockResolvedValue(null);

      await expect(funeralCaseService.openCase(caseData)).rejects.toThrow('Deceased member not found');
    });
  });

  describe('disburseFunds', () => {
    it('should disburse funds successfully', async () => {
      const funeralCase = new FuneralCase(
        'case-id',
        'MEMBER',
        'member-id',
        null,
        'beneficiary-id',
        new Date(),
        CaseStatus.OPEN,
        0,
        'Test case',
        'edir-id',
        null,
        [],
        new Date(),
        new Date()
      );

      mockFuneralCaseRepository.findById.mockResolvedValue(funeralCase);
      mockContributionRepository.deductFunds.mockResolvedValue(true);

      const updatedCase = { ...funeralCase, amountDisbursed: 5000 };
      mockContributionRepository.getGlobalTotal.mockResolvedValue(10000);
      mockFuneralCaseRepository.save.mockResolvedValue(updatedCase as FuneralCase);

      const result = await funeralCaseService.disburseFunds(
        'case-id',
        'edir-id',
        5000,
        'Test disbursement',
        'cash'
      );

      expect(result).toBeDefined();
      expect(mockContributionRepository.deductFunds).toHaveBeenCalledWith(5000, 'Test disbursement', 'edir-id', 'case-id');
      expect(mockFuneralCaseRepository.save).toHaveBeenCalled();
    });

    it('should throw error if case is closed', async () => {
      const funeralCase = new FuneralCase(
        'case-id',
        'MEMBER',
        'member-id',
        null,
        'beneficiary-id',
        new Date(),
        CaseStatus.CLOSED,
        10000,
        'Test case',
        'edir-id',
        null,
        [],
        new Date(),
        new Date()
      );

      mockFuneralCaseRepository.findById.mockResolvedValue(funeralCase);

      await expect(
        funeralCaseService.disburseFunds('case-id', 'edir-id', 5000, 'Test', 'cash')
      ).rejects.toThrow('Cannot disburse funds for closed case');
    });

    it('should throw error if insufficient funds', async () => {
      const funeralCase = new FuneralCase(
        'case-id',
        'MEMBER',
        'member-id',
        null,
        'beneficiary-id',
        new Date(),
        CaseStatus.OPEN,
        0,
        'Test case',
        'edir-id',
        null,
        [],
        new Date(),
        new Date()
      );

      mockFuneralCaseRepository.findById.mockResolvedValue(funeralCase);
      mockContributionRepository.getGlobalTotal.mockResolvedValue(10000);
      mockContributionRepository.deductFunds.mockRejectedValue(new Error('Insufficient funds'));

      await expect(
        funeralCaseService.disburseFunds('case-id', 'edir-id', 50000, 'Test', 'cash')
      ).rejects.toThrow('Insufficient funds');
    });
  });

  describe('getAllCases', () => {
    it('should return all funeral cases', async () => {
      const mockCases = [
        new FuneralCase('1', 'MEMBER', 'm1', null, 'b1', new Date(), CaseStatus.OPEN, 0, 'Case 1', 'edir-id', null, [], new Date(), new Date()),
        new FuneralCase('2', 'MEMBER', 'm2', null, 'b2', new Date(), CaseStatus.CLOSED, 10000, 'Case 2', 'edir-id', null, [], new Date(), new Date()),
      ];

      mockFuneralCaseRepository.findAll.mockResolvedValue(mockCases);

      const result = await funeralCaseService.getAllCases('edir-id');

      expect(result).toHaveLength(2);
      expect(mockFuneralCaseRepository.findAll).toHaveBeenCalledWith('edir-id');
    });
  });

  describe('closeCase', () => {
    it('should close an open case', async () => {
      const funeralCase = new FuneralCase(
        'case-id',
        'MEMBER',
        'member-id',
        null,
        'beneficiary-id',
        new Date(),
        CaseStatus.OPEN,
        5000,
        'Test case',
        'edir-id',
        null,
        [],
        new Date(),
        new Date()
      );

      mockFuneralCaseRepository.findById.mockResolvedValue(funeralCase);

      const closedCase = { ...funeralCase, status: CaseStatus.CLOSED };
      mockFuneralCaseRepository.save.mockResolvedValue(closedCase as FuneralCase);

      const result = await funeralCaseService.closeCase('case-id', 'edir-id');

      expect(result).toBeDefined();
      expect(result.status).toBe(CaseStatus.CLOSED);
    });
  });
});
