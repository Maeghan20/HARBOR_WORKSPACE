import { useState, useEffect, useRef, useMemo, useContext, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search } from 'lucide-react';
import api from '../services/api';
import { WorkspaceContext } from '../context/WorkspaceContext';
import SearchBar from '../components/search/SearchBar';
import SearchFilters from '../components/search/SearchFilters';
import SearchResult from '../components/search/SearchResult';
import LoadingSkeleton from '../components/shared/LoadingSkeleton';
import EmptyState from '../components/shared/EmptyState';
import { SearchIllustration } from '../components/shared/Illustrations';

export default function SmartSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { activeWorkspaceId, channels, members } = useContext(WorkspaceContext);

  const [keyword, setKeyword] = useState(searchParams.get('q') || '');
  const [filters, setFilters] = useState({
    channelId: '',
    senderId: '',
    startDate: '',
    endDate: '',
  });
  const [groupedResults, setGroupedResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    if (qParam !== keyword) {
      setKeyword(qParam);
    }
  }, [searchParams]);

  const executeSearch = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/search', {
        params: {
          q: keyword,
          workspaceId: activeWorkspaceId || undefined,
          channelId: filters.channelId || undefined,
          senderId: filters.senderId || undefined,
          startDate: filters.startDate || undefined,
          endDate: filters.endDate || undefined,
        },
      });
      setGroupedResults(data.grouped || []);
      setTotal(data.total || 0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  }, [keyword, activeWorkspaceId, filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      executeSearch();
    }, 220);
    return () => clearTimeout(timer);
  }, [executeSearch]);

  const handleReset = () => {
    setKeyword('');
    setFilters({ channelId: '', senderId: '', startDate: '', endDate: '' });
    setSearchParams({});
  };

  const sortedGroups = useMemo(() => {
    return [...groupedResults].sort((a, b) => b.messages.length - a.messages.length);
  }, [groupedResults]);

  return (
    <div className="flex-1 overflow-y-auto bg-[#F4F6FA]">
      <div className="max-w-5xl mx-auto px-5 py-6 space-y-5">
        <div className="bg-white border border-[#A5F3FC] rounded-xl p-5 shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <SearchIllustration className="w-16 h-16 shrink-0" />
            <div>
              <h1 className="text-lg font-semibold text-[#1E2430]">Smart Search</h1>
              <p className="text-xs text-[#64748B] mt-1">
                Find past discussions across channels, threads, and direct messages, grouped by conversation.
              </p>
            </div>
          </div>

          <span className="hidden sm:inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200 shrink-0">
            {total} {total === 1 ? 'Match' : 'Matches'}
          </span>
        </div>

        <SearchBar
          ref={inputRef}
          value={keyword}
          onChange={(val) => {
            setKeyword(val);
            if (val) setSearchParams({ q: val });
            else setSearchParams({});
          }}
          onClear={() => {
            setKeyword('');
            setSearchParams({});
          }}
          onSubmit={executeSearch}
        />

        <SearchFilters
          channels={channels}
          members={members}
          filters={filters}
          onChange={setFilters}
          onReset={handleReset}
        />

        <div className="flex items-center justify-between text-xs text-[#64748B]">
          <span>
            Showing <strong className="text-[#1E2430]">{total}</strong>{' '}
            {total === 1 ? 'message' : 'messages'} across{' '}
            <strong className="text-[#1E2430]">{sortedGroups.length}</strong>{' '}
            {sortedGroups.length === 1 ? 'conversation' : 'conversations'}
          </span>
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : sortedGroups.length === 0 ? (
          <EmptyState
            illustration={SearchIllustration}
            title="No matching messages found"
            description="Try adjusting your keyword, selecting a different channel or sender, or widening the date range."
          />
        ) : (
          <div className="space-y-4">
            {sortedGroups.map((group) => (
              <SearchResult
                key={group.channel._id}
                group={group}
                keyword={keyword}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
