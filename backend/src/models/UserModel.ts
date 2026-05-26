import mongoose, { Schema, Document } from 'mongoose';
import { UserRole } from '../domain/User.js';

export interface IUserDocument extends Document {
  email: string;
  passwordHash: string;
  role: UserRole;
  memberId?: mongoose.Types.ObjectId;
  edirId: mongoose.Types.ObjectId;
}

const UserSchema: Schema = new Schema(
  {
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: Object.values(UserRole), default: UserRole.MEMBER },
    memberId: { type: Schema.Types.ObjectId, ref: 'Member' },
    edirId: { type: Schema.Types.ObjectId, ref: 'Edir', required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Indexes for performance
UserSchema.index({ edirId: 1, role: 1 });
UserSchema.index({ memberId: 1 });

export const UserModel = mongoose.model<IUserDocument>('User', UserSchema);
