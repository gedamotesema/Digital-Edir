import mongoose, { Schema, Document } from 'mongoose';
import { ContributionStatus } from '../domain/Contribution.js';

export interface IContributionDocument extends Document {
  memberId: mongoose.Types.ObjectId;
  amount: number;
  month: number;
  year: number;
  status: ContributionStatus;
  paymentDate?: Date;
  edirId: mongoose.Types.ObjectId;
  notes?: string;
}

const ContributionSchema: Schema = new Schema(
  {
    memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true },
    amount: { type: Number, required: true },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true },
    status: { type: String, enum: Object.values(ContributionStatus), default: ContributionStatus.PENDING },
    paymentDate: { type: Date },
    edirId: { type: Schema.Types.ObjectId, ref: 'Edir', required: true },
    notes: { type: String },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

// Indexes for performance
ContributionSchema.index({ memberId: 1, isDeleted: 1 });
ContributionSchema.index({ edirId: 1, isDeleted: 1 });
ContributionSchema.index({ year: 1, month: 1, isDeleted: 1 });
ContributionSchema.index({ status: 1, isDeleted: 1 });

// Pre-find middleware to exclude soft-deleted documents
ContributionSchema.pre(/^find/, function(this: any) {
  if (this.getFilter().isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

export const ContributionModel = mongoose.model<IContributionDocument>('Contribution', ContributionSchema);
