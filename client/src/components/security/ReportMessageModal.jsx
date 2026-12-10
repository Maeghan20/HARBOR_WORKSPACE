import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Modal from '../shared/Modal';
import api from '../../services/api';

const REASONS = [
  'Suspicious Link',
  'Unverified External Sender',
  'Unexpected File Attachment',
  'Sensitive Information Request',
  'Other',
];

export default function ReportMessageModal({ isOpen, onClose, message, onReported }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [flaggedUrl, setFlaggedUrl] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && message) {
      setReason(message.senderId?.isExternal ? 'Unverified External Sender' : REASONS[0]);
      setFlaggedUrl(message.links?.[0]?.url || '');
      setDescription('');
    }
  }, [isOpen, message]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message?._id) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/security/reports', {
        messageId: message._id,
        reason,
        flaggedUrl,
        description,
      });
      toast.success('Security report submitted to Security Centre');
      onReported?.(data.report);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Report Message for Review"
      subtitle="Flag suspicious links, unexpected requests, or unverified external activity."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {message && (
          <div className="p-3 rounded-md bg-[#F8F9FB] border border-[#E5E8ED] text-xs">
            <div className="font-medium text-[#252B36]">
              From {message.senderId?.name || 'Member'}
            </div>
            <p className="text-[#737D8C] mt-1 line-clamp-3">{message.content}</p>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-[#252B36] mb-1">Reason</label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-md border border-[#E5E8ED] bg-white text-[#252B36]"
          >
            {REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#252B36] mb-1">
            Flagged URL (optional)
          </label>
          <input
            type="text"
            value={flaggedUrl}
            onChange={(e) => setFlaggedUrl(e.target.value)}
            placeholder="https://..."
            className="w-full px-3 py-2 text-xs rounded-md border border-[#E5E8ED] bg-white text-[#252B36]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#252B36] mb-1">
            Context / Notes
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe why this message or link needs caution..."
            className="w-full px-3 py-2 text-xs rounded-md border border-[#E5E8ED] bg-white text-[#252B36]"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium rounded-md border border-[#E5E8ED] text-[#252B36] hover:bg-[#F1F3F6]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-3.5 py-1.5 text-xs font-medium rounded-md bg-[#B53D3D] hover:bg-[#9E3333] text-white disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
