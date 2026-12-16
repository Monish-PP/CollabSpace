process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret';

const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const { parsePagination, buildPaginationMeta } = require('../src/utils/pagination');

describe('Core API Security, Validation & Helpers', () => {
  test('Protected endpoints reject unauthenticated requests with 401', async () => {
    const endpoints = [
      ['post', '/api/posts'],
      ['put', '/api/posts/507f1f77bcf86cd799439011'],
      ['delete', '/api/posts/507f1f77bcf86cd799439011'],
      ['post', '/api/posts/507f1f77bcf86cd799439011/comments'],
      ['post', '/api/comments/507f1f77bcf86cd799439011/replies'],
      ['put', '/api/comments/507f1f77bcf86cd799439011'],
      ['delete', '/api/comments/507f1f77bcf86cd799439011'],
      ['post', '/api/posts/507f1f77bcf86cd799439011/like'],
      ['delete', '/api/posts/507f1f77bcf86cd799439011/like'],
      ['get', '/api/posts/507f1f77bcf86cd799439011/like-status'],
      ['post', '/api/posts/507f1f77bcf86cd799439011/bookmark'],
      ['delete', '/api/posts/507f1f77bcf86cd799439011/bookmark'],
      ['get', '/api/users/me/bookmarks'],
      ['get', '/api/notifications'],
      ['patch', '/api/notifications/read-all'],
      ['get', '/api/admin/users'],
      ['get', '/api/admin/posts'],
      ['get', '/api/admin/statistics'],
    ];

    for (const [method, url] of endpoints) {
      const res = await request(app)[method](url);
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    }
  });

  test('Public endpoints reject invalid MongoDB ObjectIds with 400', async () => {
    const badPostRes = await request(app).get('/api/posts/not-an-id');
    expect(badPostRes.status).toBe(400);
    expect(badPostRes.body.error.code).toBe('INVALID_ID');

    const badUserPostsRes = await request(app).get('/api/posts/user/not-an-id');
    expect(badUserPostsRes.status).toBe(400);
    expect(badUserPostsRes.body.error.code).toBe('INVALID_ID');

    const badCommentsRes = await request(app).get('/api/posts/not-an-id/comments');
    expect(badCommentsRes.status).toBe(400);
    expect(badCommentsRes.body.error.code).toBe('INVALID_ID');
  });

  test('Pagination utility clamps bounds and calculates totalPages accurately', () => {
    expect(parsePagination({ page: '-2', limit: '999' })).toEqual({
      page: 1,
      limit: 50,
      skip: 0,
    });
    expect(parsePagination({ page: '3', limit: '10' })).toEqual({
      page: 3,
      limit: 10,
      skip: 20,
    });
    expect(buildPaginationMeta({ page: 2, limit: 10, total: 25 })).toEqual({
      page: 2,
      limit: 10,
      total: 25,
      totalPages: 3,
    });
  });
});

const liveDbDescribe = process.env.TEST_MONGODB_URI ? describe : describe.skip;

liveDbDescribe('End-to-End MongoDB Integration Tests', () => {
  let tokenA;
  let userA;
  let tokenB;
  let userB;
  let adminToken;
  let postId;
  let commentId;

  beforeAll(async () => {
    await mongoose.connect(process.env.TEST_MONGODB_URI);
    await mongoose.connection.dropDatabase();
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  test('Full discussion workflow persists in MongoDB', async () => {
    const regA = await request(app).post('/api/auth/register').send({
      username: 'user_alpha',
      fullName: 'Alpha User',
      email: 'alpha@example.com',
      password: 'Password123',
    });
    expect(regA.status).toBe(201);
    tokenA = regA.body.data.token;
    userA = regA.body.data.user;

    const regB = await request(app).post('/api/auth/register').send({
      username: 'user_beta',
      fullName: 'Beta User',
      email: 'beta@example.com',
      password: 'Password123',
    });
    expect(regB.status).toBe(201);
    tokenB = regB.body.data.token;
    userB = regB.body.data.user;

    const regAdmin = await request(app).post('/api/auth/register').send({
      username: 'admin_root',
      fullName: 'Admin User',
      email: 'admin@example.com',
      password: 'Password123',
    });
    await User.findByIdAndUpdate(regAdmin.body.data.user._id, { role: 'admin' });
    const loginAdmin = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'Password123',
    });
    adminToken = loginAdmin.body.data.token;

    // Create post
    const postRes = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Building Scalable Node APIs',
        content: 'Sharing thoughts on Express and MongoDB architecture.',
        tags: ['nodejs', 'mongodb'],
      });
    expect(postRes.status).toBe(201);
    postId = postRes.body.data.post._id;

    // Non-owner cannot edit or delete
    const forbiddenEdit = await request(app)
      .put(`/api/posts/${postId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ title: 'Hacked Title' });
    expect(forbiddenEdit.status).toBe(403);

    // Search and tag filter
    const searchRes = await request(app).get('/api/posts?search=Scalable&tag=mongodb');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.posts.length).toBe(1);

    // Like & duplicate like prevention
    const likeRes = await request(app)
      .post(`/api/posts/${postId}/like`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(likeRes.status).toBe(200);
    expect(likeRes.body.data.likesCount).toBe(1);

    const dupLike = await request(app)
      .post(`/api/posts/${postId}/like`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(dupLike.status).toBe(409);

    // Comment & Reply
    const commentRes = await request(app)
      .post(`/api/posts/${postId}/comments`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ content: 'Great post!' });
    expect(commentRes.status).toBe(201);
    commentId = commentRes.body.data.comment._id;

    const replyRes = await request(app)
      .post(`/api/comments/${commentId}/replies`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ content: 'Thanks!' });
    expect(replyRes.status).toBe(201);

    const threadRes = await request(app).get(`/api/posts/${postId}/comments`);
    expect(threadRes.status).toBe(200);
    expect(threadRes.body.data.comments[0].replies.length).toBe(1);

    // Bookmark & duplicate prevention
    const bmRes = await request(app)
      .post(`/api/posts/${postId}/bookmark`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(bmRes.status).toBe(201);

    const dupBm = await request(app)
      .post(`/api/posts/${postId}/bookmark`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(dupBm.status).toBe(409);

    // Notifications for User A (like + comment)
    const notifRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(notifRes.status).toBe(200);
    expect(notifRes.body.data.unreadCount).toBe(2);

    // Admin authorization check & stats
    const nonAdminStats = await request(app)
      .get('/api/admin/statistics')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(nonAdminStats.status).toBe(403);

    const adminStats = await request(app)
      .get('/api/admin/statistics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminStats.status).toBe(200);
    expect(adminStats.body.data.statistics.posts).toBe(1);

    // Unused variable guard
    expect(userA._id).toBeTruthy();
    expect(userB._id).toBeTruthy();
  });
});
