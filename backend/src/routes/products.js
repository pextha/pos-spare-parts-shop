const express = require('express');
const ProductService = require('../services/ProductService');
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

const productController = require('../controllers/productController');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

// All product routes require authentication
router.use(auth);

/**
 * @swagger
 * components:
 *   schemas:
 *     Product:
 *       type: object
 *       required:
 *         - category_id
 *         - part_number
 *         - name
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         category_id:
 *           type: string
 *           format: uuid
 *         part_number:
 *           type: string
 *         name:
 *           type: string
 *         cost_price:
 *           type: number
 *           format: float
 *           description: Hidden from cashiers
 *         selling_price:
 *           type: number
 *           format: float
 *         stock_qty:
 *           type: integer
 *         reorder_level:
 *           type: integer
 *         barcode:
 *           type: string
 *         is_active:
 *           type: integer
 *         supports:
 *           type: array
 *           items:
 *             type: string
 *             format: uuid
 *           description: Optional array of Motor Vehicle IDs
 */

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Get all products
 *     description: Returns a list of active products. Supports filtering and searching.
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name or part number (FULLTEXT)
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by category UUID
 *       - in: query
 *         name: motor_vehicle_id
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by motor vehicle UUID
 *       - in: query
 *         name: barcode
 *         schema:
 *           type: string
 *         description: Filter by exact barcode
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: List of products
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     products:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Product'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 */
router.get('/', async (req, res) => {
  try {
    const products = await ProductService.getAllProducts(req.query, req.user.role);
    return successResponse(res, products);
  } catch (err) {
    return errorResponse(res, err.message);
  }
});

/**
 * @swagger
 * /products/low-stock:
 *   get:
 *     summary: Get low stock products
 *     description: Returns products where stock_qty is less than or equal to reorder_level. Admins/Storekeepers only.
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of low stock products
 *       403:
 *         description: Forbidden
 */
router.get('/low-stock', authorize(['admin', 'storekeeper']), async (req, res) => {
  try {
    const products = await ProductService.getLowStockProducts(req.user.role);
    return successResponse(res, products);
  } catch (err) {
    return errorResponse(res, err.message);
  }
});

/**
 * @swagger
 * /products/{id}:
 *   get:
 *     summary: Get product by ID
 *     description: Returns details of a specific product.
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Product details
 *       404:
 *         description: Product not found
 */
router.get('/:id', async (req, res) => {
  try {
    const product = await ProductService.getProductById(req.params.id, req.user.role);
    return successResponse(res, product);
  } catch (err) {
    const statusCode = err.message === 'Product not found' ? 404 : 400;
    return errorResponse(res, err.message, statusCode);
  }
});

/**
 * @swagger
 * /products:
 *   post:
 *     summary: Create a new product
 *     description: Creates a new inventory item. Admins/Storekeepers only.
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Product'
 *     responses:
 *       201:
 *         description: Product created successfully
 *       400:
 *         description: Bad request
 *       403:
 *         description: Forbidden
 *       409:
 *         description: Conflict (duplicate part number or barcode)
 */
router.post('/', authorize(['admin', 'storekeeper']), async (req, res) => {
  try {
    const { part_number, name } = req.body;
    if (!part_number || !name) {
      return errorResponse(res, 'Part number and name are required', 400);
    }
    const product = await ProductService.createProduct(req.body);
    return successResponse(res, product, 'Product created successfully', 201);
  } catch (err) {
    const statusCode = err.message.includes('already exists') ? 409 : 400;
    return errorResponse(res, err.message, statusCode);
  }
});

/**
 * @swagger
 * /products/{id}:
 *   patch:
 *     summary: Update product details
 *     description: Updates product fields. Used for soft delete by setting is_active=0. Cannot update stock_qty.
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               selling_price:
 *                 type: number
 *               supports:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: uuid
 *               is_active:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Product updated successfully
 *       400:
 *         description: Bad request
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Product not found
 */
router.patch('/:id', authorize(['admin', 'storekeeper']), async (req, res) => {
  try {
    const product = await ProductService.updateProduct(req.params.id, req.body);
    return successResponse(res, product, 'Product updated successfully');
  } catch (err) {
    const statusCode = err.message === 'Product not found' ? 404 :
                     (err.message.includes('already exists') ? 409 : 400);
    return errorResponse(res, err.message, statusCode);
  }
});


/**
 * @swagger
 * /products/{id}:
 *   delete:
 *     summary: Soft delete a product
 *     description: Hides a product by setting is_active=0. Only accessible by Admins and Storekeepers.
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Product deleted successfully
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Product not found
 */
router.delete('/:id', authorize(['admin', 'storekeeper']), async (req, res) => {
  try {
    await ProductService.deleteProduct(req.params.id);
    return successResponse(res, null, 'Product deleted successfully');
  } catch (err) {
    const statusCode = err.message === 'Product not found' ? 404 : 400;
    return errorResponse(res, err.message, statusCode);
  }
});


/**
 * @swagger
 * /products/{id}/image:
 *   post:
 *     summary: Upload product image
 *     description: Handle image uploads to AWS S3 and save only the resulting URL to the database.
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the product
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Image uploaded successfully
 *       400:
 *         description: No image file provided
 *       404:
 *         description: Product not found
 */
router.post('/:id/image', upload.single('image'), productController.uploadProductImage);

module.exports = router;
