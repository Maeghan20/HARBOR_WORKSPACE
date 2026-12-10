import { Hash, Lock, Users, Info, UserPlus } from 'lucide-react';
import UserAvatar from '../shared/UserAvatar';
import ExternalUserBadge from '../security/ExternalUserBadge';
import { getDmPeer, getChannelAccent } from '../../utils/formatters';

export default function ConversationHeader({
  channel,
  currentUserId,
  onToggleInfoPanel,
  infoPanelOpen,
  onJoinChannel,
  joining = false,
}) {
  if (!channel) return null;

  const isDm = channel.type === 'dm';
  const isGroupDm = channel.type === 'group_dm';
  const peer = isDm ? getDmPeer(channel, currentUserId) : null;
  const hasExternalMember = (channel.members || []).some((m) => m.isExternal);
  const accent = getChannelAccent(channel.name);
  const visibleAvatars = (channel.members || []).slice(0, 4);

  return (
    <div className="px-5 py-3 bg-white border-b border-[#E2E6EF] flex items-center justify-between gap-3 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        {isDm ? (
          <UserAvatar user={peer} size="md" showStatus={true} />
        ) : isGroupDm ? (
          <div className="w-8 h-8 rounded-lg bg-[#EEF2FF] border border-[#C7D2FE] flex items-center justify-center text-[#4338CA] shrink-0">
            <Users className="w-4 h-4" />
          </div>
        ) : channel.type === 'private' ? (
          <div className="w-8 h-8 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] flex items-center justify-center text-[#B45309] shrink-0">
            <Lock className="w-4 h-4" />
          </div>
        ) : (
          <div
            className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${accent.bg} ${accent.text} ${accent.border}`}
          >
            <Hash className="w-4 h-4" />
          </div>
        )}

        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-sm font-semibold text-[#1E2430] truncate">
              {isDm ? peer?.name || channel.name : channel.name}
            </h1>
            {isDm && peer?.isExternal && (
              <ExternalUserBadge organization={peer.organization} />
            )}
            {!isDm && hasExternalMember && (
              <ExternalUserBadge organization="Includes external members" />
            )}
          </div>
          <p className="text-xs text-[#64748B] truncate">
            {isDm
              ? `${peer?.roleTitle || 'Member'}${peer?.statusText ? ` · ${peer.statusText}` : ''}`
              : channel.description || 'Workspace conversation'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {!channel.isJoined && channel.type === 'public' && (
          <button
            type="button"
            onClick={onJoinChannel}
            disabled={joining}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#5B6EE1] hover:bg-[#4A5CD0] text-white disabled:opacity-60 shadow-sm"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{joining ? 'Joining...' : 'Join Channel'}</span>
          </button>
        )}

        {/* Overlapping Mini Avatar Stack */}
        <div className="hidden sm:flex items-center -space-x-1.5 mr-1">
          {visibleAvatars.map((m) => (
            <div key={m._id} className="ring-2 ring-white rounded-md">
              <UserAvatar user={m} size="xs" showStatus={false} />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleInfoPanel}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            infoPanelOpen
              ? 'bg-[#EEF2FF] border-[#C7D2FE] text-[#4338CA]'
              : 'bg-white border-[#E2E6EF] text-[#64748B] hover:text-[#1E2430] hover:bg-[#F4F6FA]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>{channel.members?.length || 0}</span>
          <Info className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
