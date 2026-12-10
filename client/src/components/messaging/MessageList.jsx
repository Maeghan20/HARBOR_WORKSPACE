import { useEffect, useRef } from 'react';
import MessageItem from './MessageItem';
import LoadingSkeleton from '../shared/LoadingSkeleton';
import EmptyState from '../shared/EmptyState';
import { EmptyChatIllustration } from '../shared/Illustrations';
import { formatDateShort } from '../../utils/formatters';

export default function MessageList({
  messages = [],
  loading = false,
  currentUserId,
  targetMessageId,
  compact = false,
  onOpenThread,
  onToggleReaction,
  onEditMessage,
  onDeleteMessage,
  onSaveToFocus,
  onMarkDecision,
  onCreateFollowUp,
  onReportMessage,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    if (loading) return;
    if (targetMessageId) {
      const el = document.getElementById(`msg-${targetMessageId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    }
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, targetMessageId, loading]);

  if (loading) {
    return (
      <div className="flex-1 overflow-y-auto">
        <LoadingSkeleton variant="messages" rows={5} />
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto p-6 flex items-center justify-center bg-[#F9FAFC]">
        <EmptyState
          illustration={EmptyChatIllustration}
          title="No messages in this conversation yet"
          description="Send the first message below. Mention teammates with @ or attach files to kick things off."
        />
      </div>
    );
  }

  let lastDateLabel = '';

  return (
    <div className="flex-1 overflow-y-auto py-3 bg-white">
      {messages.map((msg) => {
        const dateLabel = formatDateShort(msg.createdAt);
        const showDivider = dateLabel !== lastDateLabel;
        lastDateLabel = dateLabel;

        return (
          <div key={msg._id}>
            {showDivider && (
              <div className="flex items-center gap-3 px-5 my-4">
                <div className="flex-1 h-px bg-[#E2E6EF]" />
                <span className="text-[11px] font-semibold text-[#5B6EE1] bg-[#EEF2FF] px-3 py-0.5 rounded-full border border-[#C7D2FE]">
                  {dateLabel}
                </span>
                <div className="flex-1 h-px bg-[#E2E6EF]" />
              </div>
            )}
            <MessageItem
              message={msg}
              currentUserId={currentUserId}
              isHighlighted={targetMessageId === msg._id}
              compact={compact}
              onOpenThread={onOpenThread}
              onToggleReaction={onToggleReaction}
              onEditMessage={onEditMessage}
              onDeleteMessage={onDeleteMessage}
              onSaveToFocus={onSaveToFocus}
              onMarkDecision={onMarkDecision}
              onCreateFollowUp={onCreateFollowUp}
              onReportMessage={onReportMessage}
            />
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
