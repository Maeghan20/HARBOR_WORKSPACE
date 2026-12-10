import { getInitials } from '../../utils/formatters';

const STATUS_DOT_CLASSES = {
  online: 'bg-emerald-500',
  away: 'bg-amber-400',
  focus: 'bg-[#6879A8]',
  offline: 'bg-slate-400',
};

const SIZE_CLASSES = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-7 h-7 text-[11px]',
  md: 'w-9 h-9 text-xs',
  lg: 'w-11 h-11 text-sm',
};

export default function UserAvatar({ user, size = 'md', showStatus = true, className = '' }) {
  const color = user?.avatarColor || '#6879A8';
  const statusClass = STATUS_DOT_CLASSES[user?.status] || STATUS_DOT_CLASSES.offline;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      <div
        className={`${sizeClass} rounded-md flex items-center justify-center font-semibold text-white select-none`}
        style={{ backgroundColor: color }}
        title={user?.name || 'User'}
      >
        {getInitials(user?.name)}
      </div>
      {showStatus && user?.status && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white ${statusClass}`}
          title={`Status: ${user.status}`}
        />
      )}
    </div>
  );
}
