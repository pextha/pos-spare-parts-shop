const express = require('express');
const UserService = require('../services/UserService');
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

// Apply auth and admin check to all user management routes
router.use(auth);
router.use(authorize(['admin']));

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         username:
 *           type: string
 *         role:
 *           type: string
 *           enum: [admin, cashier, storekeeper]
 *         is_active:
 *           type: boolean
 *         last_login:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get all users
 *     description: Returns a list of all staff members. Only accessible by Admins.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users retrieved successfully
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
 *                     $ref: '#/components/schemas/User'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Requires Admin role
 */
router.get('/', async (req, res) => {
  try {
    const users = await UserService.getAllUsers();
    return successResponse(res, users);
  } catch (err) {
    return errorResponse(res, err.message);
  }
});

/**
 * @swagger
 * /users:
 *   post:
 *     summary: Create a new user
 *     description: Admins can onboard new staff members and assign roles.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, username, password, role]
 *             properties:
 *               name:
 *                 type: string
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *                 minLength: 8
 *               role:
 *                 type: string
 *                 enum: [admin, cashier, storekeeper]
 *     responses:
 *       201:
 *         description: User created successfully
 *       409:
 *         description: Username already exists
 */
router.post('/', async (req, res) => {
  try {
    const newUser = await UserService.createUser(req.body);
    return successResponse(res, newUser, 'User created successfully', 201);
  } catch (err) {
    const statusCode = err.message === 'Username already exists' ? 409 : 400;
    return errorResponse(res, err.message, statusCode);
  }
});

/**
 * @swagger
 * /users/{id}:
 *   patch:
 *     summary: Update user details or soft-delete
 *     description: Admins can update user information, roles, or deactivate accounts. Role promotion to 'admin' is restricted.
 *     tags: [Users]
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
 *               role:
 *                 type: string
 *                 enum: [admin, cashier, storekeeper]
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: User updated successfully
 *       403:
 *         description: Forbidden - Role promotion restriction or insufficient permissions
 *       404:
 *         description: User not found
 */
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updatedUser = await UserService.updateUser(id, req.body, req.user.role);
    return successResponse(res, updatedUser, 'User updated successfully');
  } catch (err) {
    const statusCode = err.message.includes('Only admins') ? 403 : 
                    err.message === 'User not found' ? 404 : 400;
    return errorResponse(res, err.message, statusCode);
  }
});

/**
 * @swagger
 * /users/{id}/password:
 *   patch:
 *     summary: Change user password
 *     description: Admins can change a user's password.
 *     tags: [Users]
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
 *             required: [newPassword]
 *             properties:
 *               newPassword:
 *                 type: string
 *                 minLength: 8
 *     responses:
 *       200:
 *         description: Password updated successfully
 *       404:
 *         description: User not found
 */
router.patch('/:id/password', async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;
    
    if (!newPassword || newPassword.length < 6) {
      return errorResponse(res, 'New password must be at least 6 characters long', 400);
    }

    await UserService.changePassword(id, newPassword);
    return successResponse(res, null, 'Password updated successfully');
  } catch (err) {
    const statusCode = err.message === 'User not found' ? 404 : 400;
    return errorResponse(res, err.message, statusCode);
  }
});

/**
 * @swagger
 * /users/clear-data:
 *   post:
 *     summary: Factory Reset Data
 *     description: Admins can clear all system data except users.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All system data cleared successfully
 */
router.post('/clear-data', async (req, res) => {
  try {
    const result = await UserService.clearAllData();
    return successResponse(res, null, result.message);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
});

module.exports = router;
