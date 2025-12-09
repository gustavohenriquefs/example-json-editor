import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

interface RouteConfig {
  route: string;
  file: string;
}

router.post('/routes', (req: Request, res: Response) => {
  const allRoutes: RouteConfig[] = req.body;

  if (!Array.isArray(allRoutes)) {
    return res.status(400).json({ error: 'Request body must be an array of routes' });
  }
  
  const routesPath = path.join(__dirname, '..', 'routes.config.json');
  const dir = path.dirname(routesPath);

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const content = JSON.stringify(allRoutes, null, 2);

  try {
    fs.writeFileSync(routesPath, content, 'utf-8');

    res.status(201).json({
      message: 'Routes configuration saved successfully',
      saved: allRoutes.length,
      path: routesPath
    });
  } catch (err: any) {
    return res.status(500).json({
      error: 'Failed to save routes configuration',
      details: err.message
    });
  }
});

router.get('/routes', (req: Request, res: Response) => {
  const routesPath = path.join(__dirname, '..', 'routes.config.json');

  if (!fs.existsSync(routesPath)) {
    return res.status(200).json([{ route: '/', file: 'src/pages/router.html' }]);
  }

  fs.readFile(routesPath, 'utf-8', (err, data) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao ler o arquivo de configuração de rotas' });
    }
    res.json(JSON.parse(data));
  });
});

export default router;
