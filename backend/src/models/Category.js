const pool = require('../config/db.mysql');
const { randomUUID: uuidv4 } = require('crypto');

class Category {
  static async createTable() {
    const sql = `
      CREATE TABLE IF NOT EXISTS categories (
        id         VARCHAR(36)    PRIMARY KEY,
        name       VARCHAR(100)   NOT NULL UNIQUE,
        is_active  TINYINT(1)     NOT NULL DEFAULT 1,
        created_at TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;
    return pool.execute(sql);
  }

  static async seedDefault() {
    // Check if table is empty
    const [rows] = await pool.execute('SELECT COUNT(*) as count FROM categories');
    if (rows[0].count === 0) {
      console.log('Seeding default categories with UUIDs...');
      const defaultCategories = [
        'Engine Parts', 'Brake Parts', 'Filters', 'Electrical',
        'Suspension', 'Body Parts', 'Transmission', 'Cooling System',
        'Exhaust', 'Accessories'
      ];

      for (const name of defaultCategories) {
        await this.create({ name });
      }
    }
  }

  static async findAll() {
    const [rows] = await pool.execute('SELECT * FROM categories WHERE is_active = 1');
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM categories WHERE id = ? AND is_active = 1', [id]);
    return rows[0];
  }

  static async create(categoryData) {
    const { name } = categoryData;
    const id = uuidv4();
    await pool.execute('INSERT INTO categories (id, name) VALUES (?, ?)', [id, name]);
    return id;
  }

  static async update(id, categoryData) {
    const { name } = categoryData;
    const [result] = await pool.execute('UPDATE categories SET name = ? WHERE id = ?', [name, id]);
    return result.affectedRows;
  }

  static async softDelete(id) {
    const [result] = await pool.execute('UPDATE categories SET is_active = 0 WHERE id = ?', [id]);
    return result.affectedRows;
  }
}

module.exports = Category;
