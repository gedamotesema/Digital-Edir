import { AttendanceModel, IAttendanceDocument } from '../models/AttendanceModel.js';
import mongoose from 'mongoose';

export class AttendanceRepository {
  async save(attendance: { memberId: string; date: Date; isPresent: boolean; edirId: string }): Promise<any> {
    const data = {
      memberId: new mongoose.Types.ObjectId(attendance.memberId),
      date: attendance.date,
      isPresent: attendance.isPresent,
      edirId: new mongoose.Types.ObjectId(attendance.edirId),
    };
    return await AttendanceModel.findOneAndUpdate(
      { memberId: data.memberId, date: data.date },
      data,
      { upsert: true, new: true }
    );
  }

  async findByDate(date: Date, edirId: string): Promise<any[]> {
    return await AttendanceModel.find({ 
      date: { 
        $gte: new Date(date.setHours(0, 0, 0, 0)), 
        $lte: new Date(date.setHours(23, 59, 59, 999)) 
      },
      edirId: new mongoose.Types.ObjectId(edirId)
    }).populate('memberId');
  }

  async findByMember(memberId: string): Promise<any[]> {
    return await AttendanceModel.find({ memberId: new mongoose.Types.ObjectId(memberId) }).sort({ date: -1 });
  }
}
