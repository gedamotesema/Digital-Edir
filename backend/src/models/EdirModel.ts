import mongoose, { Schema, Document } from 'mongoose';

export interface IEdirDocument extends Document {
  name: string;
  location?: string;
  contact?: string;
  defaultMonthlyAmount?: number;
  currency?: string;
  createdAt: Date;
  updatedAt: Date;
}

const EdirSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    location: { type: String },
    contact: { type: String },
    defaultMonthlyAmount: { type: Number },
    currency: { type: String, default: 'ETB' },
  },
  { timestamps: true }
);

// Index for name search
EdirSchema.index({ name: 'text' });

export const EdirModel = mongoose.model<IEdirDocument>('Edir', EdirSchema);
