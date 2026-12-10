import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Trash2, ArrowUpRight, RotateCcw, Hash } from 'lucide-react';
import PrioritySelector from './PrioritySelector';
import ExternalUserBadge from '../security/ExternalUserBadge';
import UserAvatar from '../shared/UserAvatar';
import { formatDateShort, formatRelativeDate } from '../../utils/formatters';

const CATEGORIES = ['Action Required', 'Mention', 'Decision', 'Follow-up', 'Reading'];

const PRIORITY_STRIPE = {
  High: 'border-l-4 border-l-rose-500',
  Medium: 'border-l-4 border-l-amber-400',
  Low: 'border-l-4 border-l-sky-400',
};

const CATEGORY_TINT = {
  'Action Required': 'bg-rose-50 text-rose-700 border-rose-200',
  Mention: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Decision: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Follow-up': 'bg-amber-50 text-amber-800 border-amber-200',
  Reading: 'bg-sky-50 text-sky-700 border-sky-200',
};

export default function FocusItemCard({
  item,
  onPriorityChange,
  onCategoryChange,
  onSnoozeClick,
  onToggleComplete,
  onRemove,
}) {
  const msg = item.messageId;
  const channel = msg?.channelId;
  const sender = msg?.senderId;

  const conversationPath = channel
    ? channel.type === 'dm' || channel.type === 'group_dm'
      ? `/workspace/${channel.workspaceId}/dm/${channel._id}?messageId=${msg._id}`
      : `/workspace/${channel.workspaceId}/channel/${channel._id}?messageId=${msg._id}`
    : '#';

  const isCompleted = item.status === 'completed';
  const isSnoozed = item.status === 'snoozed';

  return (
    <div
      className={`px-4 py-3.5 bg-white border border-[#E2E6EF] rounded-xl flex flex-col sm:flex-row sm:items-start justify-between gap-3 transition-all shadow-sm ${
        isCompleted
          ? 'opacity-75 bg-[#F8FAFC] border-l-4 border-l-emerald-400'
          : `${PRIORITY_STRIPE[item.priority] || PRIORITY_STRIPE.Medium} hover:border-[#C7D2FE]`
      }`}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onToggleComplete(item)}
          title={isCompleted ? 'Reopen item' : 'Mark completed'}
          className={`mt-0.5 p-0.5 rounded-full transition-colors shrink-0 ${
            isCompleted
              ? 'text-emerald-600 hover:text-[#64748B]'
              : 'text-[#CBD5E1] hover:text-emerald-600'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center flex-wrap gap-2">
            <UserAvatar user={sender} size="xs" showStatus={false} />
            <span className="text-xs font-semibold text-[#1E2430]">
              {sender?.name || 'Member'}
            </span>
            {sender?.isExternal && <ExternalUserBadge compact />}
            {channel && (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-[#EEF2FF] text-[#4338CA] text-[11px] font-medium">
                <Hash className="w-3 h-3" />
                {channel.name}
              </span>
            )}
            <span className="text-[11px] text-[#64748B]">
              {formatRelativeDate(msg?.createdAt)}
            </span>
          </div>

          <p
            className={`mt-1.5 text-sm leading-relaxed ${
              isCompleted ? 'line-through text-[#64748B]' : 'text-[#1E2430]'
            }`}
          >
            {msg?.content}
          </p>

          {item.notes && (
            <p className="mt-1.5 text-xs text-[#4338CA] bg-[#EEF2FF]/70 px-2.5 py-1 rounded-md border border-[#C7D2FE]/60 inline-block">
              Note: {item.notes}
            </p>
          )}

          {isSnoozed && item.snoozedUntil && (
            <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
              <Clock className="w-3 h-3" />
              Snoozed until {formatDateShort(item.snoozedUntil)}{' '}
              {new Date(item.snoozedUntil).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap sm:flex-col items-center sm:items-end gap-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <PrioritySelector
            value={item.priority}
            onChange={(priority) => onPriorityChange(item._id, priority)}
          />
          <select
            value={item.category}
            onChange={(e) => onCategoryChange(item._id, e.target.value)}
            aria-label="Category"
            className={`text-[11px] font-medium px-2 py-1 rounded border cursor-pointer ${
              CATEGORY_TINT[item.category] || 'bg-[#F8FAFC] text-[#1E2430] border-[#E2E6EF]'
            }`}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="bg-white text-[#1E2430]">
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1">
          <Link
            to={conversationPath}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium text-[#5B6EE1] hover:bg-[#EEF2FF]"
          >
            <span>Open</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>

          {isSnoozed ? (
            <button
              type="button"
              onClick={() => onToggleComplete({ ...item, status: 'completed' })}
              title="Wake up now"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] text-[#64748B] hover:text-[#1E2430] hover:bg-[#F4F6FA]"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Unsnooze</span>
            </button>
          ) : (
            !isCompleted && (
              <button
                type="button"
                onClick={() => onSnoozeClick(item)}
                title="Snooze item"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] text-[#64748B] hover:text-amber-700 hover:bg-amber-50"
              >
                <Clock className="w-3 h-3" />
                <span>Snooze</span>
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => onRemove(item._id)}
            title="Remove from Focus Centre (original message stays in channel)"
            className="p-1.5 rounded-md text-[#64748B] hover:text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
