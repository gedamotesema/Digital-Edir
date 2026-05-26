import { FuneralCaseRepository } from '../repositories/FuneralCaseRepository.js';
import { ContributionRepository } from '../repositories/ContributionRepository.js';
import { FuneralCase, CaseStatus } from '../domain/FuneralCase.js';

export class FuneralCaseService {
  constructor(
    private funeralCaseRepository: FuneralCaseRepository,
    private contributionRepository: ContributionRepository
  ) {}

  async openCase(
    deceasedType: 'MEMBER' | 'DEPENDENT',
    deceasedMemberId: string,
    deceasedDependentId: string | null,
    beneficiaryId: string,
    incidentDate: Date,
    description: string,
    deathCertificateUrl: string | null,
    edirId: string
  ): Promise<FuneralCase> {
    const funeralCase = new FuneralCase(
      null,
      deceasedType,
      deceasedMemberId,
      deceasedDependentId,
      beneficiaryId,
      incidentDate,
      CaseStatus.OPEN,
      0,
      description,
      edirId,
      deathCertificateUrl,
      []
    );
    return await this.funeralCaseRepository.save(funeralCase);
  }

  async disburseFunds(id: string, amount: number, description: string, paymentMethod: string): Promise<FuneralCase> {
    const funeralCase = await this.funeralCaseRepository.findById(id);
    if (!funeralCase) throw new Error('Funeral Case not found');
    
    // Check global fund balance
    const totalBalance = await this.contributionRepository.getGlobalTotal(funeralCase.edirId);
    if (totalBalance < amount) {
      throw new Error(`Insufficient funds: Community balance is ${totalBalance} ETB`);
    }

    // Deduct funds from community balance
    await this.contributionRepository.deductFunds(amount, description, funeralCase.edirId, id);

    funeralCase.amountDisbursed += amount;
    funeralCase.disbursements.push({
      amount,
      description,
      paymentMethod,
      date: new Date()
    });
    return await this.funeralCaseRepository.save(funeralCase);
  }

  async getCaseById(id: string): Promise<FuneralCase | null> {
    return await this.funeralCaseRepository.findById(id);
  }

  async getAllCases(edirId: string): Promise<FuneralCase[]> {
    return await this.funeralCaseRepository.findAll(edirId);
  }

  async getActiveCasesCount(edirId: string): Promise<number> {
    return await this.funeralCaseRepository.getActiveCount(edirId);
  }

  async getCasesByMemberId(memberId: string): Promise<FuneralCase[]> {
    return await this.funeralCaseRepository.findByMemberId(memberId);
  }
}
