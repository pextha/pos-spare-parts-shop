const Supplier = require('../models/Supplier');

class SupplierService {
  /**
   * Return all active suppliers.
   */
  static async getAllSuppliers() {
    return Supplier.findAll();
  }

  /**
   * Return a single supplier by id.
   * Throws a 404-style error if not found.
   * @param {number} id
   */
  static async getSupplierById(id) {
    const supplier = await Supplier.findById(id);
    if (!supplier) {
      throw new Error('Supplier not found');
    }
    return supplier;
  }

  /**
   * Create a new supplier.
   * Validates that `name` is present.
   * @param {{ name: string, contact_person?: string, phone?: string, email?: string, address?: string }} data
   */
  static async createSupplier(data) {
    const { name, contact_person, phone, email, address } = data;

    // Validate required field
    if (!name || !name.trim()) {
      throw new Error('Supplier name is required');
    }

    const id = await Supplier.create({
      name: name.trim(),
      contact_person: contact_person?.trim() || null,
      phone: phone?.trim() || null,
      email: email?.trim() || null,
      address: address?.trim() || null,
    });

    // Return the full created record
    const newSupplier = await Supplier.findById(id);
    return newSupplier;
  }

  /**
   * Partially update a supplier's details.
   * Validates the supplier exists before updating.
   * @param {number} id
   * @param {object} data  Fields to update
   */
  static async updateSupplier(id, data) {
    // Ensure the supplier exists
    const existing = await Supplier.findById(id);
    if (!existing) {
      throw new Error('Supplier not found');
    }

    // Strip out any fields that are undefined or not allowed to be updated
    const allowedFields = ['name', 'contact_person', 'phone', 'email', 'address'];
    const updateData = {};
    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updateData[field] = data[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      throw new Error('No valid fields provided for update');
    }

    await Supplier.update(id, updateData);

    // Return the fresh updated record
    const updated = await Supplier.findById(id);
    return updated;
  }

  /**
   * Soft-delete a supplier (set is_active = 0).
   * Validates the supplier exists and is currently active.
   * @param {number} id
   */
  static async deactivateSupplier(id) {
    const existing = await Supplier.findById(id);
    if (!existing) {
      throw new Error('Supplier not found');
    }
    if (!existing.is_active) {
      throw new Error('Supplier is already inactive');
    }

    await Supplier.deactivate(id);

    // Mirror the deactivation to SQLite and return final state
    await SyncService.deactivateSupplier(id);
    return Supplier.findById(id);
  }
}

module.exports = SupplierService;
