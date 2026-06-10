const request = require('supertest');
const app = require('../app');
const pool = require('../config/db.mysql');
const { hashPassword } = require('../utils/hash');

// Mock MySQL pool
jest.mock('../config/db.mysql', () => ({
  execute: jest.fn(),
  query: jest.fn(),
  getConnection: jest.fn(),
}));

describe('Authentication Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login successfully with correct credentials', async () => {
      const hashedPassword = await hashPassword('admin123');
      
      // 1. Mock User.findByUsername
      pool.execute.mockResolvedValueOnce([
        [{ 
          id: 1, 
          username: 'admin', 
          password: hashedPassword,
          role: 'admin',
          is_active: 1,
          name: 'System Admin'
        }]
      ]);

      // 2. Mock User.update (last_login)
      pool.execute.mockResolvedValueOnce([{ affectedRows: 1 }]);

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          username: 'admin',
          password: 'admin123'
        });

      if (res.statusCode !== 200) {
        console.log('Login Error Response:', res.body);
      }

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('token');
      expect(res.body.data.user.username).toBe('admin');
    });

    it('should fail with incorrect password', async () => {
      const hashedPassword = await hashPassword('admin123');

      pool.execute.mockResolvedValueOnce([
        [{ 
          id: 1, 
          username: 'admin', 
          password: hashedPassword,
          role: 'admin',
          is_active: 1
        }]
      ]);

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          username: 'admin',
          password: 'wrongpassword'
        });

      expect(res.statusCode).toEqual(401);
      expect(res.body.success).toBe(false);
    });
  });
});
