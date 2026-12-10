import { useState, useEffect, useContext } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { X, Users, Hash, Lock } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { WorkspaceContext } from '../context/WorkspaceContext';
import { useMessages } from '../hooks/useMessages';
import ConversationHeader from '../components/layout/ConversationHeader';
import RightPanel from '../components/layout/RightPanel';
import MessageList from '../components/messaging/MessageList';
import MessageComposer from '../components/messaging/MessageComposer';
import ThreadPanel from '../components/messaging/ThreadPanel';
import Modal from '../components/shared/Modal';
import ConfirmationDialog from '../components/shared/ConfirmationDialog';
import ReportMessageModal from '../components/security/ReportMessageModal';
import UserAvatar from '../components/shared/UserAvatar';
import ExternalUserBadge from '../components/security/ExternalUserBadge';
import api from '../services/api';

export default function ConversationPage({ mode = 'channel' }) {
  const { workspaceId, channelId, conversationId } = useParams();
  const [searchParams] = useSearchParams();
  const targetMessageId = searchParams.get('messageId');

  const activeId = mode === 'dm' ? conversationId : channelId;

  const { user } = useContext(AuthContext);
  const {
    activeWorkspaceId,
    setActiveWorkspaceId,
    channels,
    members,
    fetchChannels,
    fetchBadges,
    markChannelAsRead,
  } = useContext(WorkspaceContext);

  useEffect(() => {
    if (workspaceId && workspaceId !== activeWorkspaceId) {
      setActiveWorkspaceId(workspaceId);
    }
  }, [workspaceId, activeWorkspaceId, setActiveWorkspaceId]);

  const channel = channels.find((c) => c._id === activeId) || null;

  const {
    messages,
    loading,
    sending,
    sendMessage,
    editMessage,
    deleteMessage,
    toggleReaction,
    patchLocalMessage,
  } = useMessages(activeId, user);

  // Mark channel read when opened
  useEffect(() => {
    if (activeId && channel?.unreadCount > 0) {
      markChannelAsRead(activeId);
    }
  }, [activeId, channel?.unreadCount, markChannelAsRead]);

  const [rightMode, setRightMode] = useState(null); // null | 'thread' | 'info'
  const [activeThreadMessage, setActiveThreadMessage] = useState(null);
  const [joining, setJoining] = useState(false);

  // Action Modals
  const [focusModalMsg, setFocusModalMsg] = useState(null);
  const [focusPriority, setFocusPriority] = useState('High');
  const [focusCategory, setFocusCategory] = useState('Action Required');
  const [focusNotes, setFocusNotes] = useState('');

  const [decisionModalMsg, setDecisionModalMsg] = useState(null);
  const [decisionTitle, setDecisionTitle] = useState('');
  const [decisionDesc, setDecisionDesc] = useState('');

  const [followUpModalMsg, setFollowUpModalMsg] = useState(null);
  const [followUpTitle, setFollowUpTitle] = useState('');
  const [followUpDesc, setFollowUpDesc] = useState('');
  const [followUpAssignee, setFollowUpAssignee] = useState('');
  const [followUpDueDate, setFollowUpDueDate] = useState(() => {
    const d = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  });

  const [reportModalMsg, setReportModalMsg] = useState(null);
  const [deleteTargetMsg, setDeleteTargetMsg] = useState(null);
  const [submittingAction, setSubmittingAction] = useState(false);

  // Reset right panel when switching conversation
  useEffect(() => {
    setRightMode(null);
    setActiveThreadMessage(null);
  }, [activeId]);

  const handleJoinChannel = async () => {
    if (!activeId) return;
    setJoining(true);
    try {
      await api.post(`/channels/${activeId}/join`);
      await fetchChannels(workspaceId);
      toast.success(`Joined #${channel?.name}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to join channel');
    } finally {
      setJoining(false);
    }
  };

  const handleOpenThread = (msg) => {
    setActiveThreadMessage(msg);
    setRightMode('thread');
  };

  const handleToggleInfo = () => {
    setRightMode((prev) => (prev === 'info' ? null : 'info'));
  };

  const handleOpenSaveFocus = (msg) => {
    setFocusModalMsg(msg);
    setFocusPriority(msg.focusItem?.priority || 'High');
    setFocusCategory(msg.focusItem?.category || 'Action Required');
    setFocusNotes(msg.focusItem?.notes || '');
  };

  const handleSubmitFocus = async (e) => {
    e.preventDefault();
    if (!focusModalMsg) return;
    setSubmittingAction(true);
    try {
      const { data } = await api.post('/focus', {
        messageId: focusModalMsg._id,
        priority: focusPriority,
        category: focusCategory,
        notes: focusNotes,
      });
      patchLocalMessage(focusModalMsg._id, { focusItem: data.item });
      fetchBadges();
      toast.success('Saved to Focus Centre');
      setFocusModalMsg(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save focus item');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleOpenDecision = (msg) => {
    setDecisionModalMsg(msg);
    setDecisionTitle('');
    setDecisionDesc(msg.content || '');
  };

  const handleSubmitDecision = async (e) => {
    e.preventDefault();
    if (!decisionModalMsg || !decisionTitle.trim()) return;
    setSubmittingAction(true);
    try {
      const { data } = await api.post('/decisions', {
        messageId: decisionModalMsg._id,
        title: decisionTitle.trim(),
        description: decisionDesc.trim(),
      });
      patchLocalMessage(decisionModalMsg._id, { decision: data.decision });
      toast.success('Decision logged to Decisions');
      setDecisionModalMsg(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to log decision');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleOpenFollowUp = (msg) => {
    setFollowUpModalMsg(msg);
    setFollowUpTitle('');
    setFollowUpDesc(msg.content || '');
    setFollowUpAssignee(user?._id || '');
  };

  const handleSubmitFollowUp = async (e) => {
    e.preventDefault();
    if (!followUpModalMsg || !followUpTitle.trim() || !followUpDueDate) return;
    setSubmittingAction(true);
    try {
      await api.post('/followups', {
        sourceMessageId: followUpModalMsg._id,
        title: followUpTitle.trim(),
        description: followUpDesc.trim(),
        assignedTo: followUpAssignee || user?._id,
        dueDate: followUpDueDate,
      });
      toast.success('Follow-up created');
      setFollowUpModalMsg(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create follow-up');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetMsg) return;
    setSubmittingAction(true);
    try {
      await deleteMessage(deleteTargetMsg._id);
      setDeleteTargetMsg(null);
    } finally {
      setSubmittingAction(false);
    }
  };

  const composerMembers = channel?.members?.length ? channel.members : members;
  const compactMode = Boolean(user?.notificationPreferences?.compactMode);

  return (
    <div className="flex-1 min-h-0 flex overflow-hidden bg-white">
      {/* Main Conversation Column */}
      <div className="flex-1 min-w-0 flex flex-col h-full">
        <ConversationHeader
          channel={channel}
          currentUserId={user?._id}
          onToggleInfoPanel={handleToggleInfo}
          infoPanelOpen={rightMode === 'info'}
          onJoinChannel={handleJoinChannel}
          joining={joining}
        />

        <MessageList
          messages={messages}
          loading={loading}
          currentUserId={user?._id}
          targetMessageId={targetMessageId}
          compact={compactMode}
          onOpenThread={handleOpenThread}
          onToggleReaction={toggleReaction}
          onEditMessage={editMessage}
          onDeleteMessage={(msg) => setDeleteTargetMsg(msg)}
          onSaveToFocus={handleOpenSaveFocus}
          onMarkDecision={handleOpenDecision}
          onCreateFollowUp={handleOpenFollowUp}
          onReportMessage={(msg) => setReportModalMsg(msg)}
        />

        <div className="px-5 pb-4 pt-2 bg-white border-t border-[#F1F3F6]">
          <MessageComposer
            placeholder={
              channel
                ? `Message ${
                    channel.type === 'dm' || channel.type === 'group_dm'
                      ? channel.name
                      : `#${channel.name}`
                  }`
                : 'Write a message...'
            }
            members={composerMembers}
            onSend={sendMessage}
            sending={sending}
          />
        </div>
      </div>

      {/* Right Contextual Panel (Thread or Channel Info) */}
      <RightPanel isOpen={Boolean(rightMode)} onClose={() => setRightMode(null)}>
        {rightMode === 'thread' && activeThreadMessage && (
          <ThreadPanel
            parentMessage={activeThreadMessage}
            currentUserId={user?._id}
            members={composerMembers}
            onClose={() => setRightMode(null)}
            onReplyCreated={(parentId, newCount) =>
              patchLocalMessage(parentId, { replyCount: newCount })
            }
            onToggleReaction={toggleReaction}
            onSaveToFocus={handleOpenSaveFocus}
            onMarkDecision={handleOpenDecision}
            onCreateFollowUp={handleOpenFollowUp}
            onReportMessage={(msg) => setReportModalMsg(msg)}
          />
        )}

        {rightMode === 'info' && channel && (
          <div className="flex flex-col h-full bg-[#F1F3F6]">
            <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-[#E5E8ED]">
              <div className="flex items-center gap-2">
                {channel.type === 'private' ? (
                  <Lock className="w-4 h-4 text-[#737D8C]" />
                ) : (
                  <Hash className="w-4 h-4 text-[#6879A8]" />
                )}
                <h3 className="text-sm font-semibold text-[#252B36]">Conversation Details</h3>
              </div>
              <button
                type="button"
                onClick={() => setRightMode(null)}
                className="p-1 rounded text-[#737D8C] hover:text-[#252B36] hover:bg-[#F1F3F6]"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-4 overflow-y-auto">
              <div className="p-3.5 rounded-md bg-white border border-[#E5E8ED]">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[#737D8C]">
                  About
                </div>
                <p className="text-xs text-[#252B36] mt-1 leading-relaxed">
                  {channel.description || 'No description provided for this conversation.'}
                </p>
              </div>

              <div className="p-3.5 rounded-md bg-white border border-[#E5E8ED]">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[#737D8C] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    Members ({channel.members?.length || 0})
                  </span>
                </div>
                <div className="space-y-2">
                  {(channel.members || []).map((m) => (
                    <div key={m._id} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <UserAvatar user={m} size="sm" showStatus={true} />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[#252B36] truncate">
                            {m.name}
                          </div>
                          <div className="text-[11px] text-[#737D8C] truncate">
                            {m.roleTitle}
                          </div>
                        </div>
                      </div>
                      {m.isExternal && (
                        <ExternalUserBadge organization={m.organization} compact />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </RightPanel>

      {/* Save to Focus Modal */}
      <Modal
        isOpen={Boolean(focusModalMsg)}
        onClose={() => setFocusModalMsg(null)}
        title="Save to Focus Centre"
        subtitle="Prioritise this message without cluttering your channels."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmitFocus} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#252B36] mb-1">Priority</label>
              <select
                value={focusPriority}
                onChange={(e) => setFocusPriority(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-md border border-[#E5E8ED] bg-white"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#252B36] mb-1">Category</label>
              <select
                value={focusCategory}
                onChange={(e) => setFocusCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-md border border-[#E5E8ED] bg-white"
              >
                <option value="Action Required">Action Required</option>
                <option value="Mention">Mention</option>
                <option value="Decision">Decision</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Reading">Reading</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#252B36] mb-1">
              Personal Note (optional)
            </label>
            <textarea
              rows={2}
              value={focusNotes}
              onChange={(e) => setFocusNotes(e.target.value)}
              placeholder="Remind yourself what action is needed..."
              className="w-full px-3 py-2 text-xs rounded-md border border-[#E5E8ED]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setFocusModalMsg(null)}
              className="px-3.5 py-1.5 text-xs font-medium rounded-md border border-[#E5E8ED]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingAction}
              className="px-3.5 py-1.5 text-xs font-medium rounded-md bg-[#6879A8] hover:bg-[#586999] text-white"
            >
              {submittingAction ? 'Saving...' : 'Save to Focus'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Log Decision Modal */}
      <Modal
        isOpen={Boolean(decisionModalMsg)}
        onClose={() => setDecisionModalMsg(null)}
        title="Record Decision"
        subtitle="Preserve this discussion point in the workspace Decisions log."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmitDecision} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-[#252B36] mb-1">
              Decision Title
            </label>
            <input
              type="text"
              required
              value={decisionTitle}
              onChange={(e) => setDecisionTitle(e.target.value)}
              placeholder="e.g. Adopt weekly schema freeze before releases"
              className="w-full px-3 py-2 text-sm rounded-md border border-[#E5E8ED]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#252B36] mb-1">
              Summary / Rationale
            </label>
            <textarea
              rows={3}
              value={decisionDesc}
              onChange={(e) => setDecisionDesc(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-md border border-[#E5E8ED]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setDecisionModalMsg(null)}
              className="px-3.5 py-1.5 text-xs font-medium rounded-md border border-[#E5E8ED]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingAction || !decisionTitle.trim()}
              className="px-3.5 py-1.5 text-xs font-medium rounded-md bg-[#6879A8] hover:bg-[#586999] text-white"
            >
              {submittingAction ? 'Saving...' : 'Log Decision'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Create Follow-up Modal */}
      <Modal
        isOpen={Boolean(followUpModalMsg)}
        onClose={() => setFollowUpModalMsg(null)}
        title="Create Follow-up"
        subtitle="Track an action item linked to this message."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmitFollowUp} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-[#252B36] mb-1">
              Follow-up Title
            </label>
            <input
              type="text"
              required
              value={followUpTitle}
              onChange={(e) => setFollowUpTitle(e.target.value)}
              placeholder="e.g. Confirm API sign-off with partner"
              className="w-full px-3 py-2 text-sm rounded-md border border-[#E5E8ED]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#252B36] mb-1">
                Assign To
              </label>
              <select
                value={followUpAssignee}
                onChange={(e) => setFollowUpAssignee(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-md border border-[#E5E8ED] bg-white"
              >
                {members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#252B36] mb-1">
                Due Date
              </label>
              <input
                type="date"
                required
                value={followUpDueDate}
                onChange={(e) => setFollowUpDueDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-md border border-[#E5E8ED] bg-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#252B36] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={followUpDesc}
              onChange={(e) => setFollowUpDesc(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-md border border-[#E5E8ED]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setFollowUpModalMsg(null)}
              className="px-3.5 py-1.5 text-xs font-medium rounded-md border border-[#E5E8ED]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingAction || !followUpTitle.trim()}
              className="px-3.5 py-1.5 text-xs font-medium rounded-md bg-[#6879A8] hover:bg-[#586999] text-white"
            >
              {submittingAction ? 'Creating...' : 'Create Follow-up'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Report Suspicious Message Modal */}
      <ReportMessageModal
        isOpen={Boolean(reportModalMsg)}
        onClose={() => setReportModalMsg(null)}
        message={reportModalMsg}
      />

      {/* Delete Confirmation */}
      <ConfirmationDialog
        isOpen={Boolean(deleteTargetMsg)}
        onClose={() => setDeleteTargetMsg(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Message"
        message="This will permanently remove your message and any replies in its thread. This action cannot be undone."
        confirmLabel="Delete Message"
        destructive
        loading={submittingAction}
      />
    </div>
  );
}
