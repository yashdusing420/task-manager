import { Router } from 'express';
import {
  validateId,
  validateListQuery,
  validateNewTask,
  validateTaskUpdate,
} from '../validators/taskValidator.js';

export function createTaskRoutes(controller) {
  const router = Router();

  router.get('/', validateListQuery, controller.list);
  router.post('/', validateNewTask, controller.create);
  router.get('/:id', validateId, controller.get);
  router.put('/:id', validateId, validateTaskUpdate, controller.update);
  router.delete('/:id', validateId, controller.remove);

  return router;
}
