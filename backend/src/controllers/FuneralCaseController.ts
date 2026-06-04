import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { FuneralCaseService } from '../services/FuneralCaseService.js';

export class FuneralCaseController {
  constructor(private funeralCaseService: FuneralCaseService) {}

  async getAll(req: AuthRequest, res: Response) {
    try {
      const edirId = req.user!.edirId;
      const role = req.user!.role;
      const memberId = req.user!.memberId;

      let cases;
      if (role === 'ADMIN') {
        cases = await this.funeralCaseService.getAllCases(edirId);
      } else {
        if (!memberId) throw new Error('Member ID not found for user');
        cases = await this.funeralCaseService.getCasesByMemberId(memberId);
      }
      // Return in format expected by frontend with pagination
      res.json({
        success: true,
        data: cases,
        pagination: {
          page: 1,
          limit: cases.length,
          total: cases.length,
          totalPages: 1,
        },
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async create(req: AuthRequest, res: Response) {
    try {
      const { 
        deceasedType, 
        deceasedMemberId, 
        deceasedDependentId, 
        beneficiaryId, 
        incidentDate, 
        description,
        deathCertificateUrl 
      } = req.body;
      const edirId = req.user!.edirId;
      const funeralCase = await this.funeralCaseService.openCase(
        deceasedType,
        deceasedMemberId,
        deceasedDependentId || null,
        beneficiaryId,
        new Date(incidentDate),
        description,
        deathCertificateUrl || null,
        edirId
      );
      res.status(201).json(funeralCase);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const funeralCase = await this.funeralCaseService.getCaseById(req.params.id as string);
      if (!funeralCase) return res.status(404).json({ error: 'Funeral Case not found' });
      res.json(funeralCase);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async disburse(req: AuthRequest, res: Response) {
    try {
      const { amount, description, paymentMethod } = req.body;
      const funeralCase = await this.funeralCaseService.disburseFunds(
        req.params.id as string,
        req.user!.edirId,
        amount,
        description,
        paymentMethod
      );
      res.json(funeralCase);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
