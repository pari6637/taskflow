import { Loader2 } from 'lucide-react';

export const PageLoader = ({ label = 'Loading workspace...' }) => {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
      <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
      <p className="text-xs font-medium">{label}</p>
    </div>
  );
};
