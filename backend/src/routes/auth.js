const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { comparePassword } = require('../utils/hash');
const { successResponse, errorResponse } = require('../utils/response');
const config = require('../config/dotenv');

const router = express.Router();

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Authenticate user and return JWT
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return errorResponse(res, 'Username and password are required', 400, 'BAD_REQUEST');
  }

  try {
    const user = await User.findByUsername(username);

    if (!user || user.is_active === 0) {
      return errorResponse(res, 'Invalid credentials', 401, 'UNAUTHORIZED');
    }

    const isMatch = await comparePassword(password, user.password);

    if (!isMatch) {
      return errorResponse(res, 'Invalid credentials', 401, 'UNAUTHORIZED');
    }

    // Update last login
    await User.update(user.id, { last_login: new Date() });

    const payload = {
      id: user.id,
      username: user.username,
      role: user.role,
    };

    const token = jwt.sign(payload, config.jwtSecret, { expiresIn: '1d' });

    return successResponse(res, {
      token,
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role,
      },
    }, 'Login successful');
  } catch (err) {
    return errorResponse(res, err.message);
  }
});

module.exports = router;
