const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Sale = require('../models/Sale');
const SaleItem = require('../models/SaleItem');
const Supplier = require('../models/Supplier');
const StockIn = require('../models/StockIn');
const MotorVehicle = require('../models/MotorVehicle');
const { hashPassword } = require('../utils/hash');
const config = require('../config/dotenv');

class BootstrapService {
  static async init() {
    try {
      console.log('Initializing database bootstrap...');

      // 1. Create MySQL tables
      await User.createTable();
      await Category.createTable();
      await Product.createTable();
      await Sale.createTable();
      await SaleItem.createTable();
      console.log('MySQL tables verified.');

      // 1.1 Seed default categories
      await Category.seedDefault();
      console.log('MySQL categories seeded.');

      // 2. Create MySQL Suppliers table
      await Supplier.createTable();
      console.log('MySQL suppliers table verified.');

      await StockIn.createTable();
      console.log('MySQL stock_in table verified.');

      // 3.1 Create MySQL MotorVehicle table
      await MotorVehicle.createTable();
      console.log('MySQL motor_vehicles table verified.');

      // 3. Check if any admin exists
      const adminExists = await User.findByUsername(config.defaultAdmin.username);

      if (!adminExists) {
        console.log('No admin user found. Creating default admin...');
        const hashedPassword = await hashPassword(config.defaultAdmin.password);

        const adminId = await User.create({
          name: 'System Admin',
          username: config.defaultAdmin.username,
          password: hashedPassword,
          role: 'admin',
        });

        console.log(`Default admin created with ID: ${adminId}`);
      } else {
        console.log('Admin user already exists.');
      }

      console.log('Bootstrap completed successfully.');
    } catch (err) {
      console.error('Bootstrap failed:', err.message);
      throw err;
    }
  }
}

module.exports = BootstrapService;
