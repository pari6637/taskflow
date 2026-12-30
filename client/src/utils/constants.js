export const TASK_COLUMNS = [
  { key: 'todo', title: 'To Do', dotColor: 'bg-slate-400', accent: '#64748b' },
  { key: 'in_progress', title: 'In Progress', dotColor: 'bg-indigo-500', accent: '#4f46e5' },
  { key: 'review', title: 'In Review', dotColor: 'bg-amber-500', accent: '#d97706' },
  { key: 'done', title: 'Done', dotColor: 'bg-emerald-500', accent: '#059669' },
];

export const STATUS_META = Object.fromEntries(TASK_COLUMNS.map((c) => [c.key, c]));

export const PRIORITY_META = {
  low: {
    label: 'Low',
    badge: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    dot: 'bg-slate-400',
  },
  medium: {
    label: 'Medium',
    badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
    dot: 'bg-blue-500',
  },
  high: {
    label: 'High',
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  urgent: {
    label: 'Urgent',
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
    dot: 'bg-rose-500',
  },
};

export const BOARD_COLORS = [
  '#4f46e5',
  '#7c3aed',
  '#2563eb',
  '#0891b2',
  '#059669',
  '#d97706',
  '#e11d48',
  '#475569',
];

export const AVATAR_COLORS = [
  '#4f46e5',
  '#7c3aed',
  '#0891b2',
  '#059669',
  '#d97706',
  '#e11d48',
  '#2563eb',
  '#475569',
];

export const LABEL_PRESETS = [
  { name: 'Frontend', color: '#4f46e5' },
  { name: 'Backend', color: '#059669' },
  { name: 'Design', color: '#7c3aed' },
  { name: 'Bug', color: '#e11d48' },
  { name: 'Docs', color: '#2563eb' },
  { name: 'DevOps', color: '#d97706' },
];
