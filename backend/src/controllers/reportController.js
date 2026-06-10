const pool = require('../config/db.mysql');
const { successResponse, errorResponse } = require('../utils/response');

exports.getSalesSummary = async (req, res) => {
  try {
    const dailyQuery = `SELECT SUM(total) as total FROM sales WHERE DATE(sale_date) = CURDATE()`;
    const weeklyQuery = `SELECT SUM(total) as total FROM sales WHERE sale_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)`;
    const monthlyQuery = `SELECT SUM(total) as total FROM sales WHERE sale_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`;
    const lowStockQuery = `SELECT COUNT(*) as count FROM products WHERE stock_qty <= reorder_level`;
    
    // Profit margin query over the last 30 days
    const profitQuery = `
      SELECT 
        SUM(si.qty * si.unit_price) as total_revenue,
        SUM(si.qty * (si.unit_price - si.unit_cost)) as total_profit
      FROM sale_items si
      JOIN sales s ON si.sale_id = s.id
      WHERE s.sale_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
    `;

    const [[daily]] = await pool.query(dailyQuery);
    const [[weekly]] = await pool.query(weeklyQuery);
    const [[monthly]] = await pool.query(monthlyQuery);
    const [[lowStock]] = await pool.query(lowStockQuery);
    const [[profitData]] = await pool.query(profitQuery);

    let profitMargin = 0;
    if (profitData && profitData.total_revenue > 0) {
      profitMargin = (profitData.total_profit / profitData.total_revenue) * 100;
    }

    return successResponse(res, {
      daily: daily?.total || 0,
      weekly: weekly?.total || 0,
      monthly: monthly?.total || 0,
      lowStockCount: lowStock?.count || 0,
      profitMargin: profitMargin.toFixed(1)
    }, 'Sales Summary');
  } catch (error) {
    return errorResponse(res, 'Failed to generate sales summary', 500, error.message);
  }
};

exports.getTopProducts = async (req, res) => {
  try {
    // Top products combined by quantity
    const query = `
      SELECT p.id, p.name, sum(si.qty) as total_sold, sum(si.line_total) as total_revenue
      FROM sale_items si
      JOIN products p ON p.id = si.product_id
      GROUP BY p.id, p.name
      ORDER BY total_sold DESC
      LIMIT 10
    `;
    const [rows] = await pool.query(query);
    return successResponse(res, rows, 'Top Products');
  } catch (error) {
    return errorResponse(res, 'Failed to fetch top products', 500, error.message);
  }
};

exports.getStockValue = async (req, res) => {
  try {
    // Calculates total inventory value (comparing cost vs. selling price).
    const query = `
      SELECT 
        SUM(p.stock_qty * p.cost_price) as total_cost_value,
        SUM(p.stock_qty * p.selling_price) as total_selling_value
      FROM products p;
    `;
    const [[result]] = await pool.query(query);

    const alertQuery = `SELECT COUNT(*) as count FROM inventory_alerts WHERE is_resolved = 0`;
    const [[alertResult]] = await pool.query(alertQuery);

    return successResponse(res, {
      totalCostValue: result.total_cost_value || 0,
      totalSellingValue: result.total_selling_value || 0,
      projectedProfit: (result.total_selling_value || 0) - (result.total_cost_value || 0),
      lowStockCount: alertResult.count || 0
    }, 'Stock Value');
  } catch (error) {
    return errorResponse(res, 'Failed to calculate stock value', 500, error.message);
  }
};

exports.syncToSQLite = async (req, res) => {
  try {
    return successResponse(res, null, 'Sync not needed. Backend is 100% online.');
  } catch (error) {
    return errorResponse(res, 'SQLite sync failed', 500, error.message);
  }
};
