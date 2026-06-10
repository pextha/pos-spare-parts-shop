const StockIn = require('../models/StockIn');

class StockInService {
  /**
   * Return all stock-in records with optional filters.
   * @param {{ product_id?: string, date_from?: string, date_to?: string }} query
   */
  static async getAll(query = {}) {
    const { product_id, date_from, date_to } = query;

    const filters = {};
    if (product_id) filters.product_id = product_id;
    if (date_from) filters.date_from = date_from;
    if (date_to) filters.date_to = date_to;

    return StockIn.findAll(filters);
  }

  /**
   * Return a single stock-in record by id.
   * Throws a 404-style error if not found.
   * @param {number} id
   */
  static async getById(id) {
    const record = await StockIn.findById(id);
    if (!record) {
      throw new Error('Stock record not found');
    }
    return record;
  }

  /**
   * Record a goods arrival.
   *
   * Business rules enforced here:
   *  - qty must be a positive integer (≥ 1)
   *  - product_id is required
   *  - supplier_id is optional (walk-in purchase allowed)
   *  - user_id comes from the authenticated JWT, never from the request body
   *
   * The actual DB writes (INSERT + stock_qty increment) are delegated to
   * StockIn.recordArrival() which wraps them in a single MySQL transaction.
   *
   * @param {object} data        Request body fields
   * @param {string} userId      Authenticated user's id from JWT (req.user.id)
   * @returns {{ insertId: number, new_stock_qty: number }}
   */
  static async recordArrival(data, userId) {
    const { product_id, supplier_id = null, qty, unit_cost = 0, note = null } = data;

    // --- Validation ---

    if (!product_id) {
      throw new Error('product_id is required');
    }

    const parsedQty = parseInt(qty, 10);
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      throw new Error('qty must be a positive integer');
    }

    const parsedCost = parseFloat(unit_cost);
    if (isNaN(parsedCost) || parsedCost < 0) {
      throw new Error('unit_cost must be a non-negative number');
    }

    // Delegate atomic transaction to model
    const result = await StockIn.recordArrival({
      product_id,
      supplier_id: supplier_id || null,
      user_id: userId,
      qty: parsedQty,
      unit_cost: parsedCost,
      note: note || null,
    });

    return result;
  }
}

module.exports = StockInService;
