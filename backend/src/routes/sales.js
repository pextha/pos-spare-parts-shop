const express = require('express');
const router = express.Router();
const SalesController = require('../controllers/salesController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');

// All sales routes are protected
router.use(auth);

/**
 * @swagger
 * /sales:
 *   post:
 *     summary: Create a new sale (Atomic Transaction)
 *     tags: [Sales]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - items
 *               - paid
 *               - payment_method
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     product_id:
 *                       type: string
 *                       format: uuid
 *                     qty:
 *                       type: integer
 *               paid:
 *                 type: number
 *               payment_method:
 *                 type: string
 *                 enum: [cash, card]
 *               note:
 *                 type: string
 *     responses:
 *       201:
 *         description: Sale created successfully
 *       400:
 *         description: Validation error or insufficient stock
 */
router.post('/', SalesController.createSale);

/**
 * @swagger
 * /sales:
 *   get:
 *     summary: Get all sales with filters
 *     tags: [Sales]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by date (YYYY-MM-DD)
 *       - in: query
 *         name: cashier_id
 *         schema:
 *           type: string
 *         description: Filter by cashier ID
 *     responses:
 *       200:
 *         description: List of sales
 */
router.get('/', authorize(['admin', 'cashier']), SalesController.getSales);

/**
 * @swagger
 * /sales/{id}:
 *   get:
 *     summary: Get sale by ID inclusive items
 *     tags: [Sales]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Sale detail
 *       404:
 *         description: Sale not found
 */
router.get('/:id', authorize(['admin', 'cashier']), SalesController.getSaleById);

router.get('/:id/receipt', authorize(['admin', 'cashier']), SalesController.getReceipt);

/**
 * @swagger
 * /sales:
 *   delete:
 *     summary: Clear all sales history
 *     tags: [Sales]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: History cleared
 */
router.delete('/', authorize(['admin']), SalesController.clearHistory);

module.exports = router;
