const PRIORITY_STYLES = {
  High: 'bg-[#FDF0F0] text-[#B53D3D] border-[#F2CACA]',
  Medium: 'bg-[#FEF6E6] text-[#9A6B16] border-[#F3DFB5]',
  Low: 'bg-[#F1F3F6] text-[#737D8C] border-[#E5E8ED]',
};

export default function PrioritySelector({ value = 'Medium', onChange, disabled = false }) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Priority level"
      className={`text-[11px] font-medium px-2 py-1 rounded border cursor-pointer focus:outline-none ${
        PRIORITY_STYLES[value] || PRIORITY_STYLES.Medium
      }`}
    >
      <option value="High">High Priority</option>
      <option value="Medium">Medium Priority</option>
      <option value="Low">Low Priority</option>
    </select>
  );
}
