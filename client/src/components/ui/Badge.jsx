import { PRIORITY_META, STATUS_META } from '../../utils/constants';

export const PriorityBadge = ({ priority }) => {
  const meta = PRIORITY_META[priority] || PRIORITY_META.medium;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${meta.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const meta = STATUS_META[status] || STATUS_META.todo;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotColor}`} />
      {meta.title}
    </span>
  );
};
