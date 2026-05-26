import request from 'supertest';
import app from '../../app.js';

describe('Funeral Case API Integration Tests', () => {
  let token: string;
  let memberId: string;

  beforeEach(async () => {
    const authRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'funeraladmin@example.com',
        password: 'pass',
        edirName: 'Funeral Edir',
        location: 'L',
        contact: 'C'
      });
    token = authRes.body.token;

    const memRes = await request(app)
      .post('/api/members')
      .set('Authorization', `Bearer ${token}`)
      .send({
        firstName: 'Bob',
        lastName: 'Ross',
        phone: '222',
        email: 'bob@ross.com'
      });
    memberId = memRes.body.id;
  });

  it('should open a case via POST /api/cases', async () => {
    const res = await request(app)
      .post('/api/cases')
      .set('Authorization', `Bearer ${token}`)
      .send({
        memberId,
        incidentDate: new Date(),
        description: 'Case test'
      });

    expect(res.status).toBe(201);
    expect(res.body.memberId).toBe(memberId);
  });

  it('should list cases via GET /api/cases', async () => {
    const res = await request(app)
      .get('/api/cases')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
