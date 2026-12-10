import { useState } from 'react';
import { Clock } from 'lucide-react';
import Modal from '../shared/Modal';

export default function SnoozeModal({ isOpen, onClose, onConfirm, itemTitle }) {
  const [customDate, setCustomDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    tomorrow.setHours(9, 0, 0, 0);
    return new Date(tomorrow.getTime() - tomorrow.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  });

  const handlePreset = (hours) => {
    const target = new Date(Date.now() + hours * 60 * 60 * 1000);
    onConfirm(target.toISOString());
  };

  const handleTomorrowMorning = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    onConfirm(d.toISOString());
  };

  const handleNextMonday = () => {
    const d = new Date();
    const day = d.getDay();
    const diff = day === 0 ? 1 : 8 - day;
    d.setDate(d.getDate() + diff);
    d.setHours(9, 0, 0, 0);
    onConfirm(d.toISOString());
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Snooze Focus Item"
      subtitle={itemTitle ? `Defer "${itemTitle}" until you are ready` : 'Choose when this item should return to your active queue.'}
      maxWidth="max-w-sm"
    >
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-1.5">
          <button
            type="button"
            onClick={() => handlePreset(2)}
            className="flex items-center justify-between px-3 py-2 text-xs font-medium rounded-md border border-[#E5E8ED] hover:bg-[#F1F3F6] text-[#252B36]"
          >
            <span className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-[#6879A8]" />
              In 2 hours
            </span>
            <span className="text-[#737D8C]">Later today</span>
          </button>

          <button
            type="button"
            onClick={handleTomorrowMorning}
            className="flex items-center justify-between px-3 py-2 text-xs font-medium rounded-md border border-[#E5E8ED] hover:bg-[#F1F3F6] text-[#252B36]"
          >
            <span className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-[#6879A8]" />
              Tomorrow morning
            </span>
            <span className="text-[#737D8C]">09:00</span>
          </button>

          <button
            type="button"
            onClick={handleNextMonday}
            className="flex items-center justify-between px-3 py-2 text-xs font-medium rounded-md border border-[#E5E8ED] hover:bg-[#F1F3F6] text-[#252B36]"
          >
            <span className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-[#6879A8]" />
              Next Monday
            </span>
            <span className="text-[#737D8C]">09:00</span>
          </button>
        </div>

        <div className="pt-2 border-t border-[#E5E8ED]">
          <label className="block text-[11px] font-medium text-[#737D8C] mb-1.5">
            Custom date and time
          </label>
          <div className="flex gap-2">
            <input
              type="datetime-local"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              className="flex-1 px-2.5 py-1.5 text-xs rounded-md border border-[#E5E8ED] bg-white text-[#252B36]"
            />
            <button
              type="button"
              onClick={() => customDate && onConfirm(new Date(customDate).toISOString())}
              className="px-3 py-1.5 text-xs font-medium rounded-md bg-[#6879A8] hover:bg-[#586999] text-white"
            >
              Snooze
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
