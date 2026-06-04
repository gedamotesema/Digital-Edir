import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService.js';

export class AuthController {
  constructor(private authService: AuthService) {}

  async register(req: Request, res: Response) {
    try {
      const { email, password, edirName, location, contact } = req.body;
      if (!edirName) throw new Error('edirName is required');
      const result = await this.authService.register(email, password, edirName, location, contact);
      res.status(201).json({
        success: true,
        data: {
          user: result.user.toJSON(),
          token: result.token,
        }
      });
    } catch (error: any) {
      console.error('[AuthController] Registration failed:', error);
      if (error?.code === 11000) {
        res.status(400).json({ success: false, error: 'Email already registered' });
        return;
      }
      const message =
        error?.message ||
        (typeof error === 'string' ? error : 'Registration failed');
      res.status(400).json({ success: false, error: message });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      const result = await this.authService.login(email, password);
      res.json({
        success: true,
        data: {
          user: result.user.toJSON(),
          token: result.token,
        }
      });
    } catch (error: any) {
      res.status(401).json({ success: false, error: error.message });
    }
  }
}
