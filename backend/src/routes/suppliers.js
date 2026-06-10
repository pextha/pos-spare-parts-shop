const express = require('express');
const SupplierService = require('../services/SupplierService');
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

// All supplier routes require a valid JWT
router.use(auth);

/**
 * @swagger
 * components:
 *   schemas:
 *     Supplier:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         name:
 *           type: string
 *           example: "Lanka Auto Parts Ltd"
 *         contact_person:
 *           type: string
 *           example: "Kamal Silva"
 *         phone:
 *           type: string
 *           example: "0112345678"
 *         email:
 *           type: string
 *           example: "kamal@lankaparts.lk"
 *         address:
 *           type: string
 *           example: "No. 12, Main Street, Colombo 03"
 *         is_active:
 *           type: integer
 *           enum: [0, 1]
 *           example: 1
 *         created_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /suppliers:
 *   get:
 *     summary: List all active suppliers
 *     description: Returns all active supplier records. Accessible by Admin and Storekeeper.
 *     tags: [Suppliers]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Suppliers retrieved successfully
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
 *                     $ref: '#/components/schemas/Supplier'
 *       401:
 *         description: Unauthorized — missing or invalid JWT
 *       403:
 *         description: Forbidden — cashier role cannot access suppliers
 */
router.get('/', authorize(['admin', 'storekeeper']), async (req, res) => {
  try {
    const suppliers = await SupplierService.getAllSuppliers();
    return successResponse(res, suppliers, 'Suppliers retrieved successfully');
  } catch (err) {
    return errorResponse(res, err.message);
  }
});

/**
 * @swagger
 * /suppliers/{id}:
 *   get:
 *     summary: Get a single supplier by ID
 *     description: Returns the full details of one supplier. Accessible by Admin and Storekeeper.
 *     tags: [Suppliers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Supplier ID
 *     responses:
 *       200:
 *         description: Supplier retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Supplier'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Supplier not found
 */
router.get('/:id', authorize(['admin', 'storekeeper']), async (req, res) => {
  try {
    const supplier = await SupplierService.getSupplierById(req.params.id);
    return successResponse(res, supplier, 'Supplier retrieved successfully');
  } catch (err) {
    const status = err.message === 'Supplier not found' ? 404 : 500;
    return errorResponse(res, err.message, status);
  }
});

/**
 * @swagger
 * /suppliers:
 *   post:
 *     summary: Create a new supplier
 *     description: Admins can add new supplier records. Only accessible by Admin.
 *     tags: [Suppliers]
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
 *                 example: "Lanka Auto Parts Ltd"
 *               contact_person:
 *                 type: string
 *                 example: "Kamal Silva"
 *               phone:
 *                 type: string
 *                 example: "0112345678"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "kamal@lankaparts.lk"
 *               address:
 *                 type: string
 *                 example: "No. 12, Main Street, Colombo 03"
 *     responses:
 *       201:
 *         description: Supplier created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Supplier'
 *       400:
 *         description: Validation error — name is required
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden — only admin can create suppliers
 */
router.post('/', authorize(['admin']), async (req, res) => {
  try {
    const supplier = await SupplierService.createSupplier(req.body);
    return successResponse(res, supplier, 'Supplier created successfully', 201);
  } catch (err) {
    const status = err.message.includes('required') ? 400 : 500;
    return errorResponse(res, err.message, status);
  }
});

/**
 * @swagger
 * /suppliers/{id}:
 *   patch:
 *     summary: Update a supplier's details
 *     description: Partially update supplier information. Only accessible by Admin.
 *     tags: [Suppliers]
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
 *               contact_person:
 *                 type: string
 *               phone:
 *                 type: string
 *               email:
 *                 type: string
 *               address:
 *                 type: string
 *     responses:
 *       200:
 *         description: Supplier updated successfully
 *       400:
 *         description: No valid fields provided
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Supplier not found
 */
router.patch('/:id', authorize(['admin']), async (req, res) => {
  try {
    const updated = await SupplierService.updateSupplier(req.params.id, req.body);
    return successResponse(res, updated, 'Supplier updated successfully');
  } catch (err) {
    const status =
      err.message === 'Supplier not found' ? 404 :
        err.message.includes('No valid fields') ? 400 : 500;
    return errorResponse(res, err.message, status);
  }
});

/**
 * @swagger
 * /suppliers/{id}/deactivate:
 *   patch:
 *     summary: Deactivate a supplier (soft-delete)
 *     description: Marks a supplier as inactive. The record is preserved for audit purposes. Only accessible by Admin.
 *     tags: [Suppliers]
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
 *         description: Supplier deactivated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Supplier not found
 */
router.patch('/:id/deactivate', authorize(['admin']), async (req, res) => {
  try {
    const result = await SupplierService.deactivateSupplier(req.params.id);
    return successResponse(res, result, 'Supplier deactivated successfully');
  } catch (err) {
    const status =
      err.message === 'Supplier not found' ? 404 :
        err.message.includes('already inactive') ? 409 : 500;
    return errorResponse(res, err.message, status);
  }
});

module.exports = router;
