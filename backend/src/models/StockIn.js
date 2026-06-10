const pool = require('../config/db.mysql');
const { randomUUID: uuidv4 } = require('crypto');

class StockIn {
  /**
   * Create the stock_in table if it does not already exist.
   *
   * The FK to products(id) is added in a separate ALTER TABLE step so that
   * bootstrap never fails when the products table has not been created yet.
   * Once the full project is assembled and products exists, the FK is enforced
   * automatically on the next startup.
   */
  static async createTable() {
    // Step 1 — base table (always succeeds regardless of products table)
    const createSql = `
      CREATE TABLE IF NOT EXISTS stock_in (
        id          VARCHAR(36)    PRIMARY KEY,
        product_id  VARCHAR(36)    NOT NULL,
        supplier_id VARCHAR(36)    DEFAULT NULL,
        user_id     VARCHAR(36)    NOT NULL,
        qty         INT            NOT NULL,
        unit_cost   DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
        note        TEXT,
        created_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL,
        FOREIGN KEY (user_id)     REFERENCES users(id),
        INDEX idx_product (product_id),
        INDEX idx_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;
    await pool.execute(createSql);

    // Step 2 — add FK to products once that table exists
    await StockIn.addProductFK();
  }

  /**
   * Attempt to add the FK constraint from stock_in.product_id → products.id.
   * Silently skips if:
   *   - The products table does not exist yet (errno 150 / 1005)
   *   - The constraint already exists (errno 1826)
   * This makes the method safe to call on every bootstrap.
   */
  static async addProductFK() {
    const fkSql = `
      ALTER TABLE stock_in
        ADD CONSTRAINT fk_stock_in_product
        FOREIGN KEY (product_id) REFERENCES products(id);
    `;
    try {
      await pool.execute(fkSql);
      console.log('FK stock_in → products added.');
    } catch (err) {
      // 1005 = can't create table (FK target missing)
      // 1826 = duplicate FK constraint (already exists)
      if (err.errno === 1005 || err.errno === 1826) {
        // products table not yet available or FK already applied — skip silently
      } else {
        throw err; // unexpected error — re-throw
      }
    }
  }

  /**
   * Return all stock-in records with optional filters.
   * Joins product name and supplier name for display.
   *
   * @param {{ product_id?: number, date_from?: string, date_to?: string }} filters
   */
  static async findAll(filters = {}) {
    const { product_id, date_from, date_to } = filters;
    const conditions = [];
    const params = [];

    if (product_id) {
      conditions.push('si.product_id = ?');
      params.push(product_id);
    }
    if (date_from) {
      conditions.push('si.created_at >= ?');
      params.push(date_from);
    }
    if (date_to) {
      conditions.push('si.created_at <= ?');
      params.push(date_to);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.execute(
      `SELECT
         si.id,
         si.qty,
         si.unit_cost,
         si.note,
         si.created_at,
         si.product_id,
         p.name          AS product_name,
         p.part_number,
         si.supplier_id,
         s.name          AS supplier_name,
         si.user_id,
         u.name          AS recorded_by
       FROM stock_in si
       JOIN products  p ON si.product_id  = p.id
       LEFT JOIN suppliers s ON si.supplier_id = s.id
       JOIN users     u ON si.user_id     = u.id
       ${whereClause}
       ORDER BY si.created_at DESC`,
      params
    );
    
    // Strip the _del_ suffix for soft-deleted items
    return rows.map(row => {
      if (row.part_number && row.part_number.includes('_del_')) {
        row.part_number = row.part_number.split('_del_')[0];
      }
      return row;
    });
  }

  /**
   * Return a single stock-in record by id with joined details.
   * @param {number} id
   */
  static async findById(id) {
    const [rows] = await pool.execute(
      `SELECT
         si.id,
         si.qty,
         si.unit_cost,
         si.note,
         si.created_at,
         si.product_id,
         p.name          AS product_name,
         p.part_number,
         p.stock_qty     AS current_stock_qty,
         si.supplier_id,
         s.name          AS supplier_name,
         si.user_id,
         u.name          AS recorded_by
       FROM stock_in si
       JOIN products  p ON si.product_id  = p.id
       LEFT JOIN suppliers s ON si.supplier_id = s.id
       JOIN users     u ON si.user_id     = u.id
       WHERE si.id = ?`,
      [id]
    );
    
    const row = rows[0];
    if (row && row.part_number && row.part_number.includes('_del_')) {
      row.part_number = row.part_number.split('_del_')[0];
    }
    return row;
  }

  /**
   * Record a goods arrival.
   *
   * ATOMIC TRANSACTION:
   *   1. INSERT into stock_in
   *   2. UPDATE products.stock_qty += qty
   *
   * Both steps succeed or both are rolled back — no partial updates.
   *
   * @param {{ product_id: number, supplier_id: number|null, user_id: string, qty: number, unit_cost: number, note?: string }} data
   * @returns {{ insertId: number, new_stock_qty: number }}
   */
  static async recordArrival(data) {
    const { product_id, supplier_id = null, user_id, qty, unit_cost, note = null } = data;

    // Acquire a dedicated connection so we can run a transaction
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 1. Insert the stock_in record
      const id = uuidv4();
      await conn.execute(
        `INSERT INTO stock_in (id, product_id, supplier_id, user_id, qty, unit_cost, note)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, product_id, supplier_id, user_id, qty, unit_cost, note]
      );

      // 2. Calculate new Moving Average Cost and increment stock_qty
      const [productRows] = await conn.execute(
        'SELECT stock_qty, cost_price FROM products WHERE id = ? FOR UPDATE',
        [product_id]
      );
      
      const currentStock = Number(productRows[0]?.stock_qty) || 0;
      const currentCost = Number(productRows[0]?.cost_price) || 0;
      
      const totalCurrentValue = currentStock * currentCost;
      const newStockValue = Number(qty) * Number(unit_cost);
      const newStockQty = currentStock + Number(qty);
      
      const newAverageCost = newStockQty > 0 ? (totalCurrentValue + newStockValue) / newStockQty : 0;

      await conn.execute(
        'UPDATE products SET stock_qty = ?, cost_price = ? WHERE id = ?',
        [newStockQty, newAverageCost, product_id]
      );

      // 3. Set the new_stock_qty for the response
      const new_stock_qty = newStockQty;

      await conn.commit();
      return { id, new_stock_qty };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
}

module.exports = StockIn;
