const pool = require('../config/db.mysql');
const { randomUUID: uuidv4 } = require('crypto');
class Supplier {
  /**
   * Create the suppliers table if it does not already exist.
   */
  static async createTable() {
    const sql = `
      CREATE TABLE IF NOT EXISTS suppliers (
        id             VARCHAR(36)    PRIMARY KEY,
        name           VARCHAR(150)   NOT NULL,
        contact_person VARCHAR(120),
        phone          VARCHAR(20),
        email          VARCHAR(150),
        address        TEXT,
        is_active      TINYINT(1)     NOT NULL DEFAULT 1,
        created_at     TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;
    return pool.execute(sql);
  }

  /**
   * Return all active suppliers ordered by name.
   */
  static async findAll() {
    const [rows] = await pool.execute(
      'SELECT * FROM suppliers WHERE is_active = 1 ORDER BY name ASC'
    );
    return rows;
  }

  /**
   * Find a single supplier by its primary key (active or inactive).
   * @param {number} id
   */
  static async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM suppliers WHERE id = ?', [id]);
    return rows[0];
  }

  /**
   * Insert a new supplier record.
   * @param {{ name: string, contact_person?: string, phone?: string, email?: string, address?: string }} data
   * @returns {number} insertId
   */
  static async create(data) {
    const { name, contact_person = null, phone = null, email = null, address = null } = data;
    const id = uuidv4();
    await pool.execute(
      `INSERT INTO suppliers (id, name, contact_person, phone, email, address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, name, contact_person, phone, email, address]
    );
    return id;
  }

  /**
   * Partially update a supplier record.
   * @param {number} id
   * @param {object} updateData  Key/value pairs of columns to update
   * @returns {number} affectedRows
   */
  static async update(id, updateData) {
    const fields = Object.keys(updateData);
    const values = Object.values(updateData);
    const setClause = fields.map((field) => `${field} = ?`).join(', ');

    const [result] = await pool.execute(
      `UPDATE suppliers SET ${setClause} WHERE id = ?`,
      [...values, id]
    );
    return result.affectedRows;
  }

  /**
   * Soft-delete: marks a supplier as inactive (is_active = 0).
   * @param {number} id
   * @returns {number} affectedRows
   */
  static async deactivate(id) {
    const [result] = await pool.execute(
      'UPDATE suppliers SET is_active = 0 WHERE id = ?',
      [id]
    );
    return result.affectedRows;
  }
}

module.exports = Supplier;
