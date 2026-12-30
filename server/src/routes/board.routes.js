import { Router } from 'express';
import {
  addMember,
  createBoard,
  deleteBoard,
  getBoard,
  getBoardActivity,
  listBoards,
  removeMember,
  updateBoard,
} from '../controllers/board.controller.js';
import { createTask, listBoardTasks } from '../controllers/task.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { loadBoardAccess } from '../middleware/boardAccess.js';
import { validate } from '../middleware/validate.js';
import {
  addMemberSchema,
  createBoardSchema,
  updateBoardSchema,
} from '../validators/board.validator.js';
import { createTaskSchema } from '../validators/task.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/', listBoards);
router.post('/', validate(createBoardSchema), createBoard);

router.get('/:boardId', loadBoardAccess(), getBoard);
router.patch('/:boardId', loadBoardAccess(['owner', 'editor']), validate(updateBoardSchema), updateBoard);
router.delete('/:boardId', loadBoardAccess(['owner']), deleteBoard);

router.post('/:boardId/members', loadBoardAccess(['owner']), validate(addMemberSchema), addMember);
router.delete('/:boardId/members/:userId', loadBoardAccess(['owner']), removeMember);

router.get('/:boardId/activity', loadBoardAccess(), getBoardActivity);

router.get('/:boardId/tasks', loadBoardAccess(), listBoardTasks);
router.post('/:boardId/tasks', loadBoardAccess(['owner', 'editor']), validate(createTaskSchema), createTask);

export default router;
