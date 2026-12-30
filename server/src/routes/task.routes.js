import { Router } from 'express';
import {
  deleteTask,
  getMyTasks,
  getTask,
  moveTask,
  updateTask,
} from '../controllers/task.controller.js';
import { createComment, listComments } from '../controllers/comment.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createCommentSchema,
  moveTaskSchema,
  updateTaskSchema,
} from '../validators/task.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/my-tasks', getMyTasks);
router.get('/:taskId', getTask);
router.patch('/:taskId', validate(updateTaskSchema), updateTask);
router.patch('/:taskId/move', validate(moveTaskSchema), moveTask);
router.delete('/:taskId', deleteTask);

router.get('/:taskId/comments', listComments);
router.post('/:taskId/comments', validate(createCommentSchema), createComment);

export default router;
