import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Kanban,
  Layers,
  MessageSquare,
  Moon,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react';
import { Logo } from '../components/layout/Logo';
import { Button } from '../components/ui/Button';
import { useTheme } from '../context/ThemeContext';

const FEATURES = [
  {
    icon: Kanban,
    title: 'Interactive Kanban Boards',
    description:
      'Organize tasks across To Do, In Progress, In Review, and Done with drag-and-drop and instant status persistence.',
  },
  {
    icon: Users,
    title: 'Team Collaboration',
    description:
      'Invite members by email with owner, editor, and viewer permissions. Assign owners and track every update.',
  },
  {
    icon: MessageSquare,
    title: 'Subtasks & Comments',
    description:
      'Break complex work into checklists, attach priority & color labels, and discuss progress right inside each task drawer.',
  },
  {
    icon: BarChart3,
    title: 'Workspace Analytics',
    description:
      'Spot bottlenecks early with live Recharts visualizations for status distribution, priorities, and 7-day completion trends.',
  },
  {
    icon: ShieldCheck,
    title: 'JWT Security & Validation',
    description:
      'Protected Express REST endpoints backed by bcrypt password hashing, Zod request validation, Helmet, and rate limiting.',
  },
  {
    icon: Layers,
    title: 'MongoDB Atlas Ready',
    description:
      'Indexed Mongoose schemas for users, boards, tasks, comments, and activity logs built for cloud deployment.',
  },
];

const MOCK_COLUMNS = [
  {
    title: 'To Do',
    dot: 'bg-slate-400',
    cards: [
      { title: 'Add keyboard shortcut guide', tag: 'Docs', tagColor: '#2563eb', prio: 'Low' },
      { title: 'QA mobile drawer layout', tag: 'UI', tagColor: '#7c3aed', prio: 'Medium' },
    ],
  },
  {
    title: 'In Progress',
    dot: 'bg-indigo-500',
    cards: [
      { title: 'Build Kanban drag-and-drop', tag: 'Frontend', tagColor: '#4f46e5', prio: 'High' },
    ],
  },
  {
    title: 'Done',
    dot: 'bg-emerald-500',
    cards: [
      { title: 'Connect MongoDB Atlas cluster', tag: 'Backend', tagColor: '#059669', prio: 'Urgent' },
      { title: 'Implement JWT auth guard', tag: 'Security', tagColor: '#e11d48', prio: 'High' },
    ],
  },
];

export const LandingPage = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur dark:border-slate-800/80 dark:bg-slate-950/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link to="/login">
              <Button variant="ghost">Sign in</Button>
            </Link>
            <Link to="/register">
              <Button>
                Get started <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:border-brand-800 dark:bg-brand-950/60 dark:text-brand-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Full-Stack MERN Project Management
            </span>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              Plan sprints, track tasks, ship{' '}
              <span className="text-brand-600 dark:text-brand-400">faster together.</span>
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-slate-600 dark:text-slate-300">
              TaskFlow brings Kanban boards, role-based collaboration, subtask checklists, comment
              threads, and real-time analytics into one fast workspace powered by MongoDB, Express,
              React, and Node.js.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to="/register">
                <Button size="lg">
                  Create free workspace <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" size="lg">
                  Sign in to demo
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>MongoDB Atlas</span>
              <span>•</span>
              <span>Express.js REST API</span>
              <span>•</span>
              <span>React 18 + Vite</span>
              <span>•</span>
              <span>Node.js + JWT</span>
            </div>
          </div>

          {/* Product preview card */}
          <div className="rounded-2xl border border-slate-200 bg-slate-100/80 p-4 shadow-elevated dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Product Launch v2
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {MOCK_COLUMNS.map((col) => (
                <div
                  key={col.title}
                  className="rounded-xl border border-slate-200/80 bg-white/80 p-2.5 dark:border-slate-800 dark:bg-slate-950/70"
                >
                  <div className="mb-2.5 flex items-center gap-1.5 px-0.5">
                    <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                    <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                      {col.title}
                    </span>
                    <span className="ml-auto text-[10px] text-slate-400">{col.cards.length}</span>
                  </div>
                  <div className="space-y-2">
                    {col.cards.map((card) => (
                      <div
                        key={card.title}
                        className="rounded-lg border border-slate-200 bg-white p-2.5 shadow-card dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="mb-1.5 flex items-center justify-between">
                          <span
                            className="rounded px-1.5 py-0.5 text-[9px] font-semibold text-white"
                            style={{ backgroundColor: card.tagColor }}
                          >
                            {card.tag}
                          </span>
                          <span className="text-[10px] text-slate-400">{card.prio}</span>
                        </div>
                        <p className="text-[11px] font-medium leading-snug text-slate-800 dark:text-slate-200">
                          {card.title}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Everything needed for modern project delivery
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Engineered cleanly from database schema to responsive UI components.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-elevated dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-3.5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {feat.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 dark:text-slate-400">
          <span>TaskFlow — Final MERN Stack Project</span>
          <span>MongoDB • Express.js • React.js • Node.js</span>
        </div>
      </footer>
    </div>
  );
};
