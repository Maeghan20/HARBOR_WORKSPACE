export function formatTime(dateInput) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDateShort(dateInput) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatRelativeDate(dateInput) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;

  return formatDateShort(date);
}

export function formatFileSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getDmPeer(channel, currentUserId) {
  if (!channel || channel.type !== 'dm') return null;
  return (channel.members || []).find((m) => m._id !== currentUserId) || channel.members?.[0] || null;
}

const CHANNEL_ACCENTS = [
  { bg: 'bg-[#EEF2FF]', text: 'text-[#4338CA]', border: 'border-[#C7D2FE]', dot: 'bg-[#5B6EE1]' },
  { bg: 'bg-[#ECFDF5]', text: 'text-[#047857]', border: 'border-[#A7F3D0]', dot: 'bg-[#10B981]' },
  { bg: 'bg-[#ECFEFF]', text: 'text-[#0E7490]', border: 'border-[#A5F3FC]', dot: 'bg-[#06B6D4]' },
  { bg: 'bg-[#FFFBEB]', text: 'text-[#B45309]', border: 'border-[#FDE68A]', dot: 'bg-[#F59E0B]' },
  { bg: 'bg-[#F5F3FF]', text: 'text-[#6D28D9]', border: 'border-[#DDD6FE]', dot: 'bg-[#8B5CF6]' },
  { bg: 'bg-[#FFF1F2]', text: 'text-[#BE123C]', border: 'border-[#FECDD3]', dot: 'bg-[#F43F5E]' },
];

export function getChannelAccent(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % CHANNEL_ACCENTS.length;
  }
  return CHANNEL_ACCENTS[Math.abs(hash) % CHANNEL_ACCENTS.length];
}

