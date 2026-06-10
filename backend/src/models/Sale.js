const pool = require('../config/db.mysql');

class Sale {
    static async createTable() {
        const sql = `
      CREATE TABLE IF NOT EXISTS sales (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        invoice_no VARCHAR(30) NOT NULL UNIQUE,
        total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        paid DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        change_amt DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        payment_method ENUM('cash', 'card') NOT NULL DEFAULT 'cash',
        note TEXT,
        sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        INDEX idx_sale_date (sale_date),
        INDEX idx_invoice_no (invoice_no)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;
        return pool.execute(sql);
    }

    static async create(saleData, connection = pool) {
        const { user_id, invoice_no, total, paid, change_amt, payment_method, note } = saleData;
        const [result] = await connection.execute(
            'INSERT INTO sales (user_id, invoice_no, total, paid, change_amt, payment_method, note) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [user_id, invoice_no, total, paid, change_amt, payment_method, note]
        );
        return result.insertId;
    }

    static async findLatest() {
        const [rows] = await pool.execute('SELECT id FROM sales ORDER BY id DESC LIMIT 1');
        return rows[0];
    }

    static async findAll(filters = {}) {
        let sql = `
            SELECT s.*, u.name as cashier_name,
              (SELECT SUM(si.qty * (si.unit_price - si.unit_cost)) 
               FROM sale_items si 
               WHERE si.sale_id = s.id) as profit
            FROM sales s 
            JOIN users u ON s.user_id = u.id 
            WHERE 1=1
        `;
        const params = [];

        if (filters.date) {
            sql += ' AND DATE(s.sale_date) = ?';
            params.push(filters.date);
        }

        if (filters.user_id) {
            sql += ' AND s.user_id = ?';
            params.push(filters.user_id);
        }

        sql += ' ORDER BY s.sale_date DESC';
        const [rows] = await pool.execute(sql, params);
        return rows;
    }

    static async findById(id) {
        const [rows] = await pool.execute('SELECT s.*, u.name as cashier_name FROM sales s JOIN users u ON s.user_id = u.id WHERE s.id = ?', [id]);
        return rows[0];
    }
}

module.exports = Sale;
