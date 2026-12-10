import UserAvatar from '../shared/UserAvatar';
import { formatDateShort, formatTime } from '../../utils/formatters';

export default function ConversationTimeline({ items = [] }) {
  if (!items.length) return null;

  return (
    <div className="relative pl-5 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-px before:bg-[#E5E8ED]">
      {items.map((item) => (
        <div key={item._id} className="relative">
          <span className="absolute -left-[15px] top-2 w-2 h-2 rounded-full bg-[#6879A8] ring-2 ring-white" />
          <div className="p-3 rounded-md bg-white border border-[#E5E8ED]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserAvatar user={item.senderId} size="xs" showStatus={false} />
                <span className="text-xs font-semibold text-[#252B36]">
                  {item.senderId?.name}
                </span>
              </div>
              <span className="text-[11px] text-[#737D8C]">
                {formatDateShort(item.createdAt)} · {formatTime(item.createdAt)}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#252B36] leading-relaxed">{item.content}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
