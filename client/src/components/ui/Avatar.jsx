import { getInitials } from '../../utils/formatters';

const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-7 w-7 text-xs',
  md: 'h-8 w-8 text-xs',
  lg: 'h-10 w-10 text-sm',
  xl: 'h-14 w-14 text-lg',
};

export const Avatar = ({ user, size = 'md', className = '' }) => {
  if (!user) return null;
  return (
    <span
      title={user.name || user.email}
      style={{ backgroundColor: user.avatarColor || '#4f46e5' }}
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold text-white ring-2 ring-white dark:ring-slate-900 ${SIZES[size]} ${className}`}
    >
      {getInitials(user.name)}
    </span>
  );
};
