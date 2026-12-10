import { useState, useEffect, useMemo, useCallback, useContext } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Bookmark, MessageSquare, HelpCircle, Plus } from 'lucide-react';
import api from '../services/api';
import { WorkspaceContext } from '../context/WorkspaceContext';
import DailyDigest from '../components/focus/DailyDigest';
import FocusItemList from '../components/focus/FocusItemList';
import SnoozeModal from '../components/focus/SnoozeModal';
import LoadingSkeleton from '../components/shared/LoadingSkeleton';
import UserAvatar from '../components/shared/UserAvatar';
import { FocusIllustration } from '../components/shared/Illustrations';
import { formatRelativeDate } from '../utils/formatters';

export default function FocusCentrePage() {
  const { fetchBadges } = useContext(WorkspaceContext);

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [unreadMentions, setUnreadMentions] = useState([]);
  const [messagesRequiringReply, setMessagesRequiringReply] = useState([]);
  const [pendingFollowUps, setPendingFollowUps] = useState([]);
  const [summary, setSummary] = useState({});

  const [statusTab, setStatusTab] = useState('pending');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [snoozeTarget, setSnoozeTarget] = useState(null);

  const loadFocus = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/focus');
      setItems(data.items || []);
      setUnreadMentions(data.unreadMentions || []);
      setMessagesRequiringReply(data.messagesRequiringReply || []);
      setPendingFollowUps(data.pendingFollowUps || []);
      setSummary(data.summary || {});
      fetchBadges();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load Focus Centre');
    } finally {
      setLoading(false);
    }
  }, [fetchBadges]);

  useEffect(() => {
    loadFocus();
  }, [loadFocus]);

  const filteredItems = useMemo(() => {
    const priorityRank = { High: 0, Medium: 1, Low: 2 };
    return items
      .filter((item) => {
        if (statusTab !== 'all' && item.status !== statusTab) return false;
        if (priorityFilter !== 'ALL' && item.priority !== priorityFilter) return false;
        return true;
      })
      .sort((a, b) => (priorityRank[a.priority] ?? 9) - (priorityRank[b.priority] ?? 9));
  }, [items, statusTab, priorityFilter]);

  const handlePriorityChange = async (id, priority) => {
    try {
      await api.patch(`/focus/${id}`, { priority });
      toast.success(`Priority set to ${priority}`);
      loadFocus();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update priority');
    }
  };

  const handleCategoryChange = async (id, category) => {
    try {
      await api.patch(`/focus/${id}`, { category });
      toast.success(`Category updated to ${category}`);
      loadFocus();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update category');
    }
  };

  const handleConfirmSnooze = async (snoozedUntil) => {
    if (!snoozeTarget) return;
    try {
      await api.patch(`/focus/${snoozeTarget._id}`, {
        status: 'snoozed',
        snoozedUntil,
      });
      toast.success('Item snoozed');
      setSnoozeTarget(null);
      loadFocus();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to snooze item');
    }
  };

  const handleToggleComplete = async (item) => {
    const nextStatus =
      item.status === 'completed' || item.status === 'snoozed' ? 'pending' : 'completed';
    try {
      await api.patch(`/focus/${item._id}`, { status: nextStatus });
      toast.success(
        nextStatus === 'completed'
          ? 'Marked completed'
          : item.status === 'snoozed'
          ? 'Returned to active focus'
          : 'Reopened focus item'
      );
      loadFocus();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleRemove = async (id) => {
    try {
      await api.delete(`/focus/${id}`);
      toast.success('Removed from Focus Centre (message preserved)');
      loadFocus();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove item');
    }
  };

  const handleQuickSaveQuestion = async (msg) => {
    try {
      await api.post('/focus', {
        messageId: msg._id,
        priority: 'Medium',
        category: 'Action Required',
      });
      toast.success('Added to Focus Centre');
      loadFocus();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save message');
    }
  };

  const totalItems = items.length || 1;
  const completedPct = Math.round(((summary.completedCount || 0) / totalItems) * 100);

  return (
    <div className="flex-1 overflow-y-auto bg-[#F4F6FA]">
      <div className="max-w-5xl mx-auto px-5 py-6 space-y-6">
        {/* Hero Banner */}
        <div className="bg-white border border-[#DCE3FA] rounded-xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <FocusIllustration className="w-16 h-16 shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold text-[#1E2430]">
                  Intelligent Focus Centre
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE]">
                  {summary.totalPending || 0} Active
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-1">
                Prioritise important messages, manage snoozed items, and clear unread mentions in one calm queue.
              </p>
            </div>
          </div>

          <div className="sm:w-52 shrink-0 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-medium">
              <span className="text-[#64748B]">Focus completion</span>
              <span className="text-[#4338CA] font-semibold">{completedPct}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#EEF2FF] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#5B6EE1] transition-all"
                style={{ width: `${completedPct}%` }}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <>
            <DailyDigest
              summary={summary}
              unreadMentions={unreadMentions}
              pendingFollowUps={pendingFollowUps}
            />

            {/* Saved Focus Queue */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 bg-white border border-[#E2E6EF] rounded-lg p-1 shadow-sm">
                  {[
                    { key: 'pending', label: `Active (${summary.totalPending || 0})` },
                    { key: 'snoozed', label: `Snoozed (${summary.snoozedCount || 0})` },
                    { key: 'completed', label: `Completed (${summary.completedCount || 0})` },
                    { key: 'all', label: `All (${items.length})` },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusTab(tab.key)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        statusTab === tab.key
                          ? 'bg-[#5B6EE1] text-white'
                          : 'text-[#64748B] hover:text-[#1E2430] hover:bg-[#F4F6FA]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#64748B]">Priority:</span>
                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-[#E2E6EF] bg-white text-[#1E2430]"
                  >
                    <option value="ALL">All Priorities</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <FocusItemList
                items={filteredItems}
                onPriorityChange={handlePriorityChange}
                onCategoryChange={handleCategoryChange}
                onSnoozeClick={(item) => setSnoozeTarget(item)}
                onToggleComplete={handleToggleComplete}
                onRemove={handleRemove}
              />
            </section>

            {/* Rule-based Queue: Messages Requiring Replies */}
            <section className="bg-white border border-[#E2E6EF] rounded-xl p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between border-b border-[#E2E6EF] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-[#1E2430]">
                      Messages Potentially Requiring a Reply
                    </h2>
                    <p className="text-[11px] text-[#64748B]">
                      Rule-based detection of recent workspace questions not yet saved to Focus.
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  {messagesRequiringReply.length} items
                </span>
              </div>

              {messagesRequiringReply.length === 0 ? (
                <p className="text-xs text-[#64748B] py-2">
                  No unanswered workspace questions detected.
                </p>
              ) : (
                <div className="divide-y divide-[#E2E6EF]">
                  {messagesRequiringReply.map((msg) => {
                    const ch = msg.channelId;
                    const path = ch
                      ? ch.type === 'dm' || ch.type === 'group_dm'
                        ? `/workspace/${ch.workspaceId}/dm/${ch._id}?messageId=${msg._id}`
                        : `/workspace/${ch.workspaceId}/channel/${ch._id}?messageId=${msg._id}`
                      : '#';

                    return (
                      <div
                        key={msg._id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <UserAvatar user={msg.senderId} size="xs" showStatus={false} className="mt-0.5" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-semibold text-[#1E2430]">
                                {msg.senderId?.name}
                              </span>
                              <span className="text-[#5B6EE1] font-medium">in #{ch?.name}</span>
                              <span className="text-[11px] text-[#64748B]">
                                {formatRelativeDate(msg.createdAt)}
                              </span>
                            </div>
                            <p className="text-xs text-[#334155] mt-0.5 line-clamp-2">
                              {msg.content}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Link
                            to={path}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border border-[#E2E6EF] text-[#1E2430] hover:bg-[#F4F6FA]"
                          >
                            <MessageSquare className="w-3 h-3" />
                            Reply
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleQuickSaveQuestion(msg)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE] hover:bg-[#E0E7FF]"
                          >
                            <Plus className="w-3 h-3" />
                            Save
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      <SnoozeModal
        isOpen={Boolean(snoozeTarget)}
        onClose={() => setSnoozeTarget(null)}
        onConfirm={handleConfirmSnooze}
        itemTitle={snoozeTarget?.messageId?.content?.slice(0, 50)}
      />
    </div>
  );
}
