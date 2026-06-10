const User = require('../models/User');
const pool = require('../config/db.mysql');
const { hashPassword } = require('../utils/hash');

class UserService {
  static async createUser(userData) {
    const { name, username, password, role } = userData;

    // 1. Check if user already exists
    const existingUser = await User.findByUsername(username);
    if (existingUser) {
      throw new Error('Username already exists');
    }

    // 2. Hash password
    const hashedPassword = await hashPassword(password);

    // 3. Create in MySQL
    const userId = await User.create({
      name,
      username,
      password: hashedPassword,
      role,
    });

    // 4. Fetch full user
    const newUser = await User.findById(userId);

    return newUser;
  }

  static async getAllUsers() {
    return User.findAll();
  }

  static async getUserById(id) {
    const user = await User.findById(id);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  static async updateUser(id, updateData, requesterRole) {
    const user = await User.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    // Role promotion restriction: Only admin can promote to admin
    if (updateData.role === 'admin' && requesterRole !== 'admin') {
      throw new Error('Only admins can promote users to admin role');
    }

    // Update in MySQL
    await User.update(id, updateData);

    // Fetch full object after update
    const updatedUser = await User.findById(id);

    return updatedUser;
  }

  static async changePassword(id, newPassword) {
    const user = await User.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    const hashedPassword = await hashPassword(newPassword);
    await User.update(id, { password: hashedPassword });
    
    return { success: true, message: 'Password updated successfully' };
  }

  static async clearAllData() {
    const connection = await pool.getConnection();
    try {
      await connection.query('SET FOREIGN_KEY_CHECKS = 0');
      
      const tablesToClear = [
        'sale_items',
        'sales',
        'stock_in',
        'products',
        'motor_vehicles',
        'suppliers',
        'categories',
        'inventory_alerts'
      ];
      
      for (const table of tablesToClear) {
        await connection.query(`TRUNCATE TABLE ${table}`);
      }
      
      await connection.query('SET FOREIGN_KEY_CHECKS = 1');
      connection.release();

      return { success: true, message: 'All system data cleared successfully' };
    } catch (error) {
      if (connection) {
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');
        connection.release();
      }
      throw error;
    }
  }
}

module.exports = UserService;
