import request from 'supertest';
import app from '../../app.js';

describe('Auth API Integration Tests', () => {
  it('should register successfully via POST /api/auth/register', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'api@example.com',
        password: 'password123',
        edirName: 'API Edir',
        location: 'API City',
        contact: 'API Contact'
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('api@example.com');
    expect(res.body.user.role).toBe('ADMIN');
  });

  it('should login successfully via POST /api/auth/login', async () => {
    // First register
    await request(app).post('/api/auth/register').send({
      email: 'login-test@example.com',
      password: 'mypassword',
      edirName: 'E',
      location: 'L',
      contact: 'C'
    });

    // Then login
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login-test@example.com',
        password: 'mypassword'
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('login-test@example.com');
  });
});
