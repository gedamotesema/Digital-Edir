import { AttendanceRepository } from '../repositories/AttendanceRepository.js';

export class AttendanceService {
  constructor(private attendanceRepository: AttendanceRepository) {}

  async markAttendance(data: { date: string; records: Array<{ memberId: string; isPresent: boolean }> }, edirId: string): Promise<void> {
    const meetingDate = new Date(data.date);
    const promises = data.records.map(record => 
      this.attendanceRepository.save({
        memberId: record.memberId,
        date: meetingDate,
        isPresent: record.isPresent,
        edirId
      })
    );
    await Promise.all(promises);
  }

  async getAttendanceByDate(date: string, edirId: string): Promise<any[]> {
    return await this.attendanceRepository.findByDate(new Date(date), edirId);
  }

  async getMemberAttendance(memberId: string): Promise<any[]> {
    return await this.attendanceRepository.findByMember(memberId);
  }
}
