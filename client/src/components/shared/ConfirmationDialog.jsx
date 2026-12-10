import Modal from './Modal';

export default function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  destructive = false,
  loading = false,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-sm">
      <p className="text-xs text-[#737D8C] leading-relaxed">{message}</p>
      <div className="flex items-center justify-end gap-2 mt-5">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#E5E8ED] text-[#252B36] hover:bg-[#F1F3F6]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className={`px-3 py-1.5 text-xs font-medium rounded-md text-white transition-colors ${
            destructive
              ? 'bg-[#B53D3D] hover:bg-[#9E3333]'
              : 'bg-[#6879A8] hover:bg-[#586999]'
          } disabled:opacity-60`}
        >
          {loading ? 'Working...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
