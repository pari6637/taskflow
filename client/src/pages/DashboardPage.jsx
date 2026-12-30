import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  Layers,
  Plus,
} from 'lucide-react';
import { analyticsApi, boardApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../utils/formatters';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { EmptyState } from '../components/ui/EmptyState';
import { PageLoader } from '../components/ui/Spinner';
import { BoardModal } from '../components/boards/BoardModal';

export const DashboardPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [boards, setBoards] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [boardsRes, analyticsRes] = await Promise.all([
        boardApi.list(),
        analyticsApi.overview(),
      ]);
      setBoards(boardsRes.boards || []);
      setOverview(analyticsRes.overview || null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load dashboard'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (searchParams.get('newBoard') === '1') {
      setModalOpen(true);
      searchParams.delete('newBoard');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleCreateBoard = async (payload) => {
    setCreating(true);
    try {
      const data = await boardApi.create(payload);
      setBoards((prev) => [data.board, ...prev]);
      setModalOpen(false);
      window.dispatchEvent(new Event('taskflow:boards-changed'));
      toast.success(`Board "${data.board.title}" created`);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create board'));
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <PageLoader label="Loading dashboard..." />;

  const kpis = [
    {
      label: 'Total Tasks',
      value: overview?.totalTasks ?? 0,
      icon: Layers,
      tone: 'bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400',
    },
    {
      label: 'In Progress',
      value: overview?.inProgressTasks ?? 0,
      icon: Clock,
      tone: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
    },
    {
      label: 'Completed',
      value: overview?.completedTasks ?? 0,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
    },
    {
      label: 'Overdue',
      value: overview?.overdueCount ?? 0,
      icon: AlertTriangle,
      tone: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track your boards, active sprints, and team velocity at a glance.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" /> New board
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${kpi.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {kpi.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Boards Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Your boards ({boards.length})
          </h2>
          <Link
            to="/analytics"
            className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
          >
            View analytics <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {boards.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="Create your first project board"
            description="Organize tasks into Kanban columns, collaborate with teammates, and track completion progress."
            action={
              <Button onClick={() => setModalOpen(true)}>
                <Plus className="h-4 w-4" /> Create board
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {boards.map((board) => {
              const total = board.stats?.total || 0;
              const done = board.stats?.done || 0;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              const allUsers = [
                board.owner,
                ...(board.members || []).map((m) => m.user),
              ].filter(Boolean);

              return (
                <Link
                  key={board._id}
                  to={`/boards/${board._id}`}
                  className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-elevated dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-700"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded"
                        style={{ backgroundColor: board.color || '#4f46e5' }}
                      />
                      <h3 className="text-sm font-semibold text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
                        {board.title}
                      </h3>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {total} task{total === 1 ? '' : 's'}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {board.description || 'No description provided for this board.'}
                  </p>

                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Completion</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {pct}% ({done}/{total})
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: board.color || '#4f46e5',
                        }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div className="flex -space-x-2">
                      {allUsers.slice(0, 4).map((member) => (
                        <Avatar key={member._id} user={member} size="xs" />
                      ))}
                      {allUsers.length > 4 && (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-700 ring-2 ring-white dark:bg-slate-700 dark:text-slate-200 dark:ring-slate-900">
                          +{allUsers.length - 4}
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 opacity-0 transition group-hover:opacity-100 dark:text-brand-400">
                      Open <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <BoardModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateBoard}
        loading={creating}
      />
    </div>
  );
};
