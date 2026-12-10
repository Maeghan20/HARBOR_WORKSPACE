import UserAvatar from '../shared/UserAvatar';
import ExternalUserBadge from '../security/ExternalUserBadge';

export default function MentionDropdown({ members = [], query = '', onSelect }) {
  const filtered = members.filter((m) =>
    m.name?.toLowerCase().includes(query.toLowerCase())
  );

  if (filtered.length === 0) return null;

  return (
    <div className="absolute bottom-full left-0 mb-1.5 w-72 max-h-56 overflow-y-auto bg-white border border-[#E5E8ED] rounded-md shadow-lg py-1 z-30">
      <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#737D8C] border-b border-[#E5E8ED]">
        Mention Member
      </div>
      {filtered.map((member) => (
        <button
          key={member._id}
          type="button"
          onClick={() => onSelect(member)}
          className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-[#F1F3F6] transition-colors"
        >
          <div className="flex items-center gap-2 min-w-0">
            <UserAvatar user={member} size="xs" showStatus={true} />
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#252B36] truncate">{member.name}</div>
              <div className="text-[10px] text-[#737D8C] truncate">{member.roleTitle}</div>
            </div>
          </div>
          {member.isExternal && <ExternalUserBadge compact />}
        </button>
      ))}
    </div>
  );
}
