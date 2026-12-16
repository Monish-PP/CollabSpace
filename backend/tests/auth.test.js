process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret';

const express = require('express');
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const { requireAdmin } = require('../src/middleware/admin.middleware');
const { errorHandler } = require('../src/middleware/error.middleware');

describe('Phase 3: Auth, Middleware & User Validation', () => {
  test('POST /api/auth/register rejects invalid payload with 422', async () => {
    const res = await request(app).post('/api/auth/register').send({
      username: 'a',
      fullName: '',
      email: 'bad-email',
      password: '123',
    });

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('POST /api/auth/login rejects empty fields with 422', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'not-valid',
      password: '',
    });

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
  });

  test('Protected routes reject missing or invalid token with 401', async () => {
    const noToken = await request(app).get('/api/auth/me');
    expect(noToken.status).toBe(401);

    const badToken = await request(app)
      .get('/api/users/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(badToken.status).toBe(401);
    expect(badToken.body.error.code).toBe('INVALID_TOKEN');
  });

  test('GET /api/users/:id rejects invalid MongoDB ObjectId with 400', async () => {
    const res = await request(app).get('/api/users/invalid-id');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_ID');
  });

  test('User schema hides password in JSON output', () => {
    const user = new User({
      username: 'alice_dev',
      fullName: 'Alice Dev',
      email: 'alice@example.com',
      password: 'Password123',
    });

    const json = user.toJSON();
    expect(json.password).toBeUndefined();
    expect(json.role).toBe('user');
    expect(json.isActive).toBe(true);
  });

  test('requireAdmin blocks non-admins (403) and allows admins (200)', async () => {
    const miniApp = express();
    miniApp.get(
      '/admin-test',
      (req, res, next) => {
        req.user = { role: req.headers['x-test-role'] };
        next();
      },
      requireAdmin,
      (req, res) => res.json({ success: true })
    );
    miniApp.use(errorHandler);

    const userRes = await request(miniApp).get('/admin-test').set('x-test-role', 'user');
    expect(userRes.status).toBe(403);
    expect(userRes.body.error.code).toBe('FORBIDDEN');

    const adminRes = await request(miniApp).get('/admin-test').set('x-test-role', 'admin');
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.success).toBe(true);
  });
});
