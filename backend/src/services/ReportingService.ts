import { ContributionRepository } from '../repositories/ContributionRepository.js';
import { FuneralCaseRepository } from '../repositories/FuneralCaseRepository.js';

export class ReportingService {
  constructor(
    private contributionRepository: ContributionRepository,
    private funeralCaseRepository: FuneralCaseRepository
  ) {}

  async getFinancialSummary(month: number, year: number, edirId: string): Promise<any> {
    const [contributions, cases] = await Promise.all([
      this.contributionRepository.getMonthlyStats(month, year, edirId),
      this.funeralCaseRepository.findAll(edirId)
    ]);

    // Filter cases by month and year of incident
    const monthlyCases = cases.filter(c => {
      const date = new Date(c.incidentDate);
      return date.getMonth() + 1 === month && date.getFullYear() === year;
    });

    const totalDisbursed = monthlyCases.reduce((acc, c) => acc + c.amountDisbursed, 0);

    return {
      month,
      year,
      income: {
        contributions: contributions.total,
        paidMembers: contributions.paidCount,
        totalMembers: contributions.totalCount
      },
      expenses: {
        funeralPayouts: totalDisbursed,
        caseCount: monthlyCases.length
      },
      netBalance: contributions.total - totalDisbursed
    };
  }

  async getGlobalHealth(edirId: string): Promise<any> {
    const totalIncome = await this.contributionRepository.getGlobalTotal(edirId);
    const allCases = await this.funeralCaseRepository.findAll(edirId);
    const totalExpenses = allCases.reduce((acc, c) => acc + c.amountDisbursed, 0);

    return {
      totalIncome,
      totalExpenses,
      currentBalance: totalIncome - totalExpenses,
      activeCases: allCases.filter(c => c.status !== 'CLOSED').length
    };
  }
}
