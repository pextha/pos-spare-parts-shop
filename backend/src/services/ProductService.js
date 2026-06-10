const Product = require('../models/Product');

class ProductService {
  /**
   * Helper to omit cost_price if user is not authorized to see it
   */
  static _filterProductCost(product, userRole) {
    if (userRole !== 'admin' && userRole !== 'storekeeper') {
      const { cost_price, ...rest } = product;
      return rest;
    }
    return product;
  }

  static async getAllProducts(query, userRole) {
    const page = parseInt(query.page, 10) || 1;
    const limit = parseInt(query.limit, 10) || 10;
    const offset = (page - 1) * limit;

    const result = await Product.findAll({
      search: query.search,
      categoryId: query.category,
      motorVehicleId: query.motor_vehicle_id,
      barcode: query.barcode,
      limit,
      offset
    });

    return {
      products: result.products.map(p => this._filterProductCost(p, userRole)),
      pagination: {
        total: result.total,
        page,
        limit,
        totalPages: Math.ceil(result.total / limit)
      }
    };
  }

  static async getProductById(id, userRole) {
    const product = await Product.findById(id);
    if (!product) {
      throw new Error('Product not found');
    }
    return this._filterProductCost(product, userRole);
  }

  static async getLowStockProducts(userRole) {
    const products = await Product.findLowStock();
    return products.map(p => this._filterProductCost(p, userRole));
  }

  static async createProduct(data) {
    try {
      const id = await Product.create(data);
      const newProduct = await Product.findById(id);
      return newProduct;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        if (err.message.includes('barcode')) {
          throw new Error('Barcode already exists');
        }
        throw new Error('Duplicate entry');
      }
      throw err;
    }
  }

  static async updateProduct(id, data) {
    const product = await Product.findById(id);
    if (!product) {
      throw new Error('Product not found');
    }

    try {
      // Do not allow direct stock_qty update (also guarded in model, but good to be explicit here too)
      delete data.stock_qty;

      await Product.update(id, data);
      const updatedProduct = await Product.findById(id);
      return updatedProduct;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        if (err.message.includes('barcode')) {
          throw new Error('Barcode already exists');
        }
        throw new Error('Duplicate entry');
      }
      throw err;
    }
  }

  static async deleteProduct(id) {
    const product = await Product.findById(id);
    if (!product) {
      throw new Error('Product not found');
    }

    const success = await Product.softDelete(id);
    return success;
  }
}

module.exports = ProductService;
