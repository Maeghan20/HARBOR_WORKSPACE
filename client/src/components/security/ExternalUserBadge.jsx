import { Globe } from 'lucide-react';

export default function ExternalUserBadge({ organization, compact = false }) {
  return (
    <span
      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#FEF6E6] text-[#9A6B16] border border-[#F3DFB5] shrink-0"
      title={organization ? `External collaborator (${organization})` : 'External organisation member'}
    >
      <Globe className="w-2.5 h-2.5" />
      <span>{compact ? 'External' : organization ? `External · ${organization}` : 'External'}</span>
    </span>
  );
}
