import mongoose, { Schema, Document } from 'mongoose';

export interface INotificationDocument extends Document {
  memberId: mongoose.Types.ObjectId;
  title: string;
  message: string;
  type: 'PAYMENT' | 'CASE' | 'ANNOUNCEMENT';
  isRead: boolean;
  createdAt: Date;
  edirId: mongoose.Types.ObjectId;
}

const NotificationSchema = new Schema({
  memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['PAYMENT', 'CASE', 'ANNOUNCEMENT'], default: 'ANNOUNCEMENT' },
  isRead: { type: Boolean, default: false },
  edirId: { type: Schema.Types.ObjectId, ref: 'Edir', required: true },
}, { timestamps: true });

export const NotificationModel = mongoose.model<INotificationDocument>('Notification', NotificationSchema);
