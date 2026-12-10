import { ThumbsUp, CheckCircle2, Eye, Bookmark, Lightbulb, Heart } from 'lucide-react';

export const REACTION_OPTIONS = [
  {
    key: 'thumbsup',
    label: 'Acknowledge',
    Icon: ThumbsUp,
    color: 'text-sky-600',
    activeBg: 'bg-sky-50 border-sky-200 text-sky-700',
  },
  {
    key: 'check',
    label: 'Approved',
    Icon: CheckCircle2,
    color: 'text-emerald-600',
    activeBg: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  },
  {
    key: 'eyes',
    label: 'Reviewing',
    Icon: Eye,
    color: 'text-indigo-600',
    activeBg: 'bg-indigo-50 border-indigo-200 text-indigo-700',
  },
  {
    key: 'bookmark',
    label: 'Important',
    Icon: Bookmark,
    color: 'text-amber-600',
    activeBg: 'bg-amber-50 border-amber-200 text-amber-700',
  },
  {
    key: 'lightbulb',
    label: 'Idea',
    Icon: Lightbulb,
    color: 'text-violet-600',
    activeBg: 'bg-violet-50 border-violet-200 text-violet-700',
  },
  {
    key: 'heart',
    label: 'Thanks',
    Icon: Heart,
    color: 'text-rose-600',
    activeBg: 'bg-rose-50 border-rose-200 text-rose-700',
  },
];

export function getReactionStyle(reactionKey) {
  return REACTION_OPTIONS.find((r) => r.key === reactionKey) || REACTION_OPTIONS[0];
}

export function ReactionIcon({ reactionKey, className = 'w-3.5 h-3.5' }) {
  const found = getReactionStyle(reactionKey);
  const Icon = found.Icon;
  return <Icon className={`${className} ${found.color}`} />;
}

export default function ReactionPicker({ onSelect }) {
  return (
    <div className="inline-flex items-center gap-0.5 p-1 bg-white border border-[#E2E6EF] rounded-lg shadow-md">
      {REACTION_OPTIONS.map(({ key, label, Icon, color }) => (
        <button
          key={key}
          type="button"
          onClick={() => onSelect(key)}
          title={label}
          className="p-1.5 rounded-md hover:bg-[#F4F6FA] transition-colors"
        >
          <Icon className={`w-3.5 h-3.5 ${color}`} />
        </button>
      ))}
    </div>
  );
}
