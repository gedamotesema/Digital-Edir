import swaggerJsdoc from 'swagger-jsdoc';

const options: any = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'EdirApp API',
      version: '1.0.0',
      description: 'API documentation for EdirApp - Ethiopian Community Mutual Aid Management System',
      contact: {
        name: 'EdirApp Support',
        email: 'support@edirapp.com',
      },
      license: {
        name: 'ISC',
      },
    },
    servers: [
      {
        url: process.env.API_URL || 'http://localhost:3000/api',
        description: 'Development server',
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
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            role: { type: 'string', enum: ['ADMIN', 'MEMBER'] },
            edirId: { type: 'string' },
          },
        },
        Member: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            email: { type: 'string' },
            phone: { type: 'string' },
            status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED'] },
            address: { type: 'string' },
            emergencyContact: { type: 'string' },
            dependents: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  relation: { type: 'string' },
                  age: { type: 'number' },
                },
              },
            },
          },
        },
        Contribution: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            memberId: { type: 'string' },
            amount: { type: 'number' },
            month: { type: 'number' },
            year: { type: 'number' },
            status: { type: 'string', enum: ['PAID', 'PENDING', 'OVERDUE'] },
            paymentMethod: { type: 'string' },
            paymentDate: { type: 'string', format: 'date-time' },
          },
        },
        FuneralCase: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            memberId: { type: 'string' },
            incidentDate: { type: 'string', format: 'date-time' },
            status: { type: 'string', enum: ['OPEN', 'CLOSED', 'PENDING'] },
            amountDisbursed: { type: 'number' },
            description: { type: 'string' },
            location: { type: 'string' },
            disbursements: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  amount: { type: 'number' },
                  description: { type: 'string' },
                  date: { type: 'string', format: 'date-time' },
                },
              },
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string' },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/**/*.ts'], // Path to the API routes
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
