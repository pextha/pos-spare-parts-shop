const Category = require('../models/Category');
const Product = require('../models/Product');
const Sale = require('../models/Sale');
const SaleItem = require('../models/SaleItem');
const SalesService = require('../services/SalesService');
const SalesController = require('../controllers/SalesController');
const salesRoutes = require('../routes/sales');

describe('Dependency Test', () => {
    it('should load all dependencies', () => {
        expect(Category).toBeDefined();
        expect(Product).toBeDefined();
        expect(Sale).toBeDefined();
        expect(SaleItem).toBeDefined();
        expect(SalesService).toBeDefined();
        expect(SalesController).toBeDefined();
        expect(salesRoutes).toBeDefined();
    });
});
