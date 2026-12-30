import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckSquare, ExternalLink } from 'lucide-react';
import { taskApi } from '../api/services';
import { useToast } from '../context/ToastContext';
import {
  extractErrorMessage,
  formatShortDate,
  isTaskOverdue,
} from '../utils/formatters';
import { PriorityBadge, StatusBadge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { PageLoader } from '../components/ui/Spinner';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'done', label: 'Completed' },
];

export const MyTasksPage = () => {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');

  useEffect(() => {
    taskApi
      .myTasks()
      .then((data) => setTasks(data.tasks || []))
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load tasks')))
      .finally(() => setLoading(false));
  }, [toast]);

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (tab === 'active') return t.status !== 'done';
      if (tab === 'overdue') return isTaskOverdue(t.dueDate, t.status);
      if (tab === 'done') return t.status === 'done';
      return true;
    });
  }, [tasks, tab]);

  if (loading) return <PageLoader label="Loading your tasks..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Tasks assigned to or created by you across all active boards.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                tab === item.key
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks in this view"
          description="Try switching filter tabs or add tasks inside any project board."
        />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((task) => {
            const overdue = isTaskOverdue(task.dueDate, task.status);
            return (
              <Link
                key={task._id}
                to={`/boards/${task.board?._id}`}
                className="group flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card transition hover:border-brand-300 hover:shadow-elevated sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-700"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400"
                    >
                      <span
                        className="h-2 w-2 rounded-sm"
                        style={{ backgroundColor: task.board?.color || '#4f46e5' }}
                      />
                      {task.board?.title}
                    </span>
                    <StatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
                    {task.title}
                  </h3>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  {task.dueDate && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
                        overdue
                          ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      {formatShortDate(task.dueDate)}
                    </span>
                  )}
                  <ExternalLink className="h-4 w-4 text-slate-400 transition group-hover:text-brand-600" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
