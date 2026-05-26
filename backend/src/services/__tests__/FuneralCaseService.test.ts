import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { FuneralCaseService } from '../FuneralCaseService.js';
import { FuneralCaseRepository } from '../../repositories/FuneralCaseRepository.js';
import { ContributionRepository } from '../../repositories/ContributionRepository.js';
import { CaseStatus } from '../../domain/FuneralCase.js';

describe('FuneralCaseService Unit Tests', () => {
  let funeralCaseService: FuneralCaseService;
  let mockRepo: jest.Mocked<FuneralCaseRepository>;
  let mockContributionRepo: jest.Mocked<ContributionRepository>;

  beforeEach(() => {
    mockRepo = {
      save: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      getActiveCount: jest.fn(),
      findByMemberId: jest.fn(),
    } as any;
    mockContributionRepo = {
      getGlobalTotal: jest.fn(),
    } as any;
    funeralCaseService = new FuneralCaseService(mockRepo, mockContributionRepo);
  });

  it('should open a new case correctly', async () => {
    const memberId = 'mem1';
    const edirId = 'edir1';
    const incidentDate = new Date();
    const desc = 'Incident description';

    mockRepo.save.mockResolvedValue({ id: 'case1' } as any);

    await funeralCaseService.openCase(memberId, incidentDate, desc, edirId);

    expect(mockRepo.save).toHaveBeenCalled();
  });

  it('should disburse funds and update status', async () => {
    const existingCase = {
      id: 'case1',
      amountDisbursed: 1000,
      edirId: 'edir1',
      save: jest.fn()
    };
    mockRepo.findById.mockResolvedValue(existingCase as any);
    mockContributionRepo.getGlobalTotal.mockResolvedValue(5000); // 5000 total, 1000 already used, 500 more is fine

    await funeralCaseService.disburseFunds('case1', 500);

    expect(existingCase.amountDisbursed).toBe(1500);
    expect(mockRepo.save).toHaveBeenCalledWith(existingCase as any);
  });
});
