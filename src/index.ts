import express, { Request, Response, NextFunction } from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from '../swagger-output.json';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import filterRoutes from './routes/filter.routes.js';
import routerRoutes from './routes/router.routes.js';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const NODE_ENV = process.env.NODE_ENV || 'development';

const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: true, limit: '16kb' }));
app.use(express.static('public'));
app.use(express.static(path.join(__dirname, 'pages')));

app.get('/', (_req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, 'pages', 'router.html'));
});

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: NODE_ENV
  });
});

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
  customCss: '.swagger-ui .topbar { display: none }'
}));

app.use('/api', filterRoutes);
app.use('/api', routerRoutes);
app.get('/:route', (req: Request, res: Response) => {
  const route = req.params.route;

  fs.readFile(path.join(__dirname, 'routes.config.json'), 'utf-8', (err, data) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to read routes configuration' });
    }
    
    let routes: { route: string; file: string }[] = [];
    
    try {
      routes = JSON.parse(data);
    } catch (parseErr) {
      return res.status(500).json({ error: 'Invalid routes configuration format' });
    }

    const matchedRoute = routes.find(r => r.route === `/${route}`);
    console.log('Matched Route:', matchedRoute);
    
    if (matchedRoute) {
      return res.sendFile(path.join(__dirname, matchedRoute.file));
    }
    return res.status(404).json({ error: 'Route not found' });
  });
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Error:', err.message);
  console.error(err.stack);

  res.status(500).json({
    error: NODE_ENV === 'production' ? 'Internal server error' : err.message,
    ...(NODE_ENV !== 'production' && { stack: err.stack })
  });
});

const server = app.listen(PORT, () => {
  console.log(`\n🚀 News API server started on port ${PORT}`);
});

const shutdown = (_: string) => {
  server.close(() => {
    console.log('Server closed. Exiting process.');
    process.exit(0);
  });

  setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('uncaughtException', (err: Error) => {
  console.error('Uncaught Exception:', err);
  shutdown('uncaughtException');
});

process.on('unhandledRejection', (reason: unknown) => {
  console.error('Unhandled Rejection:', reason);
  shutdown('unhandledRejection');
});