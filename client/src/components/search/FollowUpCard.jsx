import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Pencil, Trash2, ArrowUpRight, AlertCircle } from 'lucide-react';
import UserAvatar from '../shared/UserAvatar';
import { formatDateShort } from '../../utils/formatters';

const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  'In Progress': 'bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const STATUS_STRIPE = {
  Pending: 'border-l-4 border-l-amber-400',
  'In Progress': 'border-l-4 border-l-[#5B6EE1]',
  Completed: 'border-l-4 border-l-emerald-500',
};

export default function FollowUpCard({ followUp, onStatusChange, onEdit, onDelete }) {
  const isCompleted = followUp.status === 'Completed';
  const isOverdue = !isCompleted && new Date(followUp.dueDate) < new Date();
  const ch = followUp.channelId;
  const sourceMsg = followUp.sourceMessageId;

  const sourceUrl = ch
    ? ch.type === 'dm' || ch.type === 'group_dm'
      ? `/workspace/${ch.workspaceId}/dm/${ch._id}${sourceMsg ? `?messageId=${sourceMsg._id}` : ''}`
      : `/workspace/${ch.workspaceId}/channel/${ch._id}${sourceMsg ? `?messageId=${sourceMsg._id}` : ''}`
    : null;

  return (
    <div
      className={`bg-white border border-[#E2E6EF] rounded-xl p-4 transition-colors shadow-sm ${
        isCompleted
          ? 'opacity-75 bg-[#F8FAFC] border-l-4 border-l-emerald-400'
          : isOverdue
          ? 'border-l-4 border-l-rose-500 hover:border-rose-200'
          : `${STATUS_STRIPE[followUp.status] || STATUS_STRIPE.Pending} hover:border-[#BFDBFE]`
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() =>
              onStatusChange(followUp._id, isCompleted ? 'Pending' : 'Completed')
            }
            title={isCompleted ? 'Reopen follow-up' : 'Mark completed'}
            className={`mt-0.5 rounded-full shrink-0 transition-colors ${
              isCompleted
                ? 'text-emerald-600 hover:text-[#64748B]'
                : 'text-[#CBD5E1] hover:text-emerald-600'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center flex-wrap gap-2">
              <h3
                className={`text-sm font-semibold ${
                  isCompleted ? 'line-through text-[#64748B]' : 'text-[#1E2430]'
                }`}
              >
                {followUp.title}
              </h3>
              {isOverdue && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                  <AlertCircle className="w-2.5 h-2.5" />
                  Overdue
                </span>
              )}
            </div>

            {followUp.description && (
              <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                {followUp.description}
              </p>
            )}

            {sourceMsg && (
              <div className="mt-2.5 p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E6EF] text-xs text-[#64748B]">
                <span className="font-semibold text-[#1E2430]">Source message: </span>
                <span className="line-clamp-1">{sourceMsg.content}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            value={followUp.status}
            onChange={(e) => onStatusChange(followUp._id, e.target.value)}
            aria-label="Follow-up status"
            className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border cursor-pointer ${
              STATUS_STYLES[followUp.status] || STATUS_STYLES.Pending
            }`}
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          {sourceUrl && (
            <Link
              to={sourceUrl}
              title="Open source conversation"
              className="p-1.5 rounded-md text-[#5B6EE1] hover:bg-[#EEF2FF]"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => onEdit(followUp)}
            title="Edit follow-up"
            className="p-1.5 rounded-md text-[#64748B] hover:text-[#1E2430] hover:bg-[#F4F6FA]"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(followUp)}
            title="Delete follow-up"
            className="p-1.5 rounded-md text-[#64748B] hover:text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
        <div className="flex items-center gap-2">
          <UserAvatar user={followUp.assignedTo} size="xs" showStatus={false} />
          <span>
            Assigned to <strong className="font-semibold text-[#1E2430]">{followUp.assignedTo?.name}</strong>
          </span>
        </div>
        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F4F6FA] text-[#475569]">
          <Calendar className="w-3 h-3" />
          <span>Due {formatDateShort(followUp.dueDate)}</span>
        </div>
      </div>
    </div>
  );
}
