import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, Bookmark, ShieldCheck, Bell } from 'lucide-react';

export default function TopBar({
  onToggleMobileNav,
  workspaceName,
  focusPendingCount = 0,
  unreadNotificationsCount = 0,
}) {
  const [quickSearch, setQuickSearch] = useState('');
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleShortcut = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = quickSearch.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
    setQuickSearch('');
  };

  return (
    <header className="h-13 shrink-0 bg-white border-b border-[#E2E6EF] px-4 py-2 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleMobileNav}
          className="md:hidden p-1.5 rounded-md text-[#64748B] hover:text-[#1E2430] hover:bg-[#F4F6FA]"
          aria-label="Open workspace navigation"
        >
          <Menu className="w-4 h-4" />
        </button>

        {workspaceName && (
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5B6EE1]" />
            {workspaceName}
          </span>
        )}
      </div>

      <form onSubmit={handleSearchSubmit} className="flex-1 max-w-lg relative">
        <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={searchInputRef}
          type="text"
          value={quickSearch}
          onChange={(e) => setQuickSearch(e.target.value)}
          placeholder="Search messages, decisions, or teammates..."
          className="w-full pl-8 pr-14 py-1.5 text-xs rounded-lg border border-[#E2E6EF] bg-[#F4F6FA] text-[#1E2430] placeholder-[#64748B] focus:bg-white focus:border-[#5B6EE1] focus:outline-none transition-colors"
        />
        <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium text-[#64748B] bg-white border border-[#E2E6EF] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
          Ctrl+K
        </kbd>
      </form>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate('/activity')}
          title="Activity Feed"
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#E2E6EF] bg-white text-[#1E2430] hover:bg-[#F4F6FA] transition-colors"
        >
          <Bell className="w-3.5 h-3.5 text-rose-500" />
          {unreadNotificationsCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-50 text-rose-700 font-semibold border border-rose-200">
              {unreadNotificationsCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => navigate('/focus')}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#C7D2FE] bg-[#EEF2FF] text-[#4338CA] hover:bg-[#E0E7FF] transition-colors"
        >
          <Bookmark className="w-3.5 h-3.5 text-[#5B6EE1]" />
          <span className="hidden sm:inline">Focus</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white text-[#4338CA] font-semibold">
            {focusPendingCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/security')}
          title="Security Centre"
          className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100/70 transition-colors"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
          <span>Security</span>
        </button>
      </div>
    </header>
  );
}
