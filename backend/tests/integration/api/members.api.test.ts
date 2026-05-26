/**
 * Members API Integration Tests
 */

import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';
import { MemberController } from '../../../src/controllers/MemberController.js';
import { MemberService } from '../../../src/services/MemberService.js';

// Mock the service
jest.mock('../../../src/services/MemberService.js');

const app = express();
app.use(express.json());

// Mock auth middleware
const mockAuthMiddleware = (req: any, res: any, next: any) => {
  req.user = {
    id: 'test-user-id',
    email: 'test@example.com',
    edirId: 'test-edir-id',
    role: 'ADMIN',
  };
  next();
};

// Setup routes
const memberService = new MemberService({} as any);
const memberController = new MemberController(memberService);

app.get('/api/v1/members', mockAuthMiddleware, (req, res) => memberController.getAll(req as any, res));
app.get('/api/v1/members/:id', mockAuthMiddleware, (req, res) => memberController.getById(req as any, res));
app.post('/api/v1/members', mockAuthMiddleware, (req, res) => memberController.create(req as any, res));
app.put('/api/v1/members/:id', mockAuthMiddleware, (req, res) => memberController.update(req as any, res));
app.delete('/api/v1/members/:id', mockAuthMiddleware, (req, res) => memberController.delete(req as any, res));

describe('Members API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/v1/members', () => {
    it('should return paginated list of members', async () => {
      const mockResponse = {
        members: [
          { id: '1', firstName: 'John', lastName: 'Doe', email: 'john@example.com' },
          { id: '2', firstName: 'Jane', lastName: 'Doe', email: 'jane@example.com' },
        ],
        total: 2,
        page: 1,
        totalPages: 1,
      };

      (memberService.getAllMembers as jest.Mock).mockResolvedValue(mockResponse);

      const response = await request(app)
        .get('/api/v1/members')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination.total).toBe(2);
    });

    it('should handle query parameters', async () => {
      (memberService.getAllMembers as jest.Mock).mockResolvedValue({
        members: [],
        total: 0,
        page: 2,
        totalPages: 0,
      });

      const response = await request(app)
        .get('/api/v1/members?page=2&limit=5')
        .expect(200);

      expect(memberService.getAllMembers).toHaveBeenCalledWith(
        'test-edir-id',
        expect.objectContaining({ page: 2, limit: 5 })
      );
    });
  });

  describe('GET /api/v1/members/:id', () => {
    it('should return a single member', async () => {
      const mockMember = {
        id: 'member-id',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
      };

      (memberService.getMemberById as jest.Mock).mockResolvedValue(mockMember);

      const response = await request(app)
        .get('/api/v1/members/member-id')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe('member-id');
    });

    it('should return 404 for non-existent member', async () => {
      (memberService.getMemberById as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .get('/api/v1/members/non-existent')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Member not found');
    });
  });

  describe('POST /api/v1/members', () => {
    it('should create a new member', async () => {
      const newMember = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '+251911111111',
        monthlyContribution: 100,
      };

      const createdMember = { id: 'new-id', ...newMember };

      (memberService.createMember as jest.Mock).mockResolvedValue(createdMember);

      const response = await request(app)
        .post('/api/v1/members')
        .send(newMember)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe('new-id');
    });

    it('should return 400 for invalid data', async () => {
      const invalidMember = {
        firstName: '', // Invalid: empty
        email: 'invalid-email', // Invalid: wrong format
      };

      (memberService.createMember as jest.Mock).mockRejectedValue(new Error('Validation failed'));

      const response = await request(app)
        .post('/api/v1/members')
        .send(invalidMember)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/v1/members/:id', () => {
    it('should update member', async () => {
      const updateData = { firstName: 'Jane' };
      const updatedMember = { id: 'member-id', firstName: 'Jane', lastName: 'Doe' };

      (memberService.updateMember as jest.Mock).mockResolvedValue(updatedMember);

      const response = await request(app)
        .put('/api/v1/members/member-id')
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.firstName).toBe('Jane');
    });

    it('should return 404 for non-existent member', async () => {
      (memberService.updateMember as jest.Mock).mockRejectedValue(new Error('Member not found'));

      const response = await request(app)
        .put('/api/v1/members/non-existent')
        .send({ firstName: 'Jane' })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/v1/members/:id', () => {
    it('should delete member', async () => {
      (memberService.deleteMember as jest.Mock).mockResolvedValue(true);

      const response = await request(app)
        .delete('/api/v1/members/member-id')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Member deleted successfully');
    });

    it('should return 404 for non-existent member', async () => {
      (memberService.deleteMember as jest.Mock).mockResolvedValue(false);

      const response = await request(app)
        .delete('/api/v1/members/non-existent')
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });
});
