import { Link } from 'react-router-dom';
import { Hash, Lock, MessageSquare, ArrowUpRight } from 'lucide-react';
import UserAvatar from '../shared/UserAvatar';
import ExternalUserBadge from '../security/ExternalUserBadge';
import { formatDateShort, formatTime, getChannelAccent } from '../../utils/formatters';

function highlightKeyword(text = '', keyword = '') {
  if (!keyword.trim()) return text;
  const escaped = keyword.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  return text.split(regex).map((part, i) =>
    part.toLowerCase() === keyword.trim().toLowerCase() ? (
      <mark key={i} className="bg-amber-100 text-[#1E2430] px-1 rounded font-medium">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export default function SearchResult({ group, keyword }) {
  const { channel, messages = [] } = group;
  const isDm = channel.type === 'dm' || channel.type === 'group_dm';
  const accent = getChannelAccent(channel.name);

  return (
    <div className="bg-white border border-[#E2E6EF] rounded-xl overflow-hidden shadow-sm">
      <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E6EF] flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1E2430]">
          <span
            className={`w-6 h-6 rounded-md border flex items-center justify-center ${accent.bg} ${accent.text} ${accent.border}`}
          >
            {isDm ? (
              <MessageSquare className="w-3.5 h-3.5" />
            ) : channel.type === 'private' ? (
              <Lock className="w-3.5 h-3.5" />
            ) : (
              <Hash className="w-3.5 h-3.5" />
            )}
          </span>
          <span>{channel.name}</span>
        </div>
        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#EEF2FF] text-[#4338CA]">
          {messages.length} {messages.length === 1 ? 'match' : 'matches'}
        </span>
      </div>

      <div className="divide-y divide-[#E2E6EF]">
        {messages.map((msg) => {
          const targetUrl = isDm
            ? `/workspace/${channel.workspaceId}/dm/${channel._id}?messageId=${msg._id}`
            : `/workspace/${channel.workspaceId}/channel/${channel._id}?messageId=${msg._id}`;

          return (
            <Link
              key={msg._id}
              to={targetUrl}
              className="block px-4 py-3.5 hover:bg-[#F4F6FA] transition-colors group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <UserAvatar user={msg.senderId} size="sm" showStatus={false} className="mt-0.5" />
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="text-xs font-semibold text-[#1E2430]">
                        {msg.senderId?.name || 'Member'}
                      </span>
                      {msg.senderId?.isExternal && <ExternalUserBadge compact />}
                      <span className="text-[11px] text-[#64748B]">
                        {formatDateShort(msg.createdAt)} at {formatTime(msg.createdAt)}
                      </span>
                      {msg.parentMessageId && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                          Thread reply
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-[#1E2430] leading-relaxed">
                      {highlightKeyword(msg.content, keyword)}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#EEF2FF] text-[#4338CA] opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  Open <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
