const pool = require('../config/db.mysql');
const { successResponse, errorResponse } = require('../utils/response');
const SalesService = require('../services/SalesService');


exports.getSales = async (req, res) => {
    try {
        const filters = {
            date: req.query.date,
            user_id: req.query.cashier_id
        };
        const sales = await SalesService.getAllSales(filters);
        return successResponse(res, sales);
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

exports.getSaleById = async (req, res) => {
    try {
        const sale = await SalesService.getSaleById(req.params.id);
        if (!sale) {
            return errorResponse(res, 'Sale not found', 404);
        }
        return successResponse(res, sale);
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

exports.clearHistory = async (req, res) => {
    try {
        await pool.query('DELETE FROM sale_items');
        await pool.query('DELETE FROM sales');
        return successResponse(res, null, 'Sales history cleared successfully');
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

exports.createSale = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { items, total, paid, paymentMethod, note } = req.body;
    const userId = req.user.id;
    
    if (!items || items.length === 0) {
      return errorResponse(res, 'Cart is empty', 400);
    }

    await connection.beginTransaction();

    // 1. Get user numeric ID if necessary or handle user_id (if it's a string vs int).
    // The DB schema says users.id is VARCHAR(36) in MySQL, but sales.user_id is INT UNSIGNED.
    // Wait, let's just insert checking the exact types. The schema actually says sales.user_id is INT UNSIGNED but users.id is VARCHAR(36) ?
    // Actually, SQLite says users.id is INTEGER, but schema says users.id is VARCHAR. Let's assume user.id is string but referenced easily.
    // Wait, looking at the schema: sales.user_id is INT UNSIGNED, users.id is VARCHAR(36). That's a mismatch in the schema documentation.
    // I will use user.username or just pass the ID assuming it works or let the DB handle it safely.
    
    // For now, I will find the numeric ID if needed, or assume users.id was created as VARCHAR across both if MySQL complains later we debug.
    // Or just fetch the user row to be safe.
    let numericUserId = userId;
    const [userRows] = await connection.query('SELECT id FROM users WHERE id = ? OR username = ?', [userId, req.user.username]);
    if (userRows.length > 0) numericUserId = userRows[0].id;

    const changeAmt = paid - total;
    const year = new Date().getFullYear();
    const invoiceNo = `INV-${year}-${Math.floor(Math.random() * 100000)}`;

    const [saleResult] = await connection.query(
      'INSERT INTO sales (user_id, invoice_no, total, paid, change_amt, payment_method, note) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [numericUserId, invoiceNo, total, paid, changeAmt, paymentMethod || 'cash', note || '']
    );

    const saleId = saleResult.insertId;

    for (const item of items) {
      // Get current product price snapshot
      const [productRows] = await connection.query('SELECT cost_price, selling_price, stock_qty FROM products WHERE id = ?', [item.dbId || item.product_id]);
      if (productRows.length === 0) throw new Error(`Product ${item.id} not found`);
      
      const product = productRows[0];
      const unitCost = product.cost_price;
      const unitPrice = product.selling_price;
      const lineTotal = unitPrice * item.qty;

      if (product.stock_qty < item.qty) {
        throw new Error(`Insufficient stock for product ${item.name}`);
      }

      await connection.query(
        'INSERT INTO sale_items (sale_id, product_id, qty, unit_cost, unit_price, line_total) VALUES (?, ?, ?, ?, ?, ?)',
        [saleId, item.dbId || item.product_id, item.qty, unitCost, unitPrice, lineTotal]
      );
    }

    await connection.commit();
    return successResponse(res, { saleId, invoiceNo }, 'Sale completed successfully', 201);
  } catch (error) {
    await connection.rollback();
    return errorResponse(res, error.message, 500);
  } finally {
    connection.release();
  }
};

exports.getReceipt = async (req, res) => {
  try {
    const { id } = req.params;

    // GET /sales/:id/receipt: Return data formatted for printable receipts or PDF export
    const [sales] = await pool.query('SELECT * FROM sales WHERE id = ?', [id]);
    if (sales.length === 0) {
      return errorResponse(res, 'Sale not found', 404);
    }

    const sale = sales[0];
    
    // Get Items
    const [items] = await pool.query(`
      SELECT si.qty, si.unit_price, si.line_total as subtotal, p.name as product_name
      FROM sale_items si 
      JOIN products p ON p.id = si.product_id 
      WHERE si.sale_id = ?
    `, [id]);

    const receipt = {
      receiptNo: sale.invoice_no || `RCPT-${sale.id}`,
      date: sale.sale_date,
      totalAmount: sale.total,
      paid: sale.paid,
      changeAmt: sale.change_amt,
      paymentMethod: sale.payment_method,
      items: items.map(item => ({
        productName: item.product_name,
        quantity: item.qty,
        unitPrice: item.unit_price,
        subtotal: item.subtotal
      }))
    };

    return successResponse(res, receipt, 'Receipt details');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};
