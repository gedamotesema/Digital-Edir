import mongoose, { Schema, Document } from 'mongoose';
import { CaseStatus } from '../domain/FuneralCase.js';

export interface IFuneralCaseDocument extends Document {
  deceasedType: 'MEMBER' | 'DEPENDENT';
  deceasedMemberId: mongoose.Types.ObjectId;
  deceasedDependentId?: string;
  beneficiaryId: mongoose.Types.ObjectId;
  incidentDate: Date;
  status: CaseStatus;
  amountDisbursed: number;
  description?: string;
  deathCertificateUrl?: string;
  disbursements: Array<{ amount: number; description: string; paymentMethod: string; date: Date }>;
  createdAt: Date;
  updatedAt: Date;
  edirId: mongoose.Types.ObjectId;
}

const FuneralCaseSchema: Schema = new Schema(
  {
    deceasedType: { type: String, enum: ['MEMBER', 'DEPENDENT'], required: true },
    deceasedMemberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true },
    deceasedDependentId: { type: String },
    beneficiaryId: { type: Schema.Types.ObjectId, ref: 'Member', required: true },
    incidentDate: { type: Date, required: true },
    status: { type: String, enum: Object.values(CaseStatus), default: CaseStatus.OPEN },
    amountDisbursed: { type: Number, default: 0 },
    description: { type: String },
    deathCertificateUrl: { type: String },
    disbursements: [
      {
        amount: { type: Number, required: true },
        description: { type: String, required: true },
        paymentMethod: { type: String, enum: ['cash', 'bank_transfer', 'mobile_money'], required: true },
        date: { type: Date, default: Date.now },
      },
    ],
    edirId: { type: Schema.Types.ObjectId, ref: 'Edir', required: true },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

// Indexes for performance
FuneralCaseSchema.index({ deceasedMemberId: 1, isDeleted: 1 });
FuneralCaseSchema.index({ beneficiaryId: 1, isDeleted: 1 });
FuneralCaseSchema.index({ edirId: 1, isDeleted: 1 });
FuneralCaseSchema.index({ status: 1, isDeleted: 1 });
FuneralCaseSchema.index({ incidentDate: -1, isDeleted: 1 });

// Pre-find middleware to exclude soft-deleted documents
FuneralCaseSchema.pre(/^find/, function(this: any) {
  if (this.getFilter().isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

export const FuneralCaseModel = mongoose.model<IFuneralCaseDocument>('FuneralCase', FuneralCaseSchema);
