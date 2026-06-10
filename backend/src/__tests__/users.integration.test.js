const request = require('supertest');
const app = require('../app');
const pool = require('../config/db.mysql');
const jwt = require('jsonwebtoken');
const config = require('../config/dotenv');

// Mock MySQL pool
jest.mock('../config/db.mysql', () => ({
  execute: jest.fn(),
  query: jest.fn(),
  getConnection: jest.fn(),
}));

describe('User Management Integration Tests', () => {
  let adminToken;

  beforeAll(() => {
    adminToken = jwt.sign(
      { id: 1, username: 'admin', role: 'admin' },
      config.jwtSecret,
      { expiresIn: '1h' }
    );
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/v1/users', () => {
    it('should list all users for admin', async () => {
      pool.execute.mockResolvedValueOnce([
        [
          { id: 1, name: 'Admin', username: 'admin', role: 'admin', is_active: 1 },
          { id: 2, name: 'Cashier', username: 'cashier1', role: 'cashier', is_active: 1 }
        ]
      ]);

      const res = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
    });

    it('should return 403 for non-admin user', async () => {
      const cashierToken = jwt.sign(
        { id: 2, username: 'cashier1', role: 'cashier' },
        config.jwtSecret,
        { expiresIn: '1h' }
      );

      const res = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${cashierToken}`);

      expect(res.statusCode).toEqual(403);
    });
  });

  describe('POST /api/v1/users', () => {
    it('should create a new user successfully', async () => {
      // 1. Mock findByUsername (check if exists)
      pool.execute.mockResolvedValueOnce([[]]);
      // 2. Mock create (insert)
      pool.execute.mockResolvedValueOnce([{ insertId: 3 }]);
      // 3. Mock findById (fetch new user for response)
      pool.execute.mockResolvedValueOnce([
        [{ id: 3, name: 'New User', username: 'newuser', role: 'cashier', is_active: 1 }]
      ]);

      const res = await request(app)
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'New User',
          username: 'newuser',
          password: 'password123',
          role: 'cashier'
        });

      expect(res.statusCode).toEqual(201);
      expect(res.body.data.username).toBe('newuser');
    });
  });

  describe('PATCH /api/v1/users/:id', () => {
    it('should prevent non-admin from accessing user update', async () => {
      const cashierToken = jwt.sign(
        { id: 2, username: 'cashier1', role: 'cashier' },
        config.jwtSecret,
        { expiresIn: '1h' }
      );

      const res = await request(app)
        .patch('/api/v1/users/3')
        .set('Authorization', `Bearer ${cashierToken}`)
        .send({ role: 'admin' });

      expect(res.statusCode).toEqual(403);
      expect(res.body.error.message).toContain('Insufficient permissions');
    });
  });
});
