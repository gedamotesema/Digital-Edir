import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { ContributionService } from '../ContributionService.js';
import { ContributionRepository } from '../../repositories/ContributionRepository.js';
import { NotificationService } from '../NotificationService.js';
import { FuneralCaseRepository } from '../../repositories/FuneralCaseRepository.js';
import { ContributionStatus } from '../../domain/Contribution.js';

describe('ContributionService Unit Tests', () => {
  let contributionService: ContributionService;
  let mockRepo: jest.Mocked<ContributionRepository>;
  let mockNotify: jest.Mocked<NotificationService>;
  let mockFuneralRepo: jest.Mocked<FuneralCaseRepository>;

  beforeEach(() => {
    mockRepo = {
      save: jest.fn(),
      findByMember: jest.fn(),
      getMonthlyStats: jest.fn(),
      deleteById: jest.fn(),
      exists: jest.fn(),
      getGlobalTotal: jest.fn(),
      getRecentActivities: jest.fn(),
      findByEdir: jest.fn(),
    } as any;
    mockNotify = {
      createNotification: jest.fn(),
    } as any;
    mockFuneralRepo = {
      getActiveCount: jest.fn(),
    } as any;
    contributionService = new ContributionService(mockRepo, mockNotify, mockFuneralRepo);
  });

  it('should record a payment and trigger a notification', async () => {
    const memberId = 'mem123';
    const amount = 500;
    const month = 3;
    const year = 2026;
    const edirId = 'edir123';

    mockRepo.exists.mockResolvedValue(false);
    mockRepo.save.mockResolvedValue({ id: 'cont123', amount } as any);

    await contributionService.recordPayment(memberId, amount, month, year, edirId);

    expect(mockRepo.exists).toHaveBeenCalledWith(memberId, month, year, edirId);
    expect(mockRepo.save).toHaveBeenCalled();
    expect(mockNotify.createNotification).toHaveBeenCalledWith(
      memberId,
      'Payment Recorded',
      expect.stringContaining('500 ETB'),
      'PAYMENT',
      edirId
    );
  });

  it('should fetch members for an edir', async () => {
    await contributionService.getEdirContributions('edir1');
    expect(mockRepo.findByEdir).toHaveBeenCalledWith('edir1');
  });

  it('should fetch dashboard stats for the current month', async () => {
    mockRepo.getMonthlyStats.mockResolvedValue({ total: 1000, paidCount: 2, totalCount: 10 } as any);
    mockRepo.getGlobalTotal.mockResolvedValue(5000);
    mockRepo.getRecentActivities.mockResolvedValue([]);
    mockFuneralRepo.getActiveCount.mockResolvedValue(1);

    const stats = await contributionService.getDashboardStats('edir1');
    
    expect(stats.total).toBe(5000);
    expect(mockRepo.getMonthlyStats).toHaveBeenCalled();
  });
});
