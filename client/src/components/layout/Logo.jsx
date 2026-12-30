import { Kanban } from 'lucide-react';

export const Logo = ({ compact = false }) => {
  return (
    <span className="inline-flex items-center gap-2 select-none">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
        <Kanban className="h-4.5 w-4.5" strokeWidth={2.25} />
      </span>
      {!compact && (
        <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
          Task<span className="text-brand-600 dark:text-brand-400">Flow</span>
        </span>
      )}
    </span>
  );
};
