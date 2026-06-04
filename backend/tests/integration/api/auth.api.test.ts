/**
 * Auth API Integration Tests
 */

import request from 'supertest';
import express from 'express';
import { AuthController } from '../../../src/controllers/AuthController.js';
import { AuthService } from '../../../src/services/AuthService.js';

// Mock the service
jest.mock('../../../src/services/AuthService.js');

const app = express();
app.use(express.json());

// Setup routes
const mockUserRepository = {} as any;
const mockEdirRepository = {} as any;
const mockMemberRepository = {} as any;

const authService = new AuthService(mockUserRepository, mockEdirRepository, mockMemberRepository);
const authController = new AuthController(authService);

app.post('/api/v1/auth/register', (req, res) => authController.register(req, res));
app.post('/api/v1/auth/login', (req, res) => authController.login(req, res));

describe('Auth API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user successfully', async () => {
      const registerData = {
        email: 'newuser@example.com',
        password: 'password123',
        edirName: 'Test Edir',
        location: 'Addis Ababa',
        contact: '+251911111111',
      };

      const mockUser = {
        id: 'user-id',
        email: registerData.email,
        role: 'ADMIN',
        edirId: 'edir-id',
      };

      (authService.register as jest.Mock).mockResolvedValue({
        user: { ...mockUser, toJSON: () => mockUser },
        token: 'jwt-token',
      });

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(registerData)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(registerData.email);
      expect(response.body.data.token).toBe('jwt-token');
    });

    it('should return 400 for existing email', async () => {
      const registerData = {
        email: 'existing@example.com',
        password: 'password123',
        edirName: 'Test Edir',
      };

      (authService.register as jest.Mock).mockRejectedValue(new Error('User already exists'));

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(registerData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('User already exists');
    });

    it('should return 400 for missing required fields', async () => {
      const incompleteData = {
        email: 'test@example.com',
        // missing password and edirName
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(incompleteData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login with valid credentials', async () => {
      const loginData = {
        email: 'user@example.com',
        password: 'password123',
      };

      const mockUser = {
        id: 'user-id',
        email: loginData.email,
        role: 'ADMIN',
        edirId: 'edir-id',
      };

      (authService.login as jest.Mock).mockResolvedValue({
        user: { ...mockUser, toJSON: () => mockUser },
        token: 'jwt-token',
      });

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(loginData.email);
      expect(response.body.data.token).toBe('jwt-token');
    });

    it('should return 401 for invalid credentials', async () => {
      const loginData = {
        email: 'user@example.com',
        password: 'wrongpassword',
      };

      (authService.login as jest.Mock).mockRejectedValue(new Error('Invalid credentials'));

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid credentials');
    });

    it('should return 401 for non-existent user', async () => {
      const loginData = {
        email: 'nonexistent@example.com',
        password: 'password123',
      };

      (authService.login as jest.Mock).mockRejectedValue(new Error('Invalid credentials'));

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});
