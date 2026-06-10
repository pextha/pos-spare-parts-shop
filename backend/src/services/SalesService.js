const pool = require('../config/db.mysql');
const Sale = require('../models/Sale');
const SaleItem = require('../models/SaleItem');
const Product = require('../models/Product');

class SalesService {
    static async createSale(saleData) {
        const { user_id, items, paid, payment_method, note } = saleData;

        const connection = await pool.getConnection();
        await connection.beginTransaction();

        try {
            // 1. Generate Invoice Number (INV-YYYY-NNNNN)
            const year = new Date().getFullYear();
            const [latestSale] = await connection.execute('SELECT id FROM sales ORDER BY id DESC LIMIT 1');
            const nextId = (latestSale?.[0]?.id || 0) + 1;
            const invoice_no = `INV-${year}-${String(nextId).padStart(5, '0')}`;

            let total = 0;
            const saleItemsToCreate = [];

            // 2. Validate items and calculate total
            for (const item of items) {
                const product = await Product.findById(item.product_id);
                if (!product) {
                    throw new Error(`Product with ID ${item.product_id} not found`);
                }

                if (product.stock_qty < item.qty) {
                    throw new Error(`Insufficient stock for product: ${product.name}. Available: ${product.stock_qty}, Requested: ${item.qty}`);
                }

                const line_total = item.qty * product.selling_price;
                total += line_total;

                saleItemsToCreate.push({
                    product_id: item.product_id,
                    qty: item.qty,
                    unit_price: product.selling_price, // Price snapshot
                    line_total: line_total
                });
            }

            const change_amt = paid - total;
            if (change_amt < 0) {
                throw new Error('Paid amount is less than total price');
            }

            // 3. Create Sale record
            const sale_id = await Sale.create({
                user_id,
                invoice_no,
                total,
                paid,
                change_amt,
                payment_method,
                note
            }, connection);

            // 4. Create SaleItems (stock update is handled by DB trigger)
            for (const item of saleItemsToCreate) {
                await SaleItem.create({
                    sale_id,
                    ...item
                }, connection);
            }

            await connection.commit();

            return {
                sale_id,
                invoice_no,
                total,
                paid,
                change_amt
            };
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    }

    static async getAllSales(filters) {
        return await Sale.findAll(filters);
    }

    static async getSaleById(id) {
        const sale = await Sale.findById(id);
        if (!sale) return null;

        const items = await SaleItem.findBySaleId(id);
        return { ...sale, items };
    }
}

module.exports = SalesService;
