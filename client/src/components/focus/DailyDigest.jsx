import { Link } from 'react-router-dom';
import { Bell, AlertCircle, CheckSquare, Calendar } from 'lucide-react';
import { formatDateShort, formatRelativeDate } from '../../utils/formatters';

export default function DailyDigest({
  summary = {},
  unreadMentions = [],
  pendingFollowUps = [],
}) {
  return (
    <div className="bg-white border border-[#E2E6EF] rounded-xl p-5 space-y-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EF] pb-3.5">
        <div>
          <h2 className="text-sm font-semibold text-[#1E2430]">Daily Digest</h2>
          <p className="text-xs text-[#64748B]">
            Rule-based summary of unread mentions, high-priority focus items, and open follow-ups.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE] font-semibold">
            {summary.totalPending || 0} Pending Focus
          </span>
          <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-semibold">
            {summary.highPriority || 0} High Priority
          </span>
          <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
            {summary.unreadMentionsCount || 0} Unread Mentions
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2 p-3.5 rounded-lg bg-[#F8FAFF] border border-[#DCE3FA]">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4338CA]">
            <Bell className="w-3.5 h-3.5" />
            <span>Recent Unread Mentions</span>
          </div>
          {unreadMentions.length === 0 ? (
            <p className="text-xs text-[#64748B] py-2">All @mentions have been reviewed.</p>
          ) : (
            <div className="divide-y divide-[#E2E6EF] border border-[#E2E6EF] rounded-lg bg-white overflow-hidden">
              {unreadMentions.slice(0, 4).map((notif) => (
                <Link
                  key={notif._id}
                  to={
                    notif.channelId
                      ? `/workspace/${notif.channelId.workspaceId}/channel/${notif.channelId._id}?messageId=${notif.messageId?._id}`
                      : '/activity'
                  }
                  className="block px-3 py-2.5 hover:bg-[#EEF2FF]/50 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1E2430] truncate">{notif.summary}</span>
                    <span className="text-[11px] text-[#64748B] shrink-0 ml-2">
                      {formatRelativeDate(notif.createdAt)}
                    </span>
                  </div>
                  {notif.messageId?.content && (
                    <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                      {notif.messageId.content}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2 p-3.5 rounded-lg bg-[#F5FBF9] border border-[#CBECE0]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#047857]">
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Pending Follow-ups Assigned to You</span>
            </div>
            <Link to="/follow-ups" className="text-[11px] font-semibold text-[#047857] hover:underline">
              View all
            </Link>
          </div>
          {pendingFollowUps.length === 0 ? (
            <p className="text-xs text-[#64748B] py-2">No pending follow-ups assigned to you.</p>
          ) : (
            <div className="divide-y divide-[#E2E6EF] border border-[#E2E6EF] rounded-lg bg-white overflow-hidden">
              {pendingFollowUps.slice(0, 4).map((fu) => {
                const isOverdue = new Date(fu.dueDate) < new Date();
                return (
                  <Link
                    key={fu._id}
                    to="/follow-ups"
                    className="flex items-center justify-between gap-2 px-3 py-2.5 hover:bg-emerald-50/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#1E2430] truncate">{fu.title}</div>
                      <div className="text-[11px] text-[#64748B] flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3" />
                        <span>Due {formatDateShort(fu.dueDate)}</span>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                        isOverdue
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {isOverdue ? (
                        <span className="inline-flex items-center gap-1">
                          <AlertCircle className="w-2.5 h-2.5" /> Overdue
                        </span>
                      ) : (
                        fu.status
                      )}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
