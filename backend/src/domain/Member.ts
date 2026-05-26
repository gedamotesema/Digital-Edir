export enum MemberStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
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
    public registrationDate: Date,
    public photoUrl?: string,
    public address?: string,
    public emergencyContact?: string,
    public dependents: Dependent[] = [],
    public readonly createdAt?: Date,
    public updatedAt?: Date
  ) {}

  public getFullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  public isActive(): boolean {
    return this.status === MemberStatus.ACTIVE;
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
      registrationDate: this.registrationDate,
      photoUrl: this.photoUrl,
      address: this.address,
      emergencyContact: this.emergencyContact,
      dependents: this.dependents,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
