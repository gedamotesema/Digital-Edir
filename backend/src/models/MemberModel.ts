import mongoose, { Schema, Document } from 'mongoose';
import { MemberStatus } from '../domain/Member.js';

export interface IDependent {
  _id?: mongoose.Types.ObjectId;
  name: string;
  dob?: Date;
  relationship: string;
  relationshipComment?: string;
  phone?: string;
}

export interface IMemberDocument extends Document {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  status: MemberStatus;
  registrationDate: Date;
  photoUrl?: string;
  address?: string;
  emergencyContact?: string;
  dependents: IDependent[];
  edirId: mongoose.Types.ObjectId;
}

const MemberSchema: Schema = new Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: { type: String },
    email: { type: String, required: true },
    status: { type: String, enum: Object.values(MemberStatus), default: MemberStatus.ACTIVE },
    registrationDate: { type: Date, default: Date.now },
    photoUrl: { type: String },
    address: { type: String },
    emergencyContact: { type: String },
    dependents: [
      {
        name: { type: String, required: true },
        dob: { type: Date },
        relationship: { type: String, required: true },
        relationshipComment: { type: String },
        phone: { type: String },
      },
    ],
    edirId: { type: Schema.Types.ObjectId, ref: 'Edir', required: true },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

// Indexes for performance
MemberSchema.index({ edirId: 1, isDeleted: 1 });
MemberSchema.index({ email: 1, edirId: 1 }, { unique: true });
MemberSchema.index({ status: 1, isDeleted: 1 });

// Pre-find middleware to exclude soft-deleted documents
MemberSchema.pre(/^find/, function(this: any) {
  if (this.getFilter().isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

export const MemberModel = mongoose.model<IMemberDocument>('Member', MemberSchema);
