import { Link } from 'react-router-dom';
import { Flag, Hash, Pencil, Trash2, ArrowUpRight } from 'lucide-react';
import UserAvatar from '../shared/UserAvatar';
import { formatDateShort } from '../../utils/formatters';

const STATUS_BADGE = {
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Under Review': 'bg-amber-50 text-amber-800 border-amber-200',
  Superseded: 'bg-slate-100 text-slate-600 border-slate-200',
};

const STATUS_STRIPE = {
  Approved: 'border-l-4 border-l-emerald-500',
  'Under Review': 'border-l-4 border-l-amber-400',
  Superseded: 'border-l-4 border-l-slate-300',
};

export default function DecisionCard({ decision, onEdit, onDelete }) {
  const ch = decision.channelId;
  const sourceMsg = decision.messageId;
  const targetUrl = ch
    ? ch.type === 'dm' || ch.type === 'group_dm'
      ? `/workspace/${ch.workspaceId}/dm/${ch._id}${sourceMsg ? `?messageId=${sourceMsg._id}` : ''}`
      : `/workspace/${ch.workspaceId}/channel/${ch._id}${sourceMsg ? `?messageId=${sourceMsg._id}` : ''}`
    : '#';

  return (
    <div
      className={`bg-white border border-[#E2E6EF] rounded-xl p-4 hover:border-[#A7F3D0] transition-colors shadow-sm ${
        STATUS_STRIPE[decision.status] || STATUS_STRIPE.Approved
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
            <Flag className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center flex-wrap gap-2">
              <Link
                to={targetUrl}
                className="text-sm font-semibold text-[#1E2430] hover:text-emerald-700 transition-colors"
              >
                {decision.title}
              </Link>
              <span
                className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                  STATUS_BADGE[decision.status] || STATUS_BADGE.Approved
                }`}
              >
                {decision.status}
              </span>
            </div>

            {decision.description && (
              <p className="mt-1.5 text-xs text-[#334155] leading-relaxed">
                {decision.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <Link
            to={targetUrl}
            title="Open original conversation"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
          >
            <span>Source</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
          <button
            type="button"
            onClick={() => onEdit(decision)}
            title="Edit decision"
            className="p-1.5 rounded-md text-[#64748B] hover:text-[#1E2430] hover:bg-[#F4F6FA]"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(decision)}
            title="Delete decision"
            className="p-1.5 rounded-md text-[#64748B] hover:text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {sourceMsg && (
        <div className="mt-3 p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E6EF] border-l-2 border-l-emerald-400 text-xs">
          <div className="text-[11px] font-medium text-[#64748B] mb-1">
            Original message from {sourceMsg.senderId?.name || 'member'}:
          </div>
          <p className="text-[#1E2430] line-clamp-2">{sourceMsg.content}</p>
        </div>
      )}

      <div className="mt-3 pt-2.5 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
        <div className="flex items-center gap-3">
          {ch && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EEF2FF] text-[#4338CA] font-medium">
              <Hash className="w-3 h-3" />
              {ch.name}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <UserAvatar user={decision.createdBy} size="xs" showStatus={false} />
            <span>Logged by {decision.createdBy?.name || 'Member'}</span>
          </span>
        </div>
        <span>{formatDateShort(decision.createdAt)}</span>
      </div>
    </div>
  );
}
