const pool = require('../config/db.mysql');
const { randomUUID: uuidv4 } = require('crypto');

class Product {
  static async createTable() {
    const sql = `
      CREATE TABLE IF NOT EXISTS products (
        id            VARCHAR(36)    PRIMARY KEY,
        category_id   VARCHAR(36)    DEFAULT NULL,
        part_number   VARCHAR(80)    NOT NULL,
        name          VARCHAR(200)   NOT NULL,
        cost_price    DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
        selling_price DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
        stock_qty     INT            NOT NULL DEFAULT 0,
        reorder_level INT            NOT NULL DEFAULT 5,
        barcode       VARCHAR(100)   UNIQUE,
        image_url     VARCHAR(500),
        supports      JSON           DEFAULT NULL,
        is_active     TINYINT(1)     NOT NULL DEFAULT 1,
        created_at    TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
        updated_at    TIMESTAMP      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
        INDEX idx_part_number (part_number),
        INDEX idx_barcode (barcode),
        FULLTEXT INDEX idx_search (name, part_number)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;
    return pool.execute(sql);
  }

  static async findAll(options = {}) {
    let sql = 'SELECT * FROM products WHERE is_active = 1';
    let countSql = 'SELECT COUNT(*) as total FROM products WHERE is_active = 1';
    const params = [];

    if (options.categoryId) {
      sql += ' AND category_id = ?';
      countSql += ' AND category_id = ?';
      params.push(options.categoryId);
    }

    if (options.search) {
      sql += ' AND MATCH(name, part_number) AGAINST(? IN BOOLEAN MODE)';
      countSql += ' AND MATCH(name, part_number) AGAINST(? IN BOOLEAN MODE)';
      // Append * to search term for wildcard matching if it doesn't have it
      const searchTerm = options.search.includes('*') ? options.search : `${options.search}*`;
      params.push(searchTerm);
    }

    if (options.motorVehicleId) {
      sql += ' AND JSON_CONTAINS(supports, ?)';
      countSql += ' AND JSON_CONTAINS(supports, ?)';
      params.push(JSON.stringify(options.motorVehicleId));
    }

    if (options.barcode) {
      sql += ' AND barcode = ?';
      countSql += ' AND barcode = ?';
      params.push(options.barcode);
    }

    // First get the total count
    const [countRows] = await pool.execute(countSql, params);
    const total = countRows[0].total;

    sql += ' ORDER BY CAST(part_number AS UNSIGNED) ASC, LENGTH(part_number) ASC, part_number ASC';

    // Then apply pagination to the main query
    if (options.limit !== undefined && options.offset !== undefined) {
      sql += ' LIMIT ? OFFSET ?';
      // pool.execute expects strings for numbers in LIMIT/OFFSET sometimes, 
      // but usually mysql2 handles integers fine if bound as strings or casted.
      // We push them as strings to be perfectly safe with mysql2 prepare.
      params.push(options.limit.toString(), options.offset.toString());
    }

    const [rows] = await pool.execute(sql, params);
    return { products: rows, total };
  }

  static async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM products WHERE id = ? AND is_active = 1', [id]);
    return rows[0];
  }

  static async create(productData) {
    const {
      category_id, part_number, name, cost_price, selling_price,
      reorder_level, barcode, image_url, stock_qty, supports
    } = productData;

    const id = uuidv4();

    await pool.execute(
      `INSERT INTO products (
        id, category_id, part_number, name, cost_price, selling_price,
        reorder_level, barcode, image_url, stock_qty, supports
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, category_id || null, part_number, name, cost_price || 0, selling_price || 0,
        reorder_level !== undefined ? reorder_level : 5, barcode || null, image_url || null,
        stock_qty || 0, supports ? JSON.stringify(supports) : null
      ]
    );
    return id;
  }

  static async update(id, updateData) {
    // Exclude stock_qty from being updated directly here.
    const fields = Object.keys(updateData).filter(f => f !== 'stock_qty');
    if (fields.length === 0) return 0;

    const values = fields.map(field => {
      if (field === 'supports') return JSON.stringify(updateData[field]);
      return updateData[field];
    });
    const setClause = fields.map(field => `${field} = ?`).join(', ');

    const [result] = await pool.execute(
      `UPDATE products SET ${setClause} WHERE id = ?`,
      [...values, id]
    );
    return result.affectedRows;
  }

  static async softDelete(id) {
    const sql = `
      UPDATE products 
      SET is_active = 0, 
          part_number = CONCAT(SUBSTRING(part_number, 1, 55), '_del_', UNIX_TIMESTAMP()),
          barcode = IF(barcode IS NOT NULL, CONCAT(SUBSTRING(barcode, 1, 75), '_del_', UNIX_TIMESTAMP()), NULL)
      WHERE id = ?
    `;
    const [result] = await pool.execute(sql, [id]);
    return result.affectedRows;
  }

  static async findLowStock() {
    const [rows] = await pool.execute('SELECT * FROM products WHERE stock_qty <= reorder_level AND is_active = 1 ORDER BY CAST(part_number AS UNSIGNED) ASC, LENGTH(part_number) ASC, part_number ASC');
    return rows;
  }
}

module.exports = Product;
