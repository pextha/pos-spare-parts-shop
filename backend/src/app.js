const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpecs = require('./config/swagger');
const config = require('./config/dotenv');
const BootstrapService = require('./services/BootstrapService');

// Routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const categoryRoutes = require('./routes/categories');
const productRoutes = require('./routes/products');

const supplierRoutes = require('./routes/suppliers');
const stockInRoutes = require('./routes/stock-in');
const motorVehicleRoutes = require('./routes/motor-vehicles');

const reportsRoutes = require('./routes/reports');
const salesRoutes = require('./routes/sales');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

if (process.env.NODE_ENV !== 'test') {
  BootstrapService.init()
    .then(() => {
      const Inventory = require('./models/Inventory');
      return Inventory.createTables();
    })
    .catch(err => {
      console.error('Critical error during initialization:', err.message);
    });
}

// Routes Registration
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/sales', require('./routes/sales'));
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/products', productRoutes);

app.use('/api/v1/suppliers', supplierRoutes);
app.use('/api/v1/stock-in', stockInRoutes);
app.use('/api/v1/motor-vehicles', motorVehicleRoutes);

app.use('/api/v1/reports', reportsRoutes);
app.use('/api/v1/sales', salesRoutes);

// Basic Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'UP', timestamp: new Date() });
});

// Global Error Handler
const errorHandler = require('./middleware/error');
app.use(errorHandler);

const PORT = config.port || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Swagger documentation available at http://localhost:${PORT}/api-docs`);
  });
}

module.exports = app; // Export for testing
