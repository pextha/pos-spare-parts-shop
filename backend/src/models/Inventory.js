const pool = require('../config/db.mysql');

class Inventory {
  static async createTables() {


    const alertsSql = `
      CREATE TABLE IF NOT EXISTS inventory_alerts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        product_id VARCHAR(36) NOT NULL,
        message TEXT NOT NULL,
        is_resolved TINYINT(1) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;

    // Drop drop triggers to avoid multiple declarations during initialization
    await pool.query(`DROP TRIGGER IF EXISTS after_sale_item_insert`);

    // Creates the trigger that reduces stock_qty and inserts alert if reorder level matches
    const triggerSql = `
      CREATE TRIGGER after_sale_item_insert 
      AFTER INSERT ON sale_items 
      FOR EACH ROW 
      BEGIN 
        -- Reduce product stock
        UPDATE products SET stock_qty = stock_qty - NEW.qty WHERE id = NEW.product_id;
        -- Check and alert
        IF (SELECT stock_qty FROM products WHERE id = NEW.product_id) <= (SELECT reorder_level FROM products WHERE id = NEW.product_id) THEN
           INSERT INTO inventory_alerts (product_id, message) 
           VALUES (NEW.product_id, CONCAT('Low stock alert triggered after sale. Please reorder.'));
        END IF;
      END;
    `;


    await pool.query(alertsSql);
    await pool.query(triggerSql);
  }
}

module.exports = Inventory;
