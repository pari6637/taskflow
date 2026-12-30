import mongoose from 'mongoose';
import Board from '../models/Board.js';
import Task from '../models/Task.js';
import Comment from '../models/Comment.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/activityLogger.js';
import { getUserBoardRole } from '../middleware/boardAccess.js';

const loadAuthorizedTask = async (taskId, userId, allowedRoles = ['owner', 'editor', 'viewer']) => {
  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    throw ApiError.badRequest('Invalid task identifier');
  }
  const task = await Task.findById(taskId);
  if (!task) {
    throw ApiError.notFound('Task not found');
  }
  const board = await Board.findById(task.board);
  if (!board) {
    throw ApiError.notFound('Parent board not found');
  }
  const role = getUserBoardRole(board, userId);
  if (!role || !allowedRoles.includes(role)) {
    throw ApiError.forbidden('You do not have permission to access this task');
  }
  return { task, board, role };
};

const attachCommentCounts = async (tasks) => {
  const taskIds = tasks.map((t) => t._id);
  const counts = await Comment.aggregate([
    { $match: { task: { $in: taskIds } } },
    { $group: { _id: '$task', count: { $sum: 1 } } },
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  return tasks.map((t) => ({
    ...t,
    commentCount: map[String(t._id)] || 0,
  }));
};

const STATUS_LABELS = {
  todo: 'To Do',
  in_progress: 'In Progress',
  review: 'In Review',
  done: 'Done',
};

export const listBoardTasks = asyncHandler(async (req, res) => {
  const { status, priority, assignee, search, label, sort = 'order' } = req.query;
  const filter = { board: req.board._id, isArchived: false };

  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (assignee === 'me') filter.assignee = req.user._id;
  else if (assignee === 'unassigned') filter.assignee = null;
  else if (assignee && mongoose.Types.ObjectId.isValid(assignee)) filter.assignee = assignee;
  if (label) filter['labels.name'] = label;
  if (search) {
    const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { description: { $regex: escaped, $options: 'i' } },
    ];
  }

  const sortMap = {
    order: { status: 1, order: 1, createdAt: 1 },
    newest: { createdAt: -1 },
    dueDate: { dueDate: 1, createdAt: -1 },
    priority: { priority: -1, order: 1 },
  };

  const tasks = await Task.find(filter)
    .populate('assignee', 'name email avatarColor')
    .populate('createdBy', 'name email avatarColor')
    .sort(sortMap[sort] || sortMap.order)
    .lean();

  const data = await attachCommentCounts(tasks);
  res.json({ success: true, tasks: data });
});

export const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, assignee, dueDate, labels, subtasks } = req.body;

  if (assignee && !mongoose.Types.ObjectId.isValid(assignee)) {
    throw ApiError.badRequest('Invalid assignee identifier');
  }

  const lastTask = await Task.findOne({ board: req.board._id, status })
    .sort({ order: -1 })
    .select('order')
    .lean();

  const nextOrder = lastTask ? lastTask.order + 1 : 0;

  const task = await Task.create({
    board: req.board._id,
    title,
    description,
    status,
    priority,
    order: nextOrder,
    assignee: assignee || null,
    createdBy: req.user._id,
    dueDate: dueDate ? new Date(dueDate) : null,
    labels,
    subtasks,
  });

  await task.populate([
    { path: 'assignee', select: 'name email avatarColor' },
    { path: 'createdBy', select: 'name email avatarColor' },
  ]);

  await logActivity({
    board: req.board._id,
    task: task._id,
    actor: req.user._id,
    action: 'task_created',
    details: `${req.user.name} created task "${task.title}"`,
  });

  res.status(201).json({
    success: true,
    task: { ...task.toJSON(), commentCount: 0 },
  });
});

export const getMyTasks = asyncHandler(async (req, res) => {
  const accessibleBoards = await Board.find({
    $or: [{ owner: req.user._id }, { 'members.user': req.user._id }],
    isArchived: false,
  }).select('_id');

  const boardIds = accessibleBoards.map((b) => b._id);

  const tasks = await Task.find({
    board: { $in: boardIds },
    isArchived: false,
    $or: [{ assignee: req.user._id }, { createdBy: req.user._id }],
  })
    .populate('board', 'title color')
    .populate('assignee', 'name email avatarColor')
    .sort({ dueDate: 1, updatedAt: -1 })
    .lean();

  const data = await attachCommentCounts(tasks);
  res.json({ success: true, tasks: data });
});

export const getTask = asyncHandler(async (req, res) => {
  const { task } = await loadAuthorizedTask(req.params.taskId, req.user._id);
  await task.populate([
    { path: 'assignee', select: 'name email avatarColor' },
    { path: 'createdBy', select: 'name email avatarColor' },
  ]);
  const commentCount = await Comment.countDocuments({ task: task._id });

  res.json({
    success: true,
    task: { ...task.toJSON(), commentCount },
  });
});

export const updateTask = asyncHandler(async (req, res) => {
  const { task } = await loadAuthorizedTask(req.params.taskId, req.user._id, ['owner', 'editor']);
  const previousStatus = task.status;

  const { title, description, status, priority, assignee, dueDate, labels, subtasks, isArchived } =
    req.body;

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;
  if (priority !== undefined) task.priority = priority;
  if (assignee !== undefined) {
    if (assignee && !mongoose.Types.ObjectId.isValid(assignee)) {
      throw ApiError.badRequest('Invalid assignee identifier');
    }
    task.assignee = assignee || null;
  }
  if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;
  if (labels !== undefined) task.labels = labels;
  if (subtasks !== undefined) task.subtasks = subtasks;
  if (isArchived !== undefined) task.isArchived = isArchived;

  await task.save();
  await task.populate([
    { path: 'assignee', select: 'name email avatarColor' },
    { path: 'createdBy', select: 'name email avatarColor' },
  ]);

  const commentCount = await Comment.countDocuments({ task: task._id });
  const statusChanged = status !== undefined && status !== previousStatus;

  await logActivity({
    board: task.board,
    task: task._id,
    actor: req.user._id,
    action: statusChanged ? 'task_moved' : 'task_updated',
    details: statusChanged
      ? `${req.user.name} moved "${task.title}" to ${STATUS_LABELS[status]}`
      : `${req.user.name} updated "${task.title}"`,
  });

  res.json({
    success: true,
    task: { ...task.toJSON(), commentCount },
  });
});

export const moveTask = asyncHandler(async (req, res) => {
  const { task } = await loadAuthorizedTask(req.params.taskId, req.user._id, ['owner', 'editor']);
  const { status: nextStatus, order: nextOrder } = req.body;
  const prevStatus = task.status;

  task.status = nextStatus;
  task.order = nextOrder;
  await task.save();

  // Re-index sibling tasks in the destination column cleanly
  const siblings = await Task.find({
    board: task.board,
    status: nextStatus,
    _id: { $ne: task._id },
    isArchived: false,
  }).sort({ order: 1, updatedAt: -1 });

  siblings.splice(Math.min(nextOrder, siblings.length), 0, task);

  const bulkOps = siblings.map((item, idx) => ({
    updateOne: {
      filter: { _id: item._id },
      update: { $set: { order: idx } },
    },
  }));

  if (bulkOps.length > 0) {
    await Task.bulkWrite(bulkOps);
  }

  if (prevStatus !== nextStatus) {
    await logActivity({
      board: task.board,
      task: task._id,
      actor: req.user._id,
      action: 'task_moved',
      details: `${req.user.name} moved "${task.title}" from ${STATUS_LABELS[prevStatus]} to ${STATUS_LABELS[nextStatus]}`,
    });
  }

  await task.populate([
    { path: 'assignee', select: 'name email avatarColor' },
    { path: 'createdBy', select: 'name email avatarColor' },
  ]);

  const commentCount = await Comment.countDocuments({ task: task._id });

  res.json({
    success: true,
    task: { ...task.toJSON(), commentCount },
  });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const { task } = await loadAuthorizedTask(req.params.taskId, req.user._id, ['owner', 'editor']);

  await Promise.all([
    Comment.deleteMany({ task: task._id }),
    Task.deleteOne({ _id: task._id }),
  ]);

  await logActivity({
    board: task.board,
    actor: req.user._id,
    action: 'task_deleted',
    details: `${req.user.name} deleted task "${task.title}"`,
  });

  res.json({ success: true, message: 'Task deleted successfully' });
});
