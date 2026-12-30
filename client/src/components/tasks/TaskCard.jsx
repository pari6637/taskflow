import { Calendar, CheckSquare, MessageSquare } from 'lucide-react';
import { PriorityBadge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { formatShortDate, isTaskOverdue } from '../../utils/formatters';

export const TaskCard = ({ task, onClick, draggable = true, onDragStart }) => {
  const overdue = isTaskOverdue(task.dueDate, task.status);
  const totalSubtasks = task.subtasks?.length || 0;
  const completedSubtasks = task.subtasks?.filter((s) => s.completed).length || 0;
  const progress = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  return (
    <div
      draggable={draggable}
      onDragStart={(e) => onDragStart?.(e, task)}
      onClick={() => onClick(task)}
      className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-3.5 shadow-card transition hover:border-brand-300 hover:shadow-elevated active:cursor-grabbing dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-700"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <PriorityBadge priority={task.priority} />
        {task.dueDate && (
          <span
            className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
              overdue
                ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Calendar className="h-3 w-3" />
            {formatShortDate(task.dueDate)}
          </span>
        )}
      </div>

      <h4 className="text-sm font-medium leading-snug text-slate-900 group-hover:text-brand-700 dark:text-slate-100 dark:group-hover:text-brand-300">
        {task.title}
      </h4>

      {task.labels?.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {task.labels.slice(0, 3).map((label) => (
            <span
              key={label.name}
              style={{
                backgroundColor: `${label.color}18`,
                color: label.color,
              }}
              className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
            >
              {label.name}
            </span>
          ))}
        </div>
      )}

      {totalSubtasks > 0 && (
        <div className="mt-3 space-y-1">
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <CheckSquare className="h-3 w-3" />
              {completedSubtasks}/{totalSubtasks}
            </span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-brand-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800">
        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1">
            <MessageSquare className="h-3.5 w-3.5" />
            {task.commentCount || 0}
          </span>
        </div>
        {task.assignee ? (
          <Avatar user={task.assignee} size="xs" />
        ) : (
          <span className="text-[10px] text-slate-400">Unassigned</span>
        )}
      </div>
    </div>
  );
};
