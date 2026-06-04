export enum CaseStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  CLOSED = 'CLOSED',
}

export class FuneralCase {
  constructor(
    public readonly id: string | null,
    public deceasedType: 'MEMBER' | 'DEPENDENT',
    public deceasedMemberId: string,
    public deceasedDependentId: string | null,
    public beneficiaryId: string,
    public incidentDate: Date,
    public status: CaseStatus,
    public amountDisbursed: number,
    public description: string,
    public edirId: string,
    public deathCertificateUrl: string | null,
    public disbursements: Array<{ amount: number; description: string; paymentMethod: string; date: Date }> = [],
    public readonly createdAt?: Date,
    public updatedAt?: Date
  ) {}

  public isResolved(): boolean {
    return this.status === CaseStatus.CLOSED;
  }

  public disburse(amount: number, description: string, paymentMethod: string): void {
    this.amountDisbursed += amount;
    this.disbursements.push({
      amount,
      description,
      paymentMethod,
      date: new Date()
    });
    this.updatedAt = new Date();
  }

  public close(): void {
    this.status = CaseStatus.CLOSED;
    this.updatedAt = new Date();
  }

  public canDisburse(): boolean {
    return this.status !== CaseStatus.CLOSED;
  }

  public toJSON() {
    return {
      id: this.id,
      deceasedType: this.deceasedType,
      deceasedMemberId: this.deceasedMemberId,
      deceasedDependentId: this.deceasedDependentId,
      beneficiaryId: this.beneficiaryId,
      incidentDate: this.incidentDate,
      status: this.status,
      amountDisbursed: this.amountDisbursed,
      description: this.description,
      edirId: this.edirId,
      deathCertificateUrl: this.deathCertificateUrl,
      disbursements: this.disbursements,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
