import mongoose from 'mongoose';
import Board from '../models/Board.js';
import Task from '../models/Task.js';
import Comment from '../models/Comment.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/activityLogger.js';
import { getUserBoardRole } from '../middleware/boardAccess.js';

export const listComments = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    throw ApiError.badRequest('Invalid task identifier');
  }

  const task = await Task.findById(taskId);
  if (!task) throw ApiError.notFound('Task not found');

  const board = await Board.findById(task.board);
  if (!board || !getUserBoardRole(board, req.user._id)) {
    throw ApiError.forbidden('You do not have access to this task');
  }

  const comments = await Comment.find({ task: task._id })
    .populate('author', 'name email avatarColor')
    .sort({ createdAt: 1 })
    .lean();

  res.json({ success: true, comments });
});

export const createComment = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    throw ApiError.badRequest('Invalid task identifier');
  }

  const task = await Task.findById(taskId);
  if (!task) throw ApiError.notFound('Task not found');

  const board = await Board.findById(task.board);
  const role = board ? getUserBoardRole(board, req.user._id) : null;
  if (!role || !['owner', 'editor'].includes(role)) {
    throw ApiError.forbidden('You do not have permission to comment on this task');
  }

  const comment = await Comment.create({
    task: task._id,
    author: req.user._id,
    content: req.body.content,
  });

  await comment.populate('author', 'name email avatarColor');

  await logActivity({
    board: task.board,
    task: task._id,
    actor: req.user._id,
    action: 'comment_added',
    details: `${req.user.name} commented on "${task.title}"`,
  });

  res.status(201).json({ success: true, comment });
});

export const deleteComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    throw ApiError.badRequest('Invalid comment identifier');
  }

  const comment = await Comment.findById(commentId);
  if (!comment) throw ApiError.notFound('Comment not found');

  const task = await Task.findById(comment.task);
  const board = task ? await Board.findById(task.board) : null;
  const role = board ? getUserBoardRole(board, req.user._id) : null;

  const isAuthor = String(comment.author) === String(req.user._id);
  const isBoardOwner = role === 'owner';

  if (!isAuthor && !isBoardOwner) {
    throw ApiError.forbidden('You can only delete your own comments');
  }

  await Comment.deleteOne({ _id: comment._id });
  res.json({ success: true, message: 'Comment deleted successfully' });
});
