import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { ContributionService } from '../services/ContributionService.js';

export class ContributionController {
  constructor(private contributionService: ContributionService) {}

  async recordPayment(req: AuthRequest, res: Response) {
    try {
      const { memberId, amount, month, year } = req.body;
      const edirId = req.user!.edirId;
      const contribution = await this.contributionService.recordPayment(memberId, amount, month, year, edirId);
      res.status(201).json(contribution);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getMemberContributions(req: AuthRequest, res: Response) {
    try {
      const edirId = req.user!.edirId;
      const contributions = await this.contributionService.getMemberContributions(req.params.memberId as string, edirId);
      res.json(contributions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getDashboardStats(req: AuthRequest, res: Response) {
    try {
      const { role, edirId, memberId } = req.user!;
      
      if (role === 'MEMBER' && memberId) {
        const stats = await this.contributionService.getMemberDashboardStats(memberId, edirId);
        return res.json(stats);
      }
      
      const stats = await this.contributionService.getDashboardStats(edirId);
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getEdirContributions(req: AuthRequest, res: Response) {
    try {
      const edirId = req.user!.edirId;
      const contributions = await this.contributionService.getEdirContributions(edirId);
      // Return in format expected by frontend with pagination
      res.json({
        success: true,
        data: contributions,
        pagination: {
          page: 1,
          limit: contributions.length,
          total: contributions.length,
          totalPages: 1,
        },
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      const success = await this.contributionService.deleteContribution(req.params.id as string);
      if (!success) return res.status(404).json({ error: 'Contribution not found' });
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
