import { useState } from 'react';
import { ExternalLink, ShieldAlert } from 'lucide-react';
import SecurityWarning from './SecurityWarning';
import { useAuth } from '../../hooks/useAuth';

export default function LinkPreview({ link }) {
  const { user } = useAuth();
  const [warningOpen, setWarningOpen] = useState(false);

  if (!link) return null;

  const warnEnabled = user?.notificationPreferences?.externalLinkWarnings !== false;

  const handleClick = (e) => {
    if (link.isExternal && warnEnabled) {
      e.preventDefault();
      setWarningOpen(true);
    }
  };

  return (
    <>
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className={`mt-1.5 flex items-center justify-between gap-3 px-3 py-2 rounded-lg border transition-colors max-w-md group ${
          link.isExternal
            ? 'border-amber-200 bg-amber-50/50 hover:bg-amber-50'
            : 'border-[#E2E6EF] bg-[#F8FAFC] hover:bg-[#F1F5F9]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-8 h-8 rounded-md border flex items-center justify-center shrink-0 ${
              link.isExternal
                ? 'bg-amber-100/70 border-amber-200 text-amber-700'
                : 'bg-white border-[#E2E6EF] text-[#5B6EE1]'
            }`}
          >
            {link.isExternal ? (
              <ShieldAlert className="w-4 h-4" />
            ) : (
              <ExternalLink className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-[#1E2430] truncate">{link.domain}</span>
              {link.isExternal && (
                <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-200">
                  External link
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#64748B] truncate">{link.url}</p>
          </div>
        </div>
        <ExternalLink className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#1E2430] shrink-0" />
      </a>

      <SecurityWarning
        isOpen={warningOpen}
        onClose={() => setWarningOpen(false)}
        link={link}
      />
    </>
  );
}
