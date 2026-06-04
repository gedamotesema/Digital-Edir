export enum MemberStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  PENDING = 'PENDING',
}

export interface Dependent {
  name: string;
  dob?: Date;
  relationship: string;
  relationshipComment?: string;
  phone?: string;
}

export class Member {
  constructor(
    public readonly id: string | null,
    public firstName: string,
    public lastName: string,
    public phone: string,
    public email: string,
    public status: MemberStatus,
    public edirId: string,
    public joinDate: Date,
    public photoUrl?: string,
    public address?: string,
    public emergencyContact?: string,
    public dependents: Dependent[] = [],
    public readonly createdAt?: Date,
    public updatedAt?: Date,
    public monthlyContribution: number = 100
  ) {}

  public getFullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  public isActive(): boolean {
    return this.status === MemberStatus.ACTIVE;
  }

  public canReceiveAid(): boolean {
    return this.status === MemberStatus.ACTIVE || (this.status as unknown as string) === 'ACTIVE';
  }

  public calculateTotalContributions(): number {
    const monthsSinceJoin = Math.floor(
      (new Date().getTime() - this.joinDate.getTime()) / (1000 * 60 * 60 * 24 * 30)
    );
    return Math.max(100, monthsSinceJoin * 100);
  }

  public toJSON() {
    return {
      id: this.id,
      firstName: this.firstName,
      lastName: this.lastName,
      phone: this.phone,
      email: this.email,
      status: this.status,
      edirId: this.edirId,
      joinDate: this.joinDate,
      photoUrl: this.photoUrl,
      address: this.address,
      emergencyContact: this.emergencyContact,
      dependents: this.dependents,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      monthlyContribution: this.monthlyContribution,
    };
  }
}
