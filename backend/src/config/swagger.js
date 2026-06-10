const swaggerJsdoc = require('swagger-jsdoc');
const config = require('./dotenv');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Spare-Parts POS API',
      version: '1.0.0',
      description: 'API documentation for the User Management and Authentication feature',
    },
    servers: [
      {
        url: '/api/v1',
        description: 'Current API Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/routes/*.js'], // Path to the API docs
};

const specs = swaggerJsdoc(options);

module.exports = specs;
