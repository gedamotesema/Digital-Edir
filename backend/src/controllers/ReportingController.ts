import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { ReportingService } from '../services/ReportingService.js';

export class ReportingController {
  constructor(private reportingService: ReportingService) {}

  async getFinancialSummary(req: AuthRequest, res: Response) {
    try {
      const { month, year } = req.query;
      const edirId = req.user!.edirId!;
      const summary = await this.reportingService.getFinancialSummary(
        parseInt(month as string), 
        parseInt(year as string), 
        edirId
      );
      res.json(summary);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getHealth(req: AuthRequest, res: Response) {
    try {
      const edirId = req.user!.edirId!;
      const health = await this.reportingService.getGlobalHealth(edirId);
      res.json(health);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
