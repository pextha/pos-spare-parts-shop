const express = require('express');
const MotorVehicleService = require('../services/MotorVehicleService');
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

// All routes require authentication
router.use(auth);

/**
 * @swagger
 * components:
 *   schemas:
 *     MotorVehicle:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *           example: "Toyota Corolla 2025"
 *         is_active:
 *           type: integer
 *           example: 1
 *         created_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /motor-vehicles:
 *   get:
 *     summary: Get all active motor vehicles
 *     tags: [Motor Vehicles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of motor vehicles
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
 *                     $ref: '#/components/schemas/MotorVehicle'
 */
router.get('/', async (req, res) => {
  try {
    const vehicles = await MotorVehicleService.getAllMotorVehicles();
    return successResponse(res, vehicles);
  } catch (err) {
    return errorResponse(res, err.message);
  }
});

/**
 * @swagger
 * /motor-vehicles/{id}:
 *   get:
 *     summary: Get a motor vehicle by ID
 *     tags: [Motor Vehicles]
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
 *         description: Motor vehicle details
 *       404:
 *         description: Motor vehicle not found
 */
router.get('/:id', async (req, res) => {
  try {
    const vehicle = await MotorVehicleService.getMotorVehicleById(req.params.id);
    return successResponse(res, vehicle);
  } catch (err) {
    const statusCode = err.message === 'Motor vehicle not found' ? 404 : 400;
    return errorResponse(res, err.message, statusCode);
  }
});

/**
 * @swagger
 * /motor-vehicles:
 *   post:
 *     summary: Create a new motor vehicle
 *     tags: [Motor Vehicles]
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
 *         description: Created successfully
 *       409:
 *         description: Duplicate entry
 */
router.post('/', authorize(['admin']), async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return errorResponse(res, 'Name is required', 400);
    }
    const vehicle = await MotorVehicleService.createMotorVehicle({ name });
    return successResponse(res, vehicle, 'Motor vehicle created successfully', 201);
  } catch (err) {
    const statusCode = err.message.includes('already exists') ? 409 : 400;
    return errorResponse(res, err.message, statusCode);
  }
});

/**
 * @swagger
 * /motor-vehicles/{id}:
 *   patch:
 *     summary: Update a motor vehicle
 *     tags: [Motor Vehicles]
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
 *     responses:
 *       200:
 *         description: Updated successfully
 *       404:
 *         description: Not found
 *       409:
 *         description: Duplicate entry
 */
router.patch('/:id', authorize(['admin']), async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return errorResponse(res, 'Name is required', 400);
    }
    const vehicle = await MotorVehicleService.updateMotorVehicle(req.params.id, { name });
    return successResponse(res, vehicle, 'Motor vehicle updated successfully');
  } catch (err) {
    const statusCode = err.message === 'Motor vehicle not found' ? 404 :
                     (err.message.includes('already exists') ? 409 : 400);
    return errorResponse(res, err.message, statusCode);
  }
});

/**
 * @swagger
 * /motor-vehicles/{id}:
 *   delete:
 *     summary: Soft delete a motor vehicle
 *     tags: [Motor Vehicles]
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
 *         description: Deleted successfully
 *       404:
 *         description: Not found
 */
router.delete('/:id', authorize(['admin']), async (req, res) => {
  try {
    await MotorVehicleService.deleteMotorVehicle(req.params.id);
    return successResponse(res, null, 'Motor vehicle deleted successfully');
  } catch (err) {
    const statusCode = err.message === 'Motor vehicle not found' ? 404 : 400;
    return errorResponse(res, err.message, statusCode);
  }
});

module.exports = router;
