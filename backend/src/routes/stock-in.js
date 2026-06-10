const express = require('express');
const StockInService = require('../services/StockInService');
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

// All stock-in routes require a valid JWT
router.use(auth);

/**
 * @swagger
 * components:
 *   schemas:
 *     StockInRecord:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           example: "uuid-string"
 *         product_id:
 *           type: string
 *           format: uuid
 *           example: "uuid-string"
 *         product_name:
 *           type: string
 *           example: "Motul 7100 4T 10W40"
 *         part_number:
 *           type: string
 *           example: "MOT-7100-1L"
 *         supplier_id:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           example: "uuid-string"
 *         supplier_name:
 *           type: string
 *           nullable: true
 *           example: "Lanka Auto Parts Ltd"
 *         user_id:
 *           type: string
 *           example: "uuid-string"
 *         recorded_by:
 *           type: string
 *           example: "Sanjaya Perera"
 *         qty:
 *           type: integer
 *           example: 50
 *         unit_cost:
 *           type: number
 *           format: decimal
 *           example: 1250.00
 *         note:
 *           type: string
 *           nullable: true
 *           example: "Bill #INV-2024-001"
 *         created_at:
 *           type: string
 *           format: date-time
 *
 *     StockInRequest:
 *       type: object
 *       required:
 *         - product_id
 *         - qty
 *       properties:
 *         product_id:
 *           type: string
 *           format: uuid
 *           example: "uuid-string"
 *         supplier_id:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           example: "uuid-string"
 *           description: Optional — omit for walk-in / direct purchases
 *         qty:
 *           type: integer
 *           minimum: 1
 *           example: 50
 *           description: Must be a positive integer
 *         unit_cost:
 *           type: number
 *           minimum: 0
 *           example: 1250.00
 *         note:
 *           type: string
 *           nullable: true
 *           example: "Bill #INV-2024-001"
 */

/**
 * @swagger
 * /stock-in:
 *   post:
 *     summary: Record a goods arrival (stock receiving)
 *     description: |
 *       Records stock arriving at the warehouse. Atomically inserts a stock_in record
 *       AND increments products.stock_qty in a single MySQL transaction.
 *       Only Admins and Storekeepers can record stock arrivals — Cashiers are denied.
 *     tags: [Stock Receiving]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StockInRequest'
 *     responses:
 *       201:
 *         description: Stock arrival recorded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Stock arrival recorded successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                       example: "uuid-string"
 *                     new_stock_qty:
 *                       type: integer
 *                       example: 150
 *       400:
 *         description: Validation error (missing product_id, qty not a positive integer, etc.)
 *       401:
 *         description: Unauthorized — missing or invalid JWT
 *       403:
 *         description: Forbidden — Cashier role cannot receive stock
 */
router.post('/', authorize(['admin', 'storekeeper']), async (req, res) => {
  try {
    // user_id is always taken from the verified JWT, never from the request body
    const result = await StockInService.recordArrival(req.body, req.user.id);
    return successResponse(res, result, 'Stock arrival recorded successfully', 201);
  } catch (err) {
    const status = err.message.includes('required') || err.message.includes('must be') ? 400 : 500;
    return errorResponse(res, err.message, status);
  }
});

/**
 * @swagger
 * /stock-in:
 *   get:
 *     summary: List stock-in records
 *     description: |
 *       Returns all stock receiving records with joined product and supplier details.
 *       Supports optional filtering by product and date range.
 *       Accessible by Admin and Storekeeper only.
 *     tags: [Stock Receiving]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: product_id
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by product ID
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *           example: "2024-01-01"
 *         description: Filter records on or after this date (YYYY-MM-DD)
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *           example: "2024-12-31"
 *         description: Filter records on or before this date (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Stock records retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/StockInRecord'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get('/', authorize(['admin', 'storekeeper']), async (req, res) => {
  try {
    const records = await StockInService.getAll(req.query);
    return successResponse(res, records, 'Stock records retrieved successfully');
  } catch (err) {
    return errorResponse(res, err.message);
  }
});

/**
 * @swagger
 * /stock-in/{id}:
 *   get:
 *     summary: Get a single stock-in record
 *     description: |
 *       Returns full detail for one stock receiving event, including
 *       product name, part number, current stock qty, supplier, and
 *       the staff member who recorded it.
 *       Accessible by Admin and Storekeeper only.
 *     tags: [Stock Receiving]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Stock-in record ID
 *     responses:
 *       200:
 *         description: Stock record retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StockInRecord'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Stock record not found
 */
router.get('/:id', authorize(['admin', 'storekeeper']), async (req, res) => {
  try {
    const record = await StockInService.getById(req.params.id);
    return successResponse(res, record, 'Stock record retrieved successfully');
  } catch (err) {
    const status = err.message === 'Stock record not found' ? 404 : 500;
    return errorResponse(res, err.message, status);
  }
});

module.exports = router;
