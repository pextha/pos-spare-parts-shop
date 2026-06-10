const pool = require('../config/db.mysql');

class SaleItem {
    static async createTable() {
        const sql = `
      CREATE TABLE IF NOT EXISTS sale_items (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        sale_id INT UNSIGNED NOT NULL,
        product_id VARCHAR(36) NOT NULL,
        qty INT NOT NULL,
        unit_cost DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        unit_price DECIMAL(12,2) NOT NULL,
        line_total DECIMAL(12,2) NOT NULL,
        FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;
        return pool.execute(sql);
    }

    static async create(itemData, connection = pool) {
        const { sale_id, product_id, qty, unit_cost, unit_price, line_total } = itemData;
        const [result] = await connection.execute(
            'INSERT INTO sale_items (sale_id, product_id, qty, unit_cost, unit_price, line_total) VALUES (?, ?, ?, ?, ?, ?)',
            [sale_id, product_id, qty, unit_cost || 0, unit_price, line_total]
        );
        return result.insertId;
    }

    static async findBySaleId(saleId) {
        const sql = `
      SELECT si.*, p.name as product_name, p.part_number 
      FROM sale_items si 
      JOIN products p ON si.product_id = p.id 
      WHERE si.sale_id = ?
    `;
        const [rows] = await pool.execute(sql, [saleId]);
        
        // Strip the _del_ suffix for soft-deleted items so historical receipts look perfectly normal
        return rows.map(row => {
            if (row.part_number && row.part_number.includes('_del_')) {
                row.part_number = row.part_number.split('_del_')[0];
            }
            return row;
        });
    }
}

module.exports = SaleItem;
