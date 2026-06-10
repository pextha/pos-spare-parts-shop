const express = require('express');
const CategoryService = require('../services/CategoryService');
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

// All category routes require authentication
router.use(auth);

/**
 * @swagger
 * components:
 *   schemas:
 *     Category:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: Auto-generated UUID of the category
 *         name:
 *           type: string
 *           description: Name of the category
 *         created_at:
 *           type: string
 *           format: date-time
 *           description: Timestamp of creation
 */

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: Get all categories
 *     description: Returns a list of all categories. Requires authentication.
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of categories retrieved successfully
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
 *                     $ref: '#/components/schemas/Category'
 *       401:
 *         description: Unauthorized
 */
router.get('/', async (req, res) => {
  try {
    const categories = await CategoryService.getAllCategories();
    return successResponse(res, categories);
  } catch (err) {
    return errorResponse(res, err.message);
  }
});

/**
 * @swagger
 * /categories:
 *   post:
 *     summary: Create a new category
 *     description: Creates a new category. Only accessible by Admins and Storekeepers.
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Category created successfully
 *       400:
 *         description: Bad request (e.g. missing name)
 *       403:
 *         description: Forbidden (insufficient permissions)
 *       409:
 *         description: Conflict (category name already exists)
 */
router.post('/', authorize(['admin', 'storekeeper']), async (req, res) => {
  try {
    if (!req.body.name) {
      return errorResponse(res, 'Category name is required', 400);
    }
    const category = await CategoryService.createCategory(req.body);
    return successResponse(res, category, 'Category created successfully', 201);
  } catch (err) {
    const statusCode = err.message === 'Category name already exists' ? 409 : 400;
    return errorResponse(res, err.message, statusCode);
  }
});

/**
 * @swagger
 * /categories/{id}:
 *   patch:
 *     summary: Update a category
 *     description: Updates an existing category's name. Only accessible by Admins and Storekeepers.
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: The category UUID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       200:
 *         description: Category updated successfully
 *       400:
 *         description: Bad request
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Category not found
 *       409:
 *         description: Conflict (name already exists)
 */
router.patch('/:id', authorize(['admin', 'storekeeper']), async (req, res) => {
  try {
    if (!req.body.name) {
      return errorResponse(res, 'Category name is required', 400);
    }
    const category = await CategoryService.updateCategory(req.params.id, req.body);
    return successResponse(res, category, 'Category updated successfully');
  } catch (err) {
    const statusCode = err.message === 'Category not found' ? 404 : 
                     (err.message === 'Category name already exists' ? 409 : 400);
    return errorResponse(res, err.message, statusCode);
  }
});


/**
 * @swagger
 * /categories/{id}:
 *   delete:
 *     summary: Soft delete a category
 *     description: Hides a category and sets category_id to NULL in associated products. Only accessible by Admins and Storekeepers.
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: The category UUID
 *     responses:
 *       200:
 *         description: Category deleted successfully
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Category not found
 */
router.delete('/:id', authorize(['admin', 'storekeeper']), async (req, res) => {
  try {
    await CategoryService.deleteCategory(req.params.id);
    return successResponse(res, null, 'Category deleted successfully');
  } catch (err) {
    const statusCode = err.message === 'Category not found' ? 404 : 400;
    return errorResponse(res, err.message, statusCode);
  }
});

module.exports = router;
