import { ContributionRepository } from '../repositories/ContributionRepository.js';
import { Contribution, ContributionStatus } from '../domain/Contribution.js';
import { NotificationService } from './NotificationService.js';
import { FuneralCaseRepository } from '../repositories/FuneralCaseRepository.js';

export class ContributionService {
  constructor(
    private contributionRepository: ContributionRepository,
    private notificationService: NotificationService,
    private funeralCaseRepository: FuneralCaseRepository
  ) {}

  async recordPayment(memberId: string, amount: number, month: number, year: number, edirId: string): Promise<Contribution> {
    const exists = await this.contributionRepository.exists(memberId, month, year, edirId);
    if (exists) {
      throw new Error(`Contribution already recorded for ${month}/${year}`);
    }

    const contribution = new Contribution(
      null,
      memberId,
      amount,
      month,
      year,
      ContributionStatus.PAID,
      edirId,
      new Date()
    );
    const saved = await this.contributionRepository.save(contribution);
    
    // Trigger notification
    await this.notificationService.createNotification(
      memberId,
      'Payment Recorded',
      `Your payment of ${amount} ETB for month ${month}/${year} has been successfully recorded.`,
      'PAYMENT',
      edirId
    );

    return saved;
  }

  async getMemberContributions(memberId: string, edirId: string): Promise<Contribution[]> {
    return await this.contributionRepository.findByMember(memberId, edirId);
  }

  async getDashboardStats(edirId: string): Promise<any> {
    const now = new Date();
    const [monthlyStats, totalContributions, activeCasesCount, recentActivities] = await Promise.all([
      this.contributionRepository.getMonthlyStats(now.getMonth() + 1, now.getFullYear(), edirId),
      this.contributionRepository.getGlobalTotal(edirId),
      this.funeralCaseRepository.getActiveCount(edirId),
      this.contributionRepository.getRecentActivities(edirId, 5)
    ]);

    return {
      ...monthlyStats,
      total: totalContributions,
      monthlyTotal: monthlyStats.total,
      activeCasesCount,
      recentActivities
    };
  }

  async getMemberDashboardStats(memberId: string, edirId: string): Promise<any> {
    const [memberStats, recentActivities, activeCasesCount] = await Promise.all([
      this.contributionRepository.getMemberStats(memberId),
      this.contributionRepository.findByMember(memberId, edirId),
      this.funeralCaseRepository.getActiveCount(edirId) // Admins see all, members see counts too? Or just their own? Member view usually sees community status
    ]);

    return {
      total: memberStats.totalAmount,
      paidMonths: memberStats.paidMonths,
      recentActivities: recentActivities.slice(0, 5),
      activeCasesCount
    };
  }

  async getEdirContributions(edirId: string): Promise<Contribution[]> {
    return await this.contributionRepository.findByEdir(edirId);
  }

  async deleteContribution(id: string): Promise<boolean> {
    return await this.contributionRepository.deleteById(id);
  }
}
