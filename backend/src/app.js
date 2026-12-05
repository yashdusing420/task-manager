import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createTaskController } from './controllers/taskController.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createTaskRoutes } from './routes/taskRoutes.js';
import { createTaskService } from './services/taskService.js';

const frontendDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/dist');

export function createApp(db) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (req, res) => res.json({ success: true, data: { status: 'ok' } }));
  app.use('/api/tasks', createTaskRoutes(createTaskController(createTaskService(db))));
  app.use('/api', notFoundHandler);

  // In production the built React app is served by this same server.
  if (existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.use((req, res, next) => {
      if (req.method !== 'GET') return next();
      res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
