const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/rbac');

// Security Note: Ensure all /reports endpoints are restricted to Admin only.
router.use(authMiddleware);
router.use(authorize(['admin']));

/**
 * @swagger
 * /reports/sales:
 *   get:
 *     summary: Get sales summary
 *     description: Retrieve daily, weekly, and monthly sales summary. Admin only.
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved sales summary
 */
router.get('/sales', reportController.getSalesSummary);

/**
 * @swagger
 * /reports/top-products:
 *   get:
 *     summary: Get top products
 *     description: Retrieve the top performing products based on quantity sold. Admin only.
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved top products
 */
router.get('/top-products', reportController.getTopProducts);

/**
 * @swagger
 * /reports/stock-value:
 *   get:
 *     summary: Get stock value
 *     description: Calculate current total stock value vs costs. Admin only.
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved stock value metrics
 */
router.get('/stock-value', reportController.getStockValue);

/**
 * @swagger
 * /reports/sync:
 *   post:
 *     summary: Sync to SQLite
 *     description: Serialize database into local SQLite mirror for offline backup. Admin only.
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully synced DB mirror to SQLite
 */
router.post('/sync', reportController.syncToSQLite);

module.exports = router;
