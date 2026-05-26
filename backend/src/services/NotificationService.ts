import { NotificationModel } from '../models/NotificationModel.js';

export class NotificationService {
  async createNotification(memberId: string, title: string, message: string, type: string, edirId: string) {
    return await NotificationModel.create({
      memberId,
      title,
      message,
      type,
      edirId
    });
  }

  async getForMember(memberId: string) {
    return await NotificationModel.find({ memberId }).sort({ createdAt: -1 });
  }

  async markAsRead(id: string) {
    return await NotificationModel.findByIdAndUpdate(id, { isRead: true }, { new: true });
  }
}
