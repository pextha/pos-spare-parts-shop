const Category = require('../models/Category');

class CategoryService {
  static async getAllCategories() {
    return await Category.findAll();
  }

  static async getCategoryById(id) {
    const category = await Category.findById(id);
    if (!category) {
      throw new Error('Category not found');
    }
    return category;
  }

  static async createCategory(data) {
    try {
      const id = await Category.create(data);
      const newCategory = await Category.findById(id);
      return newCategory;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        throw new Error('Category name already exists');
      }
      throw err;
    }
  }

  static async updateCategory(id, data) {
    const category = await Category.findById(id);
    if (!category) {
      throw new Error('Category not found');
    }

    try {
      await Category.update(id, data);
      const updatedCategory = await Category.findById(id);
      return updatedCategory;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        throw new Error('Category name already exists');
      }
      throw err;
    }
  }

  static async deleteCategory(id) {
    const category = await Category.findById(id);
    if (!category) {
      throw new Error('Category not found');
    }

    await Category.softDelete(id);
    
    // Since we soft delete, MySQL ON DELETE SET NULL will not trigger.
    // We must manually nullify the category_id in products for MySQL.
    const pool = require('../config/db.mysql');
    try {
      await pool.execute('UPDATE products SET category_id = NULL WHERE category_id = ?', [id]);
    } catch (err) {
      console.error('Failed to update MySQL products for category soft-deletion:', err.message);
    }
    
    return true;
  }
}

module.exports = CategoryService;
