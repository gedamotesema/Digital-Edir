import { UserModel, IUserDocument } from '../models/UserModel.js';
import { User, UserRole } from '../domain/User.js';

export class UserRepository {
  private mapToEntity(doc: IUserDocument): User {
    return new User(
      doc._id.toString(),
      doc.email,
      doc.passwordHash,
      doc.role as UserRole,
      doc.edirId.toString(),
      doc.memberId?.toString(),
      (doc as any).createdAt,
      (doc as any).updatedAt
    );
  }

  async findByEmail(email: string): Promise<User | null> {
    const doc = await UserModel.findOne({ email });
    return doc ? this.mapToEntity(doc) : null;
  }

  async findById(id: string): Promise<User | null> {
    const doc = await UserModel.findById(id);
    return doc ? this.mapToEntity(doc) : null;
  }

  async save(user: User): Promise<User> {
    const data = {
      email: user.email,
      passwordHash: user.passwordHash,
      role: user.role,
      edirId: user.edirId,
      memberId: user.memberId,
    };

    if (user.id) {
      const doc = await UserModel.findByIdAndUpdate(user.id, data, { new: true });
      if (!doc) throw new Error('User not found');
      return this.mapToEntity(doc);
    } else {
      const doc = await UserModel.create(data);
      return this.mapToEntity(doc);
    }
  }
}
