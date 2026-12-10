import { useState, useEffect, useCallback, useContext } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Bell, CheckCheck, Check, AtSign, MessageSquare, Flag, CheckSquare } from 'lucide-react';
import api from '../services/api';
import { WorkspaceContext } from '../context/WorkspaceContext';
import UserAvatar from '../components/shared/UserAvatar';
import LoadingSkeleton from '../components/shared/LoadingSkeleton';
import EmptyState from '../components/shared/EmptyState';
import { formatRelativeDate } from '../utils/formatters';

const TYPE_STYLE = {
  mention: { Icon: AtSign, bg: 'bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]' },
  reply: { Icon: MessageSquare, bg: 'bg-sky-50 text-sky-700 border-sky-200' },
  decision: { Icon: Flag, bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  followup: { Icon: CheckSquare, bg: 'bg-amber-50 text-amber-800 border-amber-200' },
};

export default function ActivityPage() {
  const { fetchBadges } = useContext(WorkspaceContext);
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications', {
        params: filter === 'unread' ? { unreadOnly: 'true' } : {},
      });
      setNotifications(data.notifications || []);
      fetchBadges();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load activity');
    } finally {
      setLoading(false);
    }
  }, [filter, fetchBadges]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleToggleRead = async (notif) => {
    const isUnread = !notif.readAt;
    try {
      await api.patch(`/notifications/${notif._id}`, { read: isUnread });
      loadNotifications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update notification');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      toast.success('All activity marked as read');
      loadNotifications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to mark all read');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F4F6FA]">
      <div className="max-w-4xl mx-auto px-5 py-6 space-y-5">
        <div className="bg-white border border-rose-200/80 rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-[#1E2430]">Activity Feed</h1>
              <p className="text-xs text-[#64748B] mt-0.5">
                Mentions, thread replies, follow-up assignments, and logged decisions.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-[#F4F6FA] border border-[#E2E6EF] rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-3 py-1 rounded-md text-xs font-medium ${
                  filter === 'all' ? 'bg-white text-[#1E2430] shadow-sm' : 'text-[#64748B]'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setFilter('unread')}
                className={`px-3 py-1 rounded-md text-xs font-medium ${
                  filter === 'unread' ? 'bg-white text-[#1E2430] shadow-sm' : 'text-[#64748B]'
                }`}
              >
                Unread
              </button>
            </div>

            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#C7D2FE] bg-[#EEF2FF] text-[#4338CA] hover:bg-[#E0E7FF]"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={filter === 'unread' ? 'All caught up' : 'No activity yet'}
            description="When teammates mention you, reply to your threads, or assign follow-ups, updates will appear here."
          />
        ) : (
          <div className="bg-white border border-[#E2E6EF] rounded-xl divide-y divide-[#E2E6EF] shadow-sm overflow-hidden">
            {notifications.map((notif) => {
              const badge = TYPE_STYLE[notif.type] || {
                Icon: Bell,
                bg: 'bg-slate-50 text-slate-600 border-slate-200',
              };
              const Icon = badge.Icon;
              const isUnread = !notif.readAt;
              const ch = notif.channelId;
              const targetUrl = ch
                ? ch.type === 'dm' || ch.type === 'group_dm'
                  ? `/workspace/${ch.workspaceId}/dm/${ch._id}${notif.messageId ? `?messageId=${notif.messageId._id}` : ''}`
                  : `/workspace/${ch.workspaceId}/channel/${ch._id}${notif.messageId ? `?messageId=${notif.messageId._id}` : ''}`
                : '#';

              return (
                <div
                  key={notif._id}
                  className={`p-4 flex items-start justify-between gap-3 transition-colors ${
                    isUnread
                      ? 'bg-[#F8FAFF] border-l-4 border-l-[#5B6EE1]'
                      : 'bg-white hover:bg-[#F8FAFC]'
                  }`}
                >
                  <Link to={targetUrl} className="flex items-start gap-3 min-w-0 flex-1 group">
                    <UserAvatar user={notif.actorId} size="sm" showStatus={false} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`inline-flex items-center justify-center w-5 h-5 rounded border ${badge.bg}`}
                        >
                          <Icon className="w-3 h-3" />
                        </span>
                        <span className="text-xs font-semibold text-[#1E2430] group-hover:text-[#5B6EE1]">
                          {notif.summary}
                        </span>
                        {isUnread && (
                          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-semibold bg-[#EEF2FF] text-[#4338CA]">
                            New
                          </span>
                        )}
                      </div>
                      {notif.messageId?.content && (
                        <p className="text-xs text-[#475569] mt-1 line-clamp-2">
                          {notif.messageId.content}
                        </p>
                      )}
                      <span className="text-[11px] text-[#64748B] mt-1 block">
                        {formatRelativeDate(notif.createdAt)}
                      </span>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleToggleRead(notif)}
                    title={isUnread ? 'Mark as read' : 'Mark as unread'}
                    className="p-1.5 rounded-md text-[#64748B] hover:text-[#1E2430] hover:bg-[#F4F6FA] shrink-0"
                  >
                    <Check className={`w-4 h-4 ${isUnread ? 'text-[#5B6EE1]' : 'opacity-40'}`} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
