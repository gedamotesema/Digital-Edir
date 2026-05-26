export enum UserRole {
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
}

export class User {
  constructor(
    public readonly id: string | null,
    public email: string,
    public passwordHash: string,
    public role: UserRole,
    public edirId: string,
    public memberId?: string, // Reference to Member entity if the user is a member
    public readonly createdAt?: Date,
    public updatedAt?: Date
  ) {}

  public isAdmin(): boolean {
    return this.role === UserRole.ADMIN;
  }

  public toJSON() {
    return {
      id: this.id,
      email: this.email,
      role: this.role,
      edirId: this.edirId,
      memberId: this.memberId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
