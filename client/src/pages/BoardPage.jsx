import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Edit3,
  History,
  Kanban,
  List,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { boardApi, taskApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { TASK_COLUMNS } from '../utils/constants';
import {
  extractErrorMessage,
  formatShortDate,
  isTaskOverdue,
} from '../utils/formatters';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { PriorityBadge } from '../components/ui/Badge';
import { PageLoader } from '../components/ui/Spinner';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { BoardModal } from '../components/boards/BoardModal';
import { MembersModal } from '../components/boards/MembersModal';
import { ActivityDrawer } from '../components/boards/ActivityDrawer';
import { TaskCard } from '../components/tasks/TaskCard';
import { CreateTaskModal } from '../components/tasks/CreateTaskModal';
import { TaskDetailModal } from '../components/tasks/TaskDetailModal';

export const BoardPage = () => {
  const { boardId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [board, setBoard] = useState(null);
  const [role, setRole] = useState('viewer');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [viewMode, setViewMode] = useState('kanban');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [onlyMine, setOnlyMine] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [createStatus, setCreateStatus] = useState('todo');
  const [creatingTask, setCreatingTask] = useState(false);

  const [activeTask, setActiveTask] = useState(null);
  const [editBoardOpen, setEditBoardOpen] = useState(false);
  const [savingBoard, setSavingBoard] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingBoard, setDeletingBoard] = useState(false);

  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const canEdit = role === 'owner' || role === 'editor';
  const isOwner = role === 'owner';

  const loadBoard = useCallback(async () => {
    setLoading(true);
    try {
      const [boardRes, tasksRes] = await Promise.all([
        boardApi.get(boardId),
        taskApi.listByBoard(boardId),
      ]);
      setBoard(boardRes.board);
      setRole(boardRes.role || 'viewer');
      setTasks(tasksRes.tasks || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Board could not be loaded'));
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [boardId, navigate, toast]);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  const membersList = useMemo(() => {
    if (!board) return [];
    const list = [];
    if (board.owner) list.push(board.owner);
    for (const m of board.members || []) {
      if (m.user && !list.some((u) => u._id === m.user._id)) {
        list.push(m.user);
      }
    }
    return list;
  }, [board]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (priorityFilter && task.priority !== priorityFilter) return false;
      if (q) {
        const hay = `${task.title} ${task.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (onlyMine && String(task.assignee?._id) !== String(user?._id)) {
        return false;
      }
      return true;
    });
  }, [tasks, search, priorityFilter, onlyMine, user?._id]);

  const tasksByColumn = useMemo(() => {
    const map = { todo: [], in_progress: [], review: [], done: [] };
    for (const task of filteredTasks) {
      if (map[task.status]) map[task.status].push(task);
    }
    for (const key of Object.keys(map)) {
      map[key].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    }
    return map;
  }, [filteredTasks]);

  const handleOpenCreate = (status = 'todo') => {
    setCreateStatus(status);
    setCreateOpen(true);
  };

  const handleCreateTask = async (payload) => {
    setCreatingTask(true);
    try {
      const data = await taskApi.create(boardId, payload);
      setTasks((prev) => [...prev, data.task]);
      setCreateOpen(false);
      window.dispatchEvent(new Event('taskflow:boards-changed'));
      toast.success('Task added');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create task'));
    } finally {
      setCreatingTask(false);
    }
  };

  const handleTaskUpdated = (updatedTask) => {
    setTasks((prev) => prev.map((t) => (t._id === updatedTask._id ? updatedTask : t)));
    if (activeTask?._id === updatedTask._id) setActiveTask(updatedTask);
    window.dispatchEvent(new Event('taskflow:boards-changed'));
  };

  const handleTaskDeleted = (taskId) => {
    setTasks((prev) => prev.filter((t) => t._id !== taskId));
    window.dispatchEvent(new Event('taskflow:boards-changed'));
  };

  const handleDragStart = (e, task) => {
    if (!canEdit) return;
    setDraggedTaskId(task._id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task._id);
  };

  const handleDropOnColumn = async (e, targetStatus) => {
    e.preventDefault();
    setDragOverCol(null);
    if (!canEdit) return;

    const id = draggedTaskId || e.dataTransfer.getData('text/plain');
    setDraggedTaskId(null);
    if (!id) return;

    const dragged = tasks.find((t) => t._id === id);
    if (!dragged || dragged.status === targetStatus) return;

    const prevTasks = [...tasks];
    const nextOrder = tasksByColumn[targetStatus].length;

    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t._id === id ? { ...t, status: targetStatus, order: nextOrder } : t))
    );

    try {
      const data = await taskApi.move(id, { status: targetStatus, order: nextOrder });
      setTasks((prev) => prev.map((t) => (t._id === id ? data.task : t)));
    } catch (err) {
      setTasks(prevTasks);
      toast.error(extractErrorMessage(err, 'Could not move task'));
    }
  };

  const handleInlineStatusChange = async (task, nextStatus) => {
    const prevTasks = [...tasks];
    setTasks((prev) => prev.map((t) => (t._id === task._id ? { ...t, status: nextStatus } : t)));
    try {
      const data = await taskApi.update(task._id, { status: nextStatus });
      handleTaskUpdated(data.task);
    } catch (err) {
      setTasks(prevTasks);
      toast.error(extractErrorMessage(err, 'Failed to update status'));
    }
  };

  const handleUpdateBoard = async (payload) => {
    setSavingBoard(true);
    try {
      const data = await boardApi.update(boardId, payload);
      setBoard(data.board);
      setEditBoardOpen(false);
      window.dispatchEvent(new Event('taskflow:boards-changed'));
      toast.success('Board updated');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update board'));
    } finally {
      setSavingBoard(false);
    }
  };

  const handleDeleteBoard = async () => {
    setDeletingBoard(true);
    try {
      await boardApi.remove(boardId);
      window.dispatchEvent(new Event('taskflow:boards-changed'));
      toast.success('Board deleted');
      navigate('/dashboard');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete board'));
    } finally {
      setDeletingBoard(false);
    }
  };

  if (loading) return <PageLoader label="Loading board..." />;
  if (!board) return null;

  const hasActiveFilters = Boolean(search || priorityFilter || onlyMine);

  return (
    <div className="space-y-5">
      {/* Board Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span
                className="h-3.5 w-3.5 rounded"
                style={{ backgroundColor: board.color || '#4f46e5' }}
              />
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                {board.title}
              </h1>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {role}
              </span>
            </div>
            {board.description && (
              <p className="text-xs text-slate-500 dark:text-slate-400">{board.description}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMembersOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <div className="flex -space-x-1.5">
                {membersList.slice(0, 3).map((m) => (
                  <Avatar key={m._id} user={m} size="xs" />
                ))}
              </div>
              <Users className="h-3.5 w-3.5" />
              <span>{membersList.length}</span>
            </button>

            <Button variant="secondary" size="sm" onClick={() => setActivityOpen(true)}>
              <History className="h-3.5 w-3.5" /> Activity
            </Button>

            {canEdit && (
              <Button variant="secondary" size="sm" onClick={() => setEditBoardOpen(true)}>
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </Button>
            )}

            {isOwner && (
              <Button
                variant="ghost"
                size="sm"
                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/50"
                onClick={() => setDeleteConfirmOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}

            {canEdit && (
              <Button size="sm" onClick={() => handleOpenCreate('todo')}>
                <Plus className="h-3.5 w-3.5" /> Add task
              </Button>
            )}
          </div>
        </div>

        {/* Toolbar: search, filters, view toggle */}
        <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="">All priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <button
              type="button"
              onClick={() => setOnlyMine((prev) => !prev)}
              className={`inline-flex h-8 items-center rounded-lg border px-2.5 text-xs font-medium transition ${
                onlyMine
                  ? 'border-brand-500 bg-brand-50 text-brand-700 dark:border-brand-600 dark:bg-brand-950/60 dark:text-brand-300'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
              }`}
            >
              Assigned to me
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setPriorityFilter('');
                  setOnlyMine(false);
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800"
              >
                <X className="h-3.5 w-3.5" /> Clear
              </button>
            )}
          </div>

          <div className="inline-flex self-start rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                viewMode === 'kanban'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" /> Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
          </div>
        </div>
      </div>

      {/* Kanban Board View */}
      {viewMode === 'kanban' ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {TASK_COLUMNS.map((col) => {
            const colTasks = tasksByColumn[col.key] || [];
            const isOver = dragOverCol === col.key;

            return (
              <div
                key={col.key}
                onDragOver={(e) => {
                  if (!canEdit) return;
                  e.preventDefault();
                  if (dragOverCol !== col.key) setDragOverCol(col.key);
                }}
                onDragLeave={() => {
                  if (dragOverCol === col.key) setDragOverCol(null);
                }}
                onDrop={(e) => handleDropOnColumn(e, col.key)}
                className={`flex min-h-[380px] flex-col rounded-2xl border p-3 transition ${
                  isOver
                    ? 'border-brand-400 bg-brand-50/50 dark:border-brand-600 dark:bg-brand-950/30'
                    : 'border-slate-200 bg-slate-100/70 dark:border-slate-800 dark:bg-slate-900/50'
                }`}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${col.dotColor}`} />
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                      {col.title}
                    </h3>
                    <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 shadow-sm dark:bg-slate-800 dark:text-slate-300">
                      {colTasks.length}
                    </span>
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => handleOpenCreate(col.key)}
                      className="rounded-md p-1 text-slate-400 transition hover:bg-white hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      title={`Add task to ${col.title}`}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-2.5">
                  {colTasks.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300/80 p-4 text-center text-[11px] text-slate-400 dark:border-slate-700">
                      {canEdit ? 'Drop a task here or click +' : 'No tasks in this column'}
                    </div>
                  ) : (
                    colTasks.map((task) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        draggable={canEdit}
                        onDragStart={handleDragStart}
                        onClick={(t) => setActiveTask(t)}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table / List View */
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Task</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Priority</th>
                  <th className="px-4 py-3 font-semibold">Assignee</th>
                  <th className="px-4 py-3 font-semibold">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                      No matching tasks found.
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => {
                    const overdue = isTaskOverdue(task.dueDate, task.status);
                    return (
                      <tr
                        key={task._id}
                        onClick={() => setActiveTask(task)}
                        className="cursor-pointer transition hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                          {task.title}
                        </td>
                        <td
                          className="px-4 py-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <select
                            value={task.status}
                            disabled={!canEdit}
                            onChange={(e) => handleInlineStatusChange(task, e.target.value)}
                            className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium dark:border-slate-700 dark:bg-slate-950"
                          >
                            {TASK_COLUMNS.map((c) => (
                              <option key={c.key} value={c.key}>
                                {c.title}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <PriorityBadge priority={task.priority} />
                        </td>
                        <td className="px-4 py-3">
                          {task.assignee ? (
                            <div className="flex items-center gap-2">
                              <Avatar user={task.assignee} size="xs" />
                              <span className="text-slate-700 dark:text-slate-300">
                                {task.assignee.name}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400">Unassigned</span>
                          )}
                        </td>
                        <td
                          className={`px-4 py-3 ${
                            overdue
                              ? 'font-semibold text-rose-600 dark:text-rose-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {task.dueDate ? formatShortDate(task.dueDate) : '—'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals & Drawers */}
      <CreateTaskModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateTask}
        defaultStatus={createStatus}
        members={membersList}
        loading={creatingTask}
      />

      <TaskDetailModal
        open={Boolean(activeTask)}
        task={activeTask}
        members={membersList}
        canEdit={canEdit}
        onClose={() => setActiveTask(null)}
        onTaskUpdated={handleTaskUpdated}
        onTaskDeleted={handleTaskDeleted}
      />

      <BoardModal
        open={editBoardOpen}
        onClose={() => setEditBoardOpen(false)}
        onSubmit={handleUpdateBoard}
        initialBoard={board}
        loading={savingBoard}
      />

      <MembersModal
        open={membersOpen}
        onClose={() => setMembersOpen(false)}
        board={board}
        isOwner={isOwner}
        onBoardUpdated={(updated) => setBoard(updated)}
      />

      <ActivityDrawer
        open={activityOpen}
        onClose={() => setActivityOpen(false)}
        boardId={boardId}
      />

      <ConfirmDialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteBoard}
        title="Delete this board?"
        description="This will permanently delete the board along with all tasks, comments, and activity history."
        confirmLabel="Delete board"
        loading={deletingBoard}
      />
    </div>
  );
};
