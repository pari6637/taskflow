import Board from '../models/Board.js';
import Task, { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAnalyticsOverview = asyncHandler(async (req, res) => {
  const boards = await Board.find({
    $or: [{ owner: req.user._id }, { 'members.user': req.user._id }],
    isArchived: false,
  })
    .select('title color')
    .lean();

  const boardIds = boards.map((b) => b._id);

  const tasks = await Task.find({
    board: { $in: boardIds },
    isArchived: false,
  })
    .select('board status priority dueDate completedAt createdAt')
    .lean();

  const now = new Date();
  const byStatusMap = Object.fromEntries(TASK_STATUSES.map((s) => [s, 0]));
  const byPriorityMap = Object.fromEntries(TASK_PRIORITIES.map((p) => [p, 0]));
  const boardStatsMap = Object.fromEntries(
    boards.map((b) => [
      String(b._id),
      { id: b._id, title: b.title, color: b.color, total: 0, done: 0 },
    ])
  );

  let overdueCount = 0;

  for (const task of tasks) {
    byStatusMap[task.status] = (byStatusMap[task.status] || 0) + 1;
    byPriorityMap[task.priority] = (byPriorityMap[task.priority] || 0) + 1;

    const entry = boardStatsMap[String(task.board)];
    if (entry) {
      entry.total += 1;
      if (task.status === 'done') entry.done += 1;
    }

    if (task.dueDate && task.status !== 'done' && new Date(task.dueDate) < now) {
      overdueCount += 1;
    }
  }

  // Build 7-day trend of created vs completed tasks
  const trend = [];
  for (let i = 6; i >= 0; i -= 1) {
    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);
    dayStart.setDate(dayStart.getDate() - i);

    const dayEnd = new Date(dayStart);
    dayEnd.setHours(23, 59, 59, 999);

    const created = tasks.filter(
      (t) => new Date(t.createdAt) >= dayStart && new Date(t.createdAt) <= dayEnd
    ).length;

    const completed = tasks.filter(
      (t) =>
        t.completedAt &&
        new Date(t.completedAt) >= dayStart &&
        new Date(t.completedAt) <= dayEnd
    ).length;

    trend.push({
      date: dayStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      created,
      completed,
    });
  }

  const totalTasks = tasks.length;
  const completedTasks = byStatusMap.done;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  res.json({
    success: true,
    overview: {
      totalBoards: boards.length,
      totalTasks,
      inProgressTasks: byStatusMap.in_progress,
      reviewTasks: byStatusMap.review,
      completedTasks,
      overdueCount,
      completionRate,
      byStatus: [
        { key: 'todo', name: 'To Do', value: byStatusMap.todo, color: '#64748b' },
        { key: 'in_progress', name: 'In Progress', value: byStatusMap.in_progress, color: '#4f46e5' },
        { key: 'review', name: 'In Review', value: byStatusMap.review, color: '#d97706' },
        { key: 'done', name: 'Done', value: byStatusMap.done, color: '#059669' },
      ],
      byPriority: [
        { key: 'low', name: 'Low', value: byPriorityMap.low, color: '#64748b' },
        { key: 'medium', name: 'Medium', value: byPriorityMap.medium, color: '#2563eb' },
        { key: 'high', name: 'High', value: byPriorityMap.high, color: '#d97706' },
        { key: 'urgent', name: 'Urgent', value: byPriorityMap.urgent, color: '#e11d48' },
      ],
      boardBreakdown: Object.values(boardStatsMap),
      trend,
    },
  });
});
