import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { AttendanceService } from '../services/AttendanceService.js';

export class AttendanceController {
  constructor(private attendanceService: AttendanceService) {}

  async mark(req: AuthRequest, res: Response) {
    try {
      const edirId = req.user!.edirId!;
      await this.attendanceService.markAttendance(req.body, edirId);
      res.status(200).json({ message: 'Attendance recorded' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getByDate(req: AuthRequest, res: Response) {
    try {
      const { date } = req.query;
      if (!date || typeof date !== 'string') {
        throw new Error('Date parameter is required');
      }
      const edirId = req.user!.edirId!;
      const records = await this.attendanceService.getAttendanceByDate(date, edirId);
      res.status(200).json(records);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getForMember(req: AuthRequest, res: Response) {
    try {
      const memberId = req.params.memberId as string;
      const records = await this.attendanceService.getMemberAttendance(memberId);
      res.status(200).json(records);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
