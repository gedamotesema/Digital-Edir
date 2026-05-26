import request from 'supertest';
import app from '../../app.js';

describe('Member API Integration Tests', () => {
  let token: string;

  beforeEach(async () => {
    // Register to get a token and an isolated Edir
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'memberadmin@example.com',
        password: 'pass',
        edirName: 'Member Edir',
        location: 'City',
        contact: '123'
      });
    token = res.body.token;
  });

  it('should reject requests without a token', async () => {
    const res = await request(app).get('/api/members');
    expect(res.status).toBe(401);
  });

  it('should create a new member and scope it to the edir', async () => {
    const res = await request(app)
      .post('/api/members')
      .set('Authorization', `Bearer ${token}`)
      .send({
        firstName: 'John',
        lastName: 'Doe',
        phone: '999888777',
        email: 'john@doe.com'
      });

    expect(res.status).toBe(201);
    expect(res.body.firstName).toBe('John');
    
    // Verify we can fetch it via GET
    const getRes = await request(app)
      .get('/api/members')
      .set('Authorization', `Bearer ${token}`);
      
    expect(getRes.status).toBe(200);
    // There should be 2 members: the ADMIN who registered, and the new John Doe.
    // Wait, let's just assert that John Doe is in the list
    const foundJohn = getRes.body.find((m: any) => m.email === 'john@doe.com');
    expect(foundJohn).toBeDefined();
  });
});
