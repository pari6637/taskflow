import Board from '../models/Board.js';
import Task from '../models/Task.js';
import Comment from '../models/Comment.js';
import Activity from '../models/Activity.js';
import User from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/activityLogger.js';

export const listBoards = asyncHandler(async (req, res) => {
  const includeArchived = req.query.archived === 'true';
  const filter = {
    $or: [{ owner: req.user._id }, { 'members.user': req.user._id }],
    ...(includeArchived ? {} : { isArchived: false }),
  };

  const boards = await Board.find(filter)
    .populate('owner', 'name email avatarColor')
    .populate('members.user', 'name email avatarColor')
    .sort({ updatedAt: -1 })
    .lean();

  const boardIds = boards.map((b) => b._id);
  const taskStats = await Task.aggregate([
    { $match: { board: { $in: boardIds }, isArchived: false } },
    {
      $group: {
        _id: { board: '$board', status: '$status' },
        count: { $sum: 1 },
      },
    },
  ]);

  const statsMap = {};
  for (const row of taskStats) {
    const key = String(row._id.board);
    if (!statsMap[key]) {
      statsMap[key] = { total: 0, todo: 0, in_progress: 0, review: 0, done: 0 };
    }
    statsMap[key][row._id.status] = row.count;
    statsMap[key].total += row.count;
  }

  const data = boards.map((board) => ({
    ...board,
    stats: statsMap[String(board._id)] || {
      total: 0,
      todo: 0,
      in_progress: 0,
      review: 0,
      done: 0,
    },
  }));

  res.json({ success: true, boards: data });
});

export const createBoard = asyncHandler(async (req, res) => {
  const { title, description, color } = req.body;

  const board = await Board.create({
    title,
    description,
    color,
    owner: req.user._id,
    members: [],
  });

  await logActivity({
    board: board._id,
    actor: req.user._id,
    action: 'board_created',
    details: `${req.user.name} created board "${title}"`,
  });

  await board.populate('owner', 'name email avatarColor');

  res.status(201).json({
    success: true,
    board: {
      ...board.toJSON(),
      stats: { total: 0, todo: 0, in_progress: 0, review: 0, done: 0 },
    },
  });
});

export const getBoard = asyncHandler(async (req, res) => {
  await req.board.populate([
    { path: 'owner', select: 'name email avatarColor' },
    { path: 'members.user', select: 'name email avatarColor' },
  ]);

  res.json({
    success: true,
    board: req.board,
    role: req.boardRole,
  });
});

export const updateBoard = asyncHandler(async (req, res) => {
  const { title, description, color, isArchived } = req.body;

  if (title !== undefined) req.board.title = title;
  if (description !== undefined) req.board.description = description;
  if (color !== undefined) req.board.color = color;
  if (isArchived !== undefined) req.board.isArchived = isArchived;

  await req.board.save();
  await req.board.populate([
    { path: 'owner', select: 'name email avatarColor' },
    { path: 'members.user', select: 'name email avatarColor' },
  ]);

  await logActivity({
    board: req.board._id,
    actor: req.user._id,
    action: 'board_updated',
    details: `${req.user.name} updated board settings`,
  });

  res.json({ success: true, board: req.board });
});

export const deleteBoard = asyncHandler(async (req, res) => {
  const boardId = req.board._id;
  const tasks = await Task.find({ board: boardId }).select('_id');
  const taskIds = tasks.map((t) => t._id);

  await Promise.all([
    Comment.deleteMany({ task: { $in: taskIds } }),
    Task.deleteMany({ board: boardId }),
    Activity.deleteMany({ board: boardId }),
    Board.deleteOne({ _id: boardId }),
  ]);

  res.json({ success: true, message: 'Board deleted successfully' });
});

export const addMember = asyncHandler(async (req, res) => {
  const { email, role } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    throw ApiError.notFound('No TaskFlow account found with that email');
  }

  if (String(req.board.owner) === String(user._id)) {
    throw ApiError.conflict('This user is already the board owner');
  }

  const existing = req.board.members.find((m) => String(m.user) === String(user._id));
  if (existing) {
    existing.role = role;
  } else {
    req.board.members.push({ user: user._id, role });
  }

  await req.board.save();
  await req.board.populate([
    { path: 'owner', select: 'name email avatarColor' },
    { path: 'members.user', select: 'name email avatarColor' },
  ]);

  await logActivity({
    board: req.board._id,
    actor: req.user._id,
    action: 'member_added',
    details: `${req.user.name} added ${user.name} as ${role}`,
  });

  res.status(201).json({ success: true, board: req.board });
});

export const removeMember = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (String(req.board.owner) === String(userId)) {
    throw ApiError.badRequest('Cannot remove the board owner');
  }

  const before = req.board.members.length;
  req.board.members = req.board.members.filter((m) => String(m.user) !== String(userId));
  if (req.board.members.length === before) {
    throw ApiError.notFound('Member not found on this board');
  }

  await req.board.save();
  await req.board.populate([
    { path: 'owner', select: 'name email avatarColor' },
    { path: 'members.user', select: 'name email avatarColor' },
  ]);

  await logActivity({
    board: req.board._id,
    actor: req.user._id,
    action: 'member_removed',
    details: `${req.user.name} removed a member from the board`,
  });

  res.json({ success: true, board: req.board });
});

export const getBoardActivity = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 40, 100);
  const activities = await Activity.find({ board: req.board._id })
    .populate('actor', 'name email avatarColor')
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  res.json({ success: true, activities });
});
