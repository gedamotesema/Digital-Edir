export class Edir {
  constructor(
    public readonly id: string | null,
    public name: string,
    public location?: string,
    public contact?: string,
    public defaultMonthlyAmount?: number,
    public currency?: string,
    public readonly createdAt?: Date,
    public updatedAt?: Date
  ) {}

  public toJSON() {
    return {
      id: this.id,
      name: this.name,
      location: this.location,
      contact: this.contact,
      defaultMonthlyAmount: this.defaultMonthlyAmount,
      currency: this.currency,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
