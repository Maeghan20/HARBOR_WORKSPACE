import { RotateCcw } from 'lucide-react';

export default function SearchFilters({
  channels = [],
  members = [],
  filters,
  onChange,
  onReset,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 p-3 bg-white border border-[#E5E8ED] rounded-md">
      <div>
        <label className="block text-[10px] font-semibold uppercase tracking-wide text-[#737D8C] mb-1">
          Channel / DM
        </label>
        <select
          value={filters.channelId}
          onChange={(e) => onChange({ ...filters, channelId: e.target.value })}
          className="w-full px-2.5 py-1.5 text-xs rounded border border-[#E5E8ED] bg-[#F8F9FB] text-[#252B36]"
        >
          <option value="">All conversations</option>
          {channels.map((ch) => (
            <option key={ch._id} value={ch._id}>
              {ch.type === 'dm' || ch.type === 'group_dm' ? ch.name : `#${ch.name}`}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-[10px] font-semibold uppercase tracking-wide text-[#737D8C] mb-1">
          Sender
        </label>
        <select
          value={filters.senderId}
          onChange={(e) => onChange({ ...filters, senderId: e.target.value })}
          className="w-full px-2.5 py-1.5 text-xs rounded border border-[#E5E8ED] bg-[#F8F9FB] text-[#252B36]"
        >
          <option value="">Anyone</option>
          {members.map((m) => (
            <option key={m._id} value={m._id}>
              {m.name} {m.isExternal ? '(External)' : ''}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-[10px] font-semibold uppercase tracking-wide text-[#737D8C] mb-1">
          From Date
        </label>
        <input
          type="date"
          value={filters.startDate}
          onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
          className="w-full px-2.5 py-1.5 text-xs rounded border border-[#E5E8ED] bg-[#F8F9FB] text-[#252B36]"
        />
      </div>

      <div>
        <label className="block text-[10px] font-semibold uppercase tracking-wide text-[#737D8C] mb-1">
          To Date
        </label>
        <input
          type="date"
          value={filters.endDate}
          onChange={(e) => onChange({ ...filters, endDate: e.target.value })}
          className="w-full px-2.5 py-1.5 text-xs rounded border border-[#E5E8ED] bg-[#F8F9FB] text-[#252B36]"
        />
      </div>

      <div className="flex items-end">
        <button
          type="button"
          onClick={onReset}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-[#E5E8ED] text-[#737D8C] hover:text-[#252B36] hover:bg-[#F1F3F6]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset filters</span>
        </button>
      </div>
    </div>
  );
}
