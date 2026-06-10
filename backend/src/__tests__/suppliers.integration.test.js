const request = require('supertest');
const app = require('../app');
const pool = require('../config/db.mysql');
const jwt = require('jsonwebtoken');
const config = require('../config/dotenv');

// Mock MySQL pool — no real DB needed
jest.mock('../config/db.mysql', () => ({
  execute: jest.fn(),
  query: jest.fn(),
  getConnection: jest.fn(),
}));

// ─── Helper: build a mock DB connection for transactions ─────────────────────
const makeMockConn = (overrides = {}) => ({
  beginTransaction: jest.fn().mockResolvedValue(),
  execute: jest.fn(),
  commit: jest.fn().mockResolvedValue(),
  rollback: jest.fn().mockResolvedValue(),
  release: jest.fn(),
  ...overrides,
});

// ─── Helper: sign JWT tokens ──────────────────────────────────────────────────
const signToken = (payload) =>
  jwt.sign(payload, config.jwtSecret, { expiresIn: '1h' });

describe('Suppliers Integration Tests', () => {
  let adminToken;
  let storekeepToken;
  let cashierToken;

  beforeAll(() => {
    adminToken    = signToken({ id: 'uuid-admin-001', username: 'admin',      role: 'admin' });
    storekeepToken = signToken({ id: 'uuid-sk-001',   username: 'storekeeper', role: 'storekeeper' });
    cashierToken  = signToken({ id: 'uuid-cash-001',  username: 'cashier',    role: 'cashier' });
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── GET /api/v1/suppliers ──────────────────────────────────────────────────

  describe('GET /api/v1/suppliers', () => {
    it('should return all active suppliers for admin', async () => {
      pool.execute.mockResolvedValueOnce([
        [
          { id: 1, name: 'Lanka Auto Parts', contact_person: 'Kamal', phone: '0112345678', email: 'k@l.lk', address: 'Colombo', is_active: 1, created_at: new Date().toISOString() },
          { id: 2, name: 'Perera Spares',    contact_person: null,    phone: null,          email: null,     address: null,      is_active: 1, created_at: new Date().toISOString() },
        ]
      ]);

      const res = await request(app)
        .get('/api/v1/suppliers')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0].name).toBe('Lanka Auto Parts');
    });

    it('should return all active suppliers for storekeeper', async () => {
      pool.execute.mockResolvedValueOnce([[
        { id: 1, name: 'Lanka Auto Parts', is_active: 1, created_at: new Date().toISOString() },
      ]]);

      const res = await request(app)
        .get('/api/v1/suppliers')
        .set('Authorization', `Bearer ${storekeepToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
    });

    it('should return 403 for cashier', async () => {
      const res = await request(app)
        .get('/api/v1/suppliers')
        .set('Authorization', `Bearer ${cashierToken}`);

      expect(res.statusCode).toEqual(403);
      expect(res.body.success).toBe(false);
    });

    it('should return 401 without a token', async () => {
      const res = await request(app).get('/api/v1/suppliers');
      expect(res.statusCode).toEqual(401);
    });
  });

  // ── POST /api/v1/suppliers ─────────────────────────────────────────────────

  describe('POST /api/v1/suppliers', () => {
    it('should create a supplier successfully for admin', async () => {
      const newSupplier = { id: 3, name: 'New Supplier Co', contact_person: 'Jay', phone: '0771234567', email: null, address: null, is_active: 1, created_at: new Date().toISOString() };

      // Supplier.create → insertId
      pool.execute.mockResolvedValueOnce([{ insertId: 3 }]);
      // Supplier.findById (return full record)
      pool.execute.mockResolvedValueOnce([[newSupplier]]);

      const res = await request(app)
        .post('/api/v1/suppliers')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'New Supplier Co', contact_person: 'Jay', phone: '0771234567' });

      expect(res.statusCode).toEqual(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('New Supplier Co');
    });

    it('should return 400 when name is missing', async () => {
      const res = await request(app)
        .post('/api/v1/suppliers')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ contact_person: 'Jay' });

      expect(res.statusCode).toEqual(400);
      expect(res.body.error.message).toMatch(/required/i);
    });

    it('should return 403 for storekeeper (read-only)', async () => {
      const res = await request(app)
        .post('/api/v1/suppliers')
        .set('Authorization', `Bearer ${storekeepToken}`)
        .send({ name: 'Storekeeper Supplier' });

      expect(res.statusCode).toEqual(403);
    });

    it('should return 403 for cashier', async () => {
      const res = await request(app)
        .post('/api/v1/suppliers')
        .set('Authorization', `Bearer ${cashierToken}`)
        .send({ name: 'Cashier Supplier' });

      expect(res.statusCode).toEqual(403);
    });
  });

  // ── PATCH /api/v1/suppliers/:id ────────────────────────────────────────────

  describe('PATCH /api/v1/suppliers/:id', () => {
    it('should update a supplier successfully for admin', async () => {
      const existing = { id: 1, name: 'Old Name', contact_person: null, phone: null, email: null, address: null, is_active: 1, created_at: new Date().toISOString() };
      const updated  = { ...existing, name: 'New Name', phone: '0999999999' };

      // findById (existence check)
      pool.execute.mockResolvedValueOnce([[existing]]);
      // update
      pool.execute.mockResolvedValueOnce([{ affectedRows: 1 }]);
      // findById (return updated)
      pool.execute.mockResolvedValueOnce([[updated]]);

      const res = await request(app)
        .patch('/api/v1/suppliers/1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'New Name', phone: '0999999999' });

      expect(res.statusCode).toEqual(200);
      expect(res.body.data.name).toBe('New Name');
    });

    it('should return 404 when supplier does not exist', async () => {
      pool.execute.mockResolvedValueOnce([[]]); // findById → not found

      const res = await request(app)
        .patch('/api/v1/suppliers/999')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Ghost' });

      expect(res.statusCode).toEqual(404);
      expect(res.body.error.message).toMatch(/not found/i);
    });

    it('should return 400 when no valid fields provided', async () => {
      const existing = { id: 1, name: 'Lanka Auto', is_active: 1, created_at: new Date().toISOString() };
      pool.execute.mockResolvedValueOnce([[existing]]);

      const res = await request(app)
        .patch('/api/v1/suppliers/1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ is_active: 0 }); // is_active is not in the allowed update fields

      expect(res.statusCode).toEqual(400);
      expect(res.body.error.message).toMatch(/No valid fields/i);
    });
  });

  // ── PATCH /api/v1/suppliers/:id/deactivate ─────────────────────────────────

  describe('PATCH /api/v1/suppliers/:id/deactivate', () => {
    it('should deactivate a supplier for admin', async () => {
      const active   = { id: 1, name: 'Lanka Auto', is_active: 1, created_at: new Date().toISOString() };
      const inactive = { ...active, is_active: 0 };

      pool.execute.mockResolvedValueOnce([[active]]);    // findById (existence)
      pool.execute.mockResolvedValueOnce([{ affectedRows: 1 }]); // deactivate
      pool.execute.mockResolvedValueOnce([[inactive]]);  // findById (final state)

      const res = await request(app)
        .patch('/api/v1/suppliers/1/deactivate')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.data.is_active).toBe(0);
    });

    it('should return 409 if supplier already inactive', async () => {
      const inactive = { id: 1, name: 'Old Co', is_active: 0, created_at: new Date().toISOString() };
      pool.execute.mockResolvedValueOnce([[inactive]]);

      const res = await request(app)
        .patch('/api/v1/suppliers/1/deactivate')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toEqual(409);
    });
  });
});
