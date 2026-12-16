const request = require('supertest');
const express = require('express');
const app = require('../src/app');
const { sanitizeValue } = require('../src/middleware/sanitize.middleware');
const { validateObjectId } = require('../src/middleware/validate.middleware');
const { errorHandler } = require('../src/middleware/error.middleware');

describe('Phase 2: Backend Foundation', () => {
  test('GET /api/health returns standardized 200 response', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('CollabSpace API is running');
    expect(res.body.data).toHaveProperty('status', 'ok');
    expect(res.body.data).toHaveProperty('timestamp');
  });

  test('Unknown route returns standardized 404 response', async () => {
    const res = await request(app).get('/api/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toEqual({ code: 'ROUTE_NOT_FOUND' });
  });

  test('Malformed JSON returns 400 INVALID_JSON', async () => {
    const res = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{"invalid": }');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toEqual({ code: 'INVALID_JSON' });
  });

  test('sanitizeValue strips MongoDB operator keys ($ and .)', () => {
    const payload = {
      email: 'user@example.com',
      password: { $ne: '' },
      nested: { 'user.role': 'admin', safe: 'ok' },
    };

    sanitizeValue(payload);

    expect(payload).toEqual({
      email: 'user@example.com',
      password: {},
      nested: { safe: 'ok' },
    });
  });

  test('validateObjectId rejects invalid MongoDB ObjectId with 400', async () => {
    const miniApp = express();
    miniApp.get('/items/:id', validateObjectId('id'), (req, res) => res.json({ ok: true }));
    miniApp.use(errorHandler);

    const res = await request(miniApp).get('/items/not-a-valid-id');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('INVALID_ID');
  });
});
