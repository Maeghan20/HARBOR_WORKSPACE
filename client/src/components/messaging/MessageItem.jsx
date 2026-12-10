import { useState } from 'react';
import {
  MessageSquare,
  SmilePlus,
  Bookmark,
  CheckSquare,
  Flag,
  ShieldAlert,
  Pencil,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import UserAvatar from '../shared/UserAvatar';
import ExternalUserBadge from '../security/ExternalUserBadge';
import LinkPreview from '../security/LinkPreview';
import AttachmentPreview from './AttachmentPreview';
import ReactionPicker, { ReactionIcon, getReactionStyle } from './ReactionPicker';
import { formatTime } from '../../utils/formatters';

function renderMessageText(content = '', mentions = []) {
  if (!content) return null;
  const mentionNames = mentions.map((m) => `@${m.name}`).filter(Boolean);
  if (mentionNames.length === 0) {
    return <span>{content}</span>;
  }

  const escaped = mentionNames.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = content.split(regex);

  return parts.map((part, idx) => {
    const isMention = mentionNames.some((n) => n.toLowerCase() === part.toLowerCase());
    if (isMention) {
      return (
        <span
          key={idx}
          className="px-1.5 py-0.5 rounded bg-[#EEF2FF] text-[#4338CA] font-medium border border-[#C7D2FE]/70"
        >
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function MessageItem({
  message,
  currentUserId,
  isHighlighted = false,
  compact = false,
  onOpenThread,
  onToggleReaction,
  onEditMessage,
  onDeleteMessage,
  onSaveToFocus,
  onMarkDecision,
  onCreateFollowUp,
  onReportMessage,
  hideThreadButton = false,
}) {
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(message.content || '');
  const [savingEdit, setSavingEdit] = useState(false);

  const isOwn = message.senderId?._id === currentUserId;
  const isExternal = Boolean(message.senderId?.isExternal);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editValue.trim() || savingEdit) return;
    setSavingEdit(true);
    try {
      await onEditMessage(message._id, editValue.trim());
      setIsEditing(false);
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div
      id={`msg-${message._id}`}
      className={`group relative flex items-start gap-3.5 px-5 ${
        compact ? 'py-2.5' : 'py-3.5'
      } transition-colors ${
        isExternal
          ? 'border-l-[3px] border-amber-400 bg-amber-50/20 hover:bg-amber-50/40'
          : 'hover:bg-[#F4F6FA]/80'
      } ${isHighlighted ? 'message-highlight bg-[#EEF2FF]/70' : ''}`}
    >
      <UserAvatar user={message.senderId} size={compact ? 'sm' : 'md'} showStatus={true} className="mt-0.5" />

      <div className="flex-1 min-w-0">
        {/* Header row */}
        <div className="flex items-center flex-wrap gap-2">
          <span className="text-sm font-semibold text-[#1E2430]">
            {message.senderId?.name || 'Workspace Member'}
          </span>
          {message.senderId?.roleTitle && !isExternal && (
            <span className="text-[11px] text-[#64748B]">{message.senderId.roleTitle}</span>
          )}
          {isExternal && (
            <ExternalUserBadge organization={message.senderId?.organization} compact />
          )}
          <span className="text-[11px] text-[#64748B]">{formatTime(message.createdAt)}</span>
          {message.editedAt && (
            <span className="text-[10px] text-[#64748B] italic">(edited)</span>
          )}
          {message.focusItem && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE]">
              <Bookmark className="w-2.5 h-2.5" />
              In Focus · {message.focusItem.priority}
            </span>
          )}
          {message.decision && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Flag className="w-2.5 h-2.5" />
              Decision logged
            </span>
          )}
        </div>

        {/* Message Body or Inline Edit */}
        {isEditing ? (
          <form onSubmit={handleSaveEdit} className="mt-1.5 space-y-2 max-w-2xl">
            <textarea
              rows={2}
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#5B6EE1] bg-white text-[#1E2430] focus:outline-none"
              autoFocus
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={savingEdit || !editValue.trim()}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium bg-[#5B6EE1] text-white hover:bg-[#4A5CD0]"
              >
                <Check className="w-3 h-3" /> Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setEditValue(message.content || '');
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium border border-[#E2E6EF] text-[#64748B] hover:text-[#1E2430]"
              >
                <X className="w-3 h-3" /> Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-1 text-[14px] text-[#1E2430] leading-relaxed whitespace-pre-wrap break-words">
            {renderMessageText(message.content, message.mentions)}
          </div>
        )}

        {/* Links with Security Awareness */}
        {message.links?.length > 0 && (
          <div className="space-y-1.5 mt-1">
            {message.links.map((link) => (
              <LinkPreview key={link.url} link={link} />
            ))}
          </div>
        )}

        {/* Attachments */}
        <AttachmentPreview attachments={message.attachments} />

        {/* Reactions & Thread Count Row */}
        {(message.reactions?.length > 0 || (!hideThreadButton && message.replyCount > 0)) && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {message.reactions?.map((reaction) => {
              const hasReacted = reaction.users?.some(
                (u) => (u._id || u) === currentUserId
              );
              const style = getReactionStyle(reaction.key);
              return (
                <button
                  key={reaction.key}
                  type="button"
                  onClick={() => onToggleReaction?.(message._id, reaction.key)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs border transition-colors ${
                    hasReacted
                      ? style.activeBg
                      : 'bg-white border-[#E2E6EF] text-[#64748B] hover:border-[#CBD5E1]'
                  }`}
                >
                  <ReactionIcon reactionKey={reaction.key} className="w-3 h-3" />
                  <span className="font-semibold text-[11px]">{reaction.users?.length || 0}</span>
                </button>
              );
            })}

            {!hideThreadButton && message.replyCount > 0 && (
              <button
                type="button"
                onClick={() => onOpenThread?.(message)}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE] hover:bg-[#E0E7FF] transition-colors"
              >
                <MessageSquare className="w-3 h-3" />
                <span>
                  {message.replyCount} {message.replyCount === 1 ? 'reply' : 'replies'}
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Hover Action Toolbar */}
      {!isEditing && (
        <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity absolute right-4 -top-3 flex items-center gap-0.5 bg-white border border-[#E2E6EF] rounded-lg shadow-sm p-0.5 z-20">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowReactionPicker((prev) => !prev)}
              title="Add reaction"
              className="p-1.5 rounded-md text-[#64748B] hover:text-[#1E2430] hover:bg-[#F4F6FA]"
            >
              <SmilePlus className="w-3.5 h-3.5" />
            </button>
            {showReactionPicker && (
              <div className="absolute right-0 bottom-full mb-1 z-30">
                <ReactionPicker
                  onSelect={(key) => {
                    onToggleReaction?.(message._id, key);
                    setShowReactionPicker(false);
                  }}
                />
              </div>
            )}
          </div>

          {!hideThreadButton && (
            <button
              type="button"
              onClick={() => onOpenThread?.(message)}
              title="Reply in thread"
              className="p-1.5 rounded-md text-[#64748B] hover:text-[#5B6EE1] hover:bg-[#EEF2FF]"
            >
              <MessageSquare className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onSaveToFocus?.(message)}
            title="Save to Focus Centre"
            className="p-1.5 rounded-md text-[#64748B] hover:text-amber-600 hover:bg-amber-50"
          >
            <Bookmark className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onMarkDecision?.(message)}
            title="Log as Decision"
            className="p-1.5 rounded-md text-[#64748B] hover:text-emerald-600 hover:bg-emerald-50"
          >
            <Flag className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onCreateFollowUp?.(message)}
            title="Create Follow-up"
            className="p-1.5 rounded-md text-[#64748B] hover:text-sky-600 hover:bg-sky-50"
          >
            <CheckSquare className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onReportMessage?.(message)}
            title="Report suspicious message"
            className="p-1.5 rounded-md text-[#64748B] hover:text-rose-600 hover:bg-rose-50"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
          </button>

          {isOwn && (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditValue(message.content || '');
                  setIsEditing(true);
                }}
                title="Edit message"
                className="p-1.5 rounded-md text-[#64748B] hover:text-[#1E2430] hover:bg-[#F4F6FA]"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteMessage?.(message)}
                title="Delete message"
                className="p-1.5 rounded-md text-[#64748B] hover:text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
