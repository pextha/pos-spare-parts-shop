const dotenv = require('dotenv');
const path = require('path');

// Determine which .env file to load
const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
dotenv.config({ path: path.join(__dirname, '../../', envFile) });

module.exports = {
  port: process.env.PORT || 5000,
  apiUrl: process.env.API_URL || `http://localhost:${process.env.PORT || 5000}/api/v1`,
  mysql: {
    host: process.env.MYSQL_HOST || 'localhost',
    port: process.env.MYSQL_PORT || 3306,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
  },
  sqlite: {
    path: process.env.SQLITE_PATH || './data/backup.sqlite',
  },
  jwtSecret: process.env.JWT_SECRET,
  defaultAdmin: {
    username: process.env.DEFAULT_ADMIN_USER || 'admin',
    password: process.env.DEFAULT_ADMIN_PASS || 'admin123',
  },
};
