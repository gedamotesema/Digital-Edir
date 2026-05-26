import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { NotificationService } from '../services/NotificationService.js';

export class NotificationController {
  constructor(private notificationService: NotificationService) {}

  async getMyNotifications(req: AuthRequest, res: Response) {
    try {
      // Assuming user has memberId in token/session
      const memberId = req.user!.memberId;
      if (!memberId) return res.json([]);
      
      const notifications = await this.notificationService.getForMember(memberId);
      res.json(notifications);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async markRead(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      if (!id) return res.status(400).json({ error: 'Notification ID is required' });
      const notification = await this.notificationService.markAsRead(String(id));
      res.json(notification);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
