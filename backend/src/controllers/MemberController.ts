import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { MemberService } from '../services/MemberService.js';
import { ContributionService } from '../services/ContributionService.js';

export class MemberController {
  constructor(
    private memberService: MemberService,
    private contributionService: ContributionService
  ) {}

  async getAll(req: AuthRequest, res: Response) {
    try {
      const edirId = req.user!.edirId;
      // Parse query params directly from req.query
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const sortBy = req.query.sortBy as string | undefined;
      const sortOrder = req.query.sortOrder as 'asc' | 'desc' | undefined;
      
      const result = await this.memberService.getAllMembers(edirId, {
        page: isNaN(page) || page < 1 ? 1 : page,
        limit: isNaN(limit) || limit < 1 ? 10 : Math.min(limit, 100),
        sortBy,
        sortOrder,
      });
      
      res.json({
        success: true,
        data: result.members,
        pagination: {
          page: result.page,
          limit: result.members.length,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (error: any) {
      console.error('[MemberController.getAll] Error:', error);
      res.status(500).json({ success: false, error: error.message || 'Failed to fetch members' });
    }
  }

  async create(req: AuthRequest, res: Response) {
    try {
      const edirId = req.user!.edirId;
      const member = await this.memberService.createMember(req.body, edirId);
      res.status(201).json({ success: true, data: member });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const member = await this.memberService.getMemberById(req.params.id as string);
      if (!member) return res.status(404).json({ success: false, error: 'Member not found' });
      res.json({ success: true, data: member });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async update(req: AuthRequest, res: Response) {
    try {
      const member = await this.memberService.updateMember(req.params.id as string, req.body);
      res.json({ success: true, data: member });
    } catch (error: any) {
      const status = error.message === 'Member not found' ? 404 : 400;
      res.status(status).json({ success: false, error: error.message });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      const success = await this.memberService.deleteMember(req.params.id as string);
      if (!success) return res.status(404).json({ success: false, error: 'Member not found' });
      res.status(200).json({ success: true, message: 'Member deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getProfile(req: AuthRequest, res: Response) {
    try {
      const { id, role, edirId, memberId, email } = req.user!;
      console.log(`[MemberController] Fetching profile for user ${id}, role ${role}`);
      
      let profileData: any = {
        id,
        email,
        role,
        edirId
      };

      if (role === 'ADMIN') {
        try {
          const adminProfile = await this.memberService.getAdminProfile(edirId);
          const activeCases = await this.contributionService.getDashboardStats(edirId); // Reusing service for cases count
          profileData.communityStats = {
            totalFunds: adminProfile.totalManagedFunds,
            activeCases: activeCases.activeCasesCount
          };
        } catch (adminErr) {
          console.error('[MemberController] Admin data error:', adminErr);
        }
      }

      if (memberId && memberId !== 'undefined') {
        try {
          const memberResult = await this.memberService.getProfile(memberId, edirId);
          profileData.member = memberResult;
          profileData.stats = memberResult.stats;
          
          // Also set top-level names for convenience
          profileData.firstName = memberResult.firstName;
          profileData.lastName = memberResult.lastName;
        } catch (memberErr) {
          console.error('[MemberController] Member profile error:', memberErr);
        }
      }

      res.json(profileData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async addDependent(req: AuthRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const { name, dob, relationship, relationshipComment, phone } = req.body;
      
      const member = await this.memberService.addDependent(id, {
        name,
        dob: dob ? new Date(dob) : undefined,
        relationship,
        relationshipComment,
        phone
      });
      
      res.json({ success: true, data: member });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async removeDependent(req: AuthRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const index = parseInt(req.params.index as string);
      
      const member = await this.memberService.removeDependent(id, index);
      
      res.json({ success: true, data: member });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }
}
