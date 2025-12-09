import swaggerAutogen from 'swagger-autogen';

const doc = {
  info: {
    version: '1.0.0',
    title: 'News API - Filter Service',
    description: 'API to convert JSON filters to OData format for news filtering',
  },
  host: `localhost:${process.env.PORT || 3000}`,
  basePath: '/',
  schemes: ['http'],
  consumes: ['application/json'],
  produces: ['application/json'],
  tags: [
    {
      name: 'Filters',
      description: 'Endpoints for filter conversion'
    },
    {
      name: 'Routes',
      description: 'Dynamic route management endpoints'
    },
    {
      name: 'Health',
      description: 'Health check endpoints'
    }
  ],
  definitions: {
    FilterRequest: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          example: 'sports'
        },
        country: {
          type: 'array',
          items: {
            type: 'string'
          },
          example: ['US', 'UK']
        },
        date: {
          type: 'string',
          example: '2025-11-29'
        }
      }
    },
    FilterResponse: {
      type: 'object',
      properties: {
        success: {
          type: 'boolean',
          example: true
        },
        odataFilter: {
          type: 'string',
          example: "category eq 'sports' and (country eq 'US' or country eq 'UK')"
        }
      }
    },
    ErrorResponse: {
      type: 'object',
      properties: {
        error: {
          type: 'string',
          example: 'Invalid request body'
        }
      }
    },
    RouteRequest: {
      type: 'object',
      required: ['route', 'folder'],
      properties: {
        route: {
          type: 'string',
          example: '/about',
          description: 'Path da rota (deve começar com /)'
        },
        folder: {
          type: 'string',
          example: 'about',
          description: 'Nome da pasta em src/pages/'
        }
      }
    },
    RouteItem: {
      type: 'object',
      properties: {
        route: {
          type: 'string',
          example: '/about'
        },
        folder: {
          type: 'string',
          example: 'about'
        },
        file: {
          type: 'string',
          example: 'src/pages/about/index.html'
        }
      }
    },
    RouteResponse: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Rota adicionada com sucesso'
        },
        route: {
          $ref: '#/definitions/RouteItem'
        }
      }
    }
  }
};

const outputFile = './swagger-output.json';
const endpointsFiles = ['./src/index.ts', './src/routes/filter.routes.ts', './src/routes/router.routes.ts'];

swaggerAutogen({ openapi: '3.0.0' })(outputFile, endpointsFiles, doc).then(() => {
  console.log('✅ Swagger documentation generated successfully!');
  console.log('📄 File: swagger-output.json');
});