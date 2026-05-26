export enum ContributionStatus {
  PAID = 'PAID',
  PENDING = 'PENDING',
  OVERDUE = 'OVERDUE',
}

export class Contribution {
  constructor(
    public readonly id: string | null,
    public memberId: string,
    public amount: number,
    public month: number, // 1-12
    public year: number,
    public status: ContributionStatus,
    public edirId: string,
    public paymentDate?: Date,
    public readonly createdAt?: Date,
    public updatedAt?: Date
  ) {}

  public isPaid(): boolean {
    return this.status === ContributionStatus.PAID;
  }
}
