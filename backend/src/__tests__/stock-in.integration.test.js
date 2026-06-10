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

describe('Stock-In Integration Tests', () => {
  let adminToken;
  let storekeepToken;
  let cashierToken;

  beforeAll(() => {
    adminToken     = signToken({ id: 'uuid-admin-001', username: 'admin',       role: 'admin' });
    storekeepToken = signToken({ id: 'uuid-sk-001',    username: 'storekeeper', role: 'storekeeper' });
    cashierToken   = signToken({ id: 'uuid-cash-001',  username: 'cashier',     role: 'cashier' });
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── T013: POST /stock-in — atomic stock increment ─────────────────────────

  describe('POST /api/v1/stock-in — atomic transaction (T013)', () => {
    it('should record arrival and increment stock_qty atomically', async () => {
      const conn = makeMockConn();

      // conn.execute call sequence inside StockIn.recordArrival:
      // 1. INSERT into stock_in
      conn.execute.mockResolvedValueOnce([{ insertId: 1 }]);
      // 2. UPDATE products SET stock_qty = stock_qty + qty
      conn.execute.mockResolvedValueOnce([{ affectedRows: 1 }]);
      // 3. SELECT stock_qty FROM products
      conn.execute.mockResolvedValueOnce([[{ stock_qty: 150 }]]);

      pool.getConnection.mockResolvedValueOnce(conn);

      // StockIn.findById (for SQLite sync) — pool.execute call
      pool.execute.mockResolvedValueOnce([[{
        id: 1, product_id: 5, supplier_id: 2, user_id: 'uuid-sk-001',
        qty: 50, unit_cost: 1250.00, note: 'Bill #001',
        product_name: 'Motul 7100', part_number: 'MOT-001',
        current_stock_qty: 150, supplier_name: 'Lanka Auto',
        recorded_by: 'Storekeeper', created_at: new Date().toISOString(),
      }]]);

      const res = await request(app)
        .post('/api/v1/stock-in')
        .set('Authorization', `Bearer ${storekeepToken}`)
        .send({
          product_id: 5,
          supplier_id: 2,
          qty: 50,
          unit_cost: 1250.00,
          note: 'Bill #001',
        });

      expect(res.statusCode).toEqual(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.insertId).toBe(1);
      expect(res.body.data.new_stock_qty).toBe(150);

      // Verify the transaction was committed
      expect(conn.beginTransaction).toHaveBeenCalledTimes(1);
      expect(conn.commit).toHaveBeenCalledTimes(1);
      expect(conn.rollback).not.toHaveBeenCalled();
      expect(conn.release).toHaveBeenCalledTimes(1);
    });

    it('should work without a supplier (walk-in purchase)', async () => {
      const conn = makeMockConn();
      conn.execute.mockResolvedValueOnce([{ insertId: 2 }]);
      conn.execute.mockResolvedValueOnce([{ affectedRows: 1 }]);
      conn.execute.mockResolvedValueOnce([[{ stock_qty: 30 }]]);
      pool.getConnection.mockResolvedValueOnce(conn);

      // findById for sync
      pool.execute.mockResolvedValueOnce([[{
        id: 2, product_id: 3, supplier_id: null, user_id: 'uuid-admin-001',
        qty: 20, unit_cost: 0, note: null,
        product_name: 'Oil Filter', part_number: 'OF-002',
        current_stock_qty: 30, supplier_name: null,
        recorded_by: 'Admin', created_at: new Date().toISOString(),
      }]]);

      const res = await request(app)
        .post('/api/v1/stock-in')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ product_id: 3, qty: 20 }); // no supplier_id → walk-in

      expect(res.statusCode).toEqual(201);
      expect(res.body.data.new_stock_qty).toBe(30);
    });

    it('should rollback transaction on DB error and return 500', async () => {
      const conn = makeMockConn();
      conn.execute.mockResolvedValueOnce([{ insertId: 5 }]);       // INSERT ok
      conn.execute.mockRejectedValueOnce(new Error('DB write error')); // UPDATE fails

      pool.getConnection.mockResolvedValueOnce(conn);

      const res = await request(app)
        .post('/api/v1/stock-in')
        .set('Authorization', `Bearer ${storekeepToken}`)
        .send({ product_id: 5, qty: 10, unit_cost: 500 });

      expect(res.statusCode).toEqual(500);
      expect(conn.rollback).toHaveBeenCalledTimes(1);
      expect(conn.commit).not.toHaveBeenCalled();
      expect(conn.release).toHaveBeenCalledTimes(1); // always released
    });
  });

  // ── T014: Cashier → 403 on POST /stock-in ────────────────────────────────

  describe('POST /api/v1/stock-in — RBAC enforcement (T014)', () => {
    it('should return 403 when cashier attempts to record stock arrival', async () => {
      const res = await request(app)
        .post('/api/v1/stock-in')
        .set('Authorization', `Bearer ${cashierToken}`)
        .send({ product_id: 5, qty: 10 });

      expect(res.statusCode).toEqual(403);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toMatch(/Insufficient permissions/i);

      // No DB operations should have been called — rejected at middleware
      expect(pool.getConnection).not.toHaveBeenCalled();
    });

    it('should return 401 with no token', async () => {
      const res = await request(app)
        .post('/api/v1/stock-in')
        .send({ product_id: 5, qty: 10 });

      expect(res.statusCode).toEqual(401);
      expect(pool.getConnection).not.toHaveBeenCalled();
    });

    it('should return 403 for cashier on GET /stock-in', async () => {
      const res = await request(app)
        .get('/api/v1/stock-in')
        .set('Authorization', `Bearer ${cashierToken}`);

      expect(res.statusCode).toEqual(403);
    });
  });

  // ── Validation tests ──────────────────────────────────────────────────────

  describe('POST /api/v1/stock-in — input validation', () => {
    it('should return 400 when product_id is missing', async () => {
      const res = await request(app)
        .post('/api/v1/stock-in')
        .set('Authorization', `Bearer ${storekeepToken}`)
        .send({ qty: 10 });

      expect(res.statusCode).toEqual(400);
      expect(res.body.error.message).toMatch(/product_id/i);
    });

    it('should return 400 when qty is zero', async () => {
      const res = await request(app)
        .post('/api/v1/stock-in')
        .set('Authorization', `Bearer ${storekeepToken}`)
        .send({ product_id: 5, qty: 0 });

      expect(res.statusCode).toEqual(400);
      expect(res.body.error.message).toMatch(/positive integer/i);
    });

    it('should return 400 when qty is negative', async () => {
      const res = await request(app)
        .post('/api/v1/stock-in')
        .set('Authorization', `Bearer ${storekeepToken}`)
        .send({ product_id: 5, qty: -5 });

      expect(res.statusCode).toEqual(400);
      expect(res.body.error.message).toMatch(/positive integer/i);
    });

    it('should return 400 when unit_cost is negative', async () => {
      const res = await request(app)
        .post('/api/v1/stock-in')
        .set('Authorization', `Bearer ${storekeepToken}`)
        .send({ product_id: 5, qty: 10, unit_cost: -100 });

      expect(res.statusCode).toEqual(400);
      expect(res.body.error.message).toMatch(/non-negative/i);
    });
  });

  // ── GET /api/v1/stock-in ──────────────────────────────────────────────────

  describe('GET /api/v1/stock-in', () => {
    it('should return records list for storekeeper', async () => {
      pool.execute.mockResolvedValueOnce([[
        { id: 1, product_id: 5, product_name: 'Oil Filter', part_number: 'OF-001', supplier_id: 1, supplier_name: 'Lanka Auto', user_id: 'uuid-sk-001', recorded_by: 'Storekeeper', qty: 50, unit_cost: 1250, note: null, created_at: new Date().toISOString() },
      ]]);

      const res = await request(app)
        .get('/api/v1/stock-in')
        .set('Authorization', `Bearer ${storekeepToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].product_name).toBe('Oil Filter');
    });
  });

  // ── GET /api/v1/stock-in/:id ──────────────────────────────────────────────

  describe('GET /api/v1/stock-in/:id', () => {
    it('should return single record for admin', async () => {
      pool.execute.mockResolvedValueOnce([[
        { id: 1, product_id: 5, product_name: 'Oil Filter', part_number: 'OF-001', current_stock_qty: 150, supplier_id: 1, supplier_name: 'Lanka Auto', user_id: 'uuid-admin-001', recorded_by: 'Admin', qty: 50, unit_cost: 1250, note: 'Batch A', created_at: new Date().toISOString() },
      ]]);

      const res = await request(app)
        .get('/api/v1/stock-in/1')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.data.id).toBe(1);
      expect(res.body.data.current_stock_qty).toBe(150);
    });

    it('should return 404 when record not found', async () => {
      pool.execute.mockResolvedValueOnce([[]]); // findById → empty

      const res = await request(app)
        .get('/api/v1/stock-in/999')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toEqual(404);
      expect(res.body.error.message).toMatch(/not found/i);
    });
  });
});
