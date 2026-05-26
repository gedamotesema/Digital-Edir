import request from 'supertest';
import app from '../../app.js';

describe('Contribution API Integration Tests', () => {
  let token: string;
  let memberId: string;

  beforeEach(async () => {
    // 1. Register admin to get token
    const authRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'contadmin@example.com',
        password: 'pass',
        edirName: 'Contribution Edir',
        location: 'L',
        contact: 'C'
      });
    token = authRes.body.token;

    // 2. Create a member to record payments against
    const memRes = await request(app)
      .post('/api/members')
      .set('Authorization', `Bearer ${token}`)
      .send({
        firstName: 'Alice',
        lastName: 'Wonder',
        phone: '111',
        email: 'alice@wonder.com'
      });
    memberId = memRes.body.id;
  });

  it('should record a valid payment via POST /api/contributions', async () => {
    const res = await request(app)
      .post('/api/contributions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        memberId,
        amount: 250,
        month: 5,
        year: 2026
      });

    expect(res.status).toBe(201);
    expect(res.body.amount).toBe(250);
    expect(res.body.month).toBe(5);
  });

  it('should fetch dashboard stats via GET /api/dashboard/stats', async () => {
    const res = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('total');
    expect(res.body).toHaveProperty('paidCount');
  });
});
