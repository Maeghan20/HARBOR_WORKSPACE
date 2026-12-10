import { forwardRef } from 'react';
import { Search, X } from 'lucide-react';

const SearchBar = forwardRef(function SearchBar(
  { value, onChange, onClear, placeholder = 'Search messages across conversations...', onSubmit },
  ref
) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      className="relative flex items-center"
    >
      <Search className="w-4 h-4 text-[#737D8C] absolute left-3 pointer-events-none" />
      <input
        ref={ref}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-9 py-2 text-sm rounded-md border border-[#E5E8ED] bg-white text-[#252B36] placeholder-[#737D8C] focus:border-[#6879A8] focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          className="absolute right-2.5 p-1 rounded text-[#737D8C] hover:text-[#252B36]"
          aria-label="Clear search"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </form>
  );
});

export default SearchBar;
