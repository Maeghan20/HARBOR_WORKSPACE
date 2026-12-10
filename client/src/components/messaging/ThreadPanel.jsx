import { useState, useEffect, useCallback } from 'react';
import { X, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import MessageItem from './MessageItem';
import MessageComposer from './MessageComposer';
import LoadingSkeleton from '../shared/LoadingSkeleton';

export default function ThreadPanel({
  parentMessage,
  currentUserId,
  members = [],
  onClose,
  onReplyCreated,
  onToggleReaction,
  onSaveToFocus,
  onMarkDecision,
  onCreateFollowUp,
  onReportMessage,
}) {
  const [parent, setParent] = useState(parentMessage);
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const loadThread = useCallback(async () => {
    if (!parentMessage?._id) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/messages/${parentMessage._id}/replies`);
      setParent(data.parent);
      setReplies(data.replies || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to load thread');
    } finally {
      setLoading(false);
    }
  }, [parentMessage?._id]);

  useEffect(() => {
    loadThread();
  }, [loadThread]);

  const handleSendReply = async ({ content, files, mentions }) => {
    if (!parent?._id) return;
    setSending(true);
    try {
      let res;
      if (files.length > 0) {
        const formData = new FormData();
        formData.append('content', content || '');
        formData.append('mentions', JSON.stringify(mentions));
        files.forEach((f) => formData.append('files', f));
        res = await api.post(`/messages/${parent._id}/replies`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        res = await api.post(`/messages/${parent._id}/replies`, { content, mentions });
      }
      const created = res.data.reply;
      setReplies((prev) => [...prev, created]);
      onReplyCreated?.(parent._id, replies.length + 1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post reply');
    } finally {
      setSending(false);
    }
  };

  const handleEditReply = async (replyId, content) => {
    const { data } = await api.patch(`/messages/${replyId}`, { content });
    if (replyId === parent._id) {
      setParent(data.message);
    } else {
      setReplies((prev) => prev.map((r) => (r._id === replyId ? data.message : r)));
    }
  };

  const handleDeleteReply = async (reply) => {
    await api.delete(`/messages/${reply._id}`);
    setReplies((prev) => prev.filter((r) => r._id !== reply._id));
    onReplyCreated?.(parent._id, Math.max(0, replies.length - 1));
    toast.success('Reply deleted');
  };

  return (
    <div className="flex flex-col h-full bg-[#F1F3F6]">
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-[#E5E8ED]">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#6879A8]" />
          <h3 className="text-sm font-semibold text-[#252B36]">Thread</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded text-[#737D8C] hover:text-[#252B36] hover:bg-[#F1F3F6]"
          aria-label="Close thread"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto bg-white">
        {loading ? (
          <LoadingSkeleton variant="messages" rows={3} />
        ) : (
          <div className="divide-y divide-[#E5E8ED]">
            {parent && (
              <div className="bg-[#F8F9FB] py-2">
                <MessageItem
                  message={parent}
                  currentUserId={currentUserId}
                  compact
                  hideThreadButton
                  onToggleReaction={async (id, key) => {
                    await onToggleReaction?.(id, key);
                    loadThread();
                  }}
                  onSaveToFocus={onSaveToFocus}
                  onMarkDecision={onMarkDecision}
                  onCreateFollowUp={onCreateFollowUp}
                  onReportMessage={onReportMessage}
                />
              </div>
            )}

            <div className="py-2">
              <div className="px-5 py-1.5 text-[11px] font-medium text-[#737D8C]">
                {replies.length} {replies.length === 1 ? 'Reply' : 'Replies'}
              </div>
              {replies.map((reply) => (
                <MessageItem
                  key={reply._id}
                  message={reply}
                  currentUserId={currentUserId}
                  compact
                  hideThreadButton
                  onToggleReaction={async (id, key) => {
                    const { data } = await api.post(`/messages/${id}/reactions`, { key });
                    setReplies((prev) =>
                      prev.map((r) => (r._id === id ? data.message : r))
                    );
                  }}
                  onEditMessage={handleEditReply}
                  onDeleteMessage={handleDeleteReply}
                  onSaveToFocus={onSaveToFocus}
                  onMarkDecision={onMarkDecision}
                  onCreateFollowUp={onCreateFollowUp}
                  onReportMessage={onReportMessage}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-3 bg-white border-t border-[#E5E8ED]">
        <MessageComposer
          placeholder="Reply in thread..."
          members={members}
          onSend={handleSendReply}
          sending={sending}
          compact
        />
      </div>
    </div>
  );
}
