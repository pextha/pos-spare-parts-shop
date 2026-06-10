const pool = require('../config/db.mysql');
const crypto = require('crypto');

class User {
  static async createTable() {
    const sql = `
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        username VARCHAR(50) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin', 'cashier', 'storekeeper') NOT NULL,
        is_active TINYINT(1) DEFAULT 1,
        last_login DATETIME,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;
    return pool.execute(sql);
  }

  static async findByUsername(username) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE username = ?', [username]);
    return rows[0];
  }

  static async create(userData) {
    const { name, username, password, role } = userData;
    const id = crypto.randomUUID();
    await pool.execute(
      'INSERT INTO users (id, name, username, password, role) VALUES (?, ?, ?, ?, ?)',
      [id, name, username, password, role]
    );
    return id;
  }

  static async findAll() {
    const [rows] = await pool.execute('SELECT id, name, username, role, is_active, last_login, created_at FROM users');
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0];
  }

  static async update(id, updateData) {
    const fields = Object.keys(updateData);
    const values = Object.values(updateData);
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    
    const [result] = await pool.execute(
      `UPDATE users SET ${setClause} WHERE id = ?`,
      [...values, id]
    );
    return result.affectedRows;
  }
}

module.exports = User;
