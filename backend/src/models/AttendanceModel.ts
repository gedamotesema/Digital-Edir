import mongoose, { Schema, Document } from 'mongoose';

export interface IAttendanceDocument extends Document {
  memberId: mongoose.Types.ObjectId;
  date: Date;
  isPresent: boolean;
  edirId: mongoose.Types.ObjectId;
}

const AttendanceSchema: Schema = new Schema(
  {
    memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true },
    date: { type: Date, required: true },
    isPresent: { type: Boolean, default: false },
    edirId: { type: Schema.Types.ObjectId, ref: 'Edir', required: true },
  },
  { timestamps: true }
);

export const AttendanceModel = mongoose.model<IAttendanceDocument>('Attendance', AttendanceSchema);
