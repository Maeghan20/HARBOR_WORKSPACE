import { ShieldAlert, ExternalLink } from 'lucide-react';
import Modal from '../shared/Modal';

export default function SecurityWarning({ isOpen, onClose, link }) {
  if (!link) return null;

  const handleProceed = () => {
    window.open(link.url, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Leaving Harbor Workspace"
      subtitle="External links require caution before opening."
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-3 rounded-md bg-[#FEF6E6] border border-[#F3DFB5]">
          <ShieldAlert className="w-4 h-4 text-[#9A6B16] shrink-0 mt-0.5" />
          <div className="text-xs text-[#252B36] leading-relaxed">
            <p className="font-medium text-[#9A6B16]">Verify the destination domain</p>
            <p className="mt-0.5 text-[#737D8C]">
              Harbor does not inspect external websites. Only proceed if you recognise the sender and trust this domain.
            </p>
          </div>
        </div>

        <div className="p-3 rounded-md bg-[#F8F9FB] border border-[#E5E8ED] space-y-1">
          <div className="text-[11px] font-medium text-[#737D8C] uppercase tracking-wide">
            Destination Domain
          </div>
          <div className="text-sm font-semibold text-[#252B36]">{link.domain}</div>
          <div className="text-xs text-[#737D8C] break-all">{link.url}</div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium rounded-md border border-[#E5E8ED] text-[#252B36] hover:bg-[#F1F3F6]"
          >
            Stay in Harbor
          </button>
          <button
            type="button"
            onClick={handleProceed}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md bg-[#6879A8] hover:bg-[#586999] text-white"
          >
            <span>Continue to site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </Modal>
  );
}
