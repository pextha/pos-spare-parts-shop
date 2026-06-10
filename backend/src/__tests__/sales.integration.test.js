const request = require('supertest');
const app = require('../app');
const pool = require('../config/db.mysql');
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const SaleItem = require('../models/SaleItem');

// Mock MySQL pool and models
jest.mock('../config/db.mysql', () => ({
    execute: jest.fn(),
    query: jest.fn(),
    getConnection: jest.fn(),
}));

jest.mock('../models/Sale');
jest.mock('../models/Product');
jest.mock('../models/SaleItem');

describe('Sales Module Integration Tests (Mocked)', () => {
    let token;
    const mockUser = { userId: 'test-uuid', role: 'cashier' };

    beforeAll(() => {
        const jwt = require('jsonwebtoken');
        const config = require('../config/dotenv');
        token = jwt.sign(mockUser, config.jwtSecret);
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /api/v1/sales', () => {
        it('should create a sale successfully', async () => {
            const mockProduct = { id: 1, name: 'Test Product', selling_price: 150, stock_qty: 10 };
            const saleData = {
                items: [{ product_id: 1, qty: 2 }],
                paid: 500,
                payment_method: 'cash'
            };

            // Mock Product.findById
            Product.findById.mockResolvedValue(mockProduct);

            // Mock Transaction
            const mockConnection = {
                beginTransaction: jest.fn(),
                execute: jest.fn().mockResolvedValue([[{ id: 1 }]]), // For invoice no. query
                commit: jest.fn(),
                rollback: jest.fn(),
                release: jest.fn()
            };
            pool.getConnection.mockResolvedValue(mockConnection);

            // Mock Sale creation
            Sale.create.mockResolvedValue(123);

            const res = await request(app)
                .post('/api/v1/sales')
                .set('Authorization', `Bearer ${token}`)
                .send(saleData);

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.total).toBe(300);
            expect(res.body.data.change_amt).toBe(200);
            expect(mockConnection.commit).toHaveBeenCalled();
        });

        it('should return 400 if stock is insufficient', async () => {
            const mockProduct = { id: 1, name: 'Test Product', selling_price: 150, stock_qty: 1 };
            const saleData = {
                items: [{ product_id: 1, qty: 2 }],
                paid: 500,
                payment_method: 'cash'
            };

            Product.findById.mockResolvedValue(mockProduct);

            const mockConnection = {
                beginTransaction: jest.fn(),
                execute: jest.fn().mockResolvedValue([[]]),
                commit: jest.fn(),
                rollback: jest.fn(),
                release: jest.fn()
            };
            pool.getConnection.mockResolvedValue(mockConnection);

            const res = await request(app)
                .post('/api/v1/sales')
                .set('Authorization', `Bearer ${token}`)
                .send(saleData);

            expect(res.status).toBe(400);
            expect(res.body.message).toContain('Insufficient stock');
            expect(mockConnection.rollback).toHaveBeenCalled();
        });
    });
});
