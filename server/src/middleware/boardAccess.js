import mongoose from 'mongoose';
import Board from '../models/Board.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getUserBoardRole = (board, userId) => {
  const idStr = String(userId);
  if (String(board.owner._id || board.owner) === idStr) return 'owner';
  const membership = board.members.find(
    (m) => String(m.user._id || m.user) === idStr
  );
  return membership ? membership.role : null;
};

export const loadBoardAccess = (allowedRoles = ['owner', 'editor', 'viewer']) =>
  asyncHandler(async (req, _res, next) => {
    const { boardId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(boardId)) {
      throw ApiError.badRequest('Invalid board identifier');
    }

    const board = await Board.findById(boardId);
    if (!board) {
      throw ApiError.notFound('Board not found');
    }

    const role = getUserBoardRole(board, req.user._id);
    if (!role) {
      throw ApiError.forbidden('You do not have access to this board');
    }
    if (!allowedRoles.includes(role)) {
      throw ApiError.forbidden('Insufficient permissions on this board');
    }

    req.board = board;
    req.boardRole = role;
    next();
  });
