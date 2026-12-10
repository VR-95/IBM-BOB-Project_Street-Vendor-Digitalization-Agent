import { useEffect, useMemo, useState } from 'react';
import { Clock, RefreshCw, Search, X } from 'lucide-react';
import type { SavedStarterKitRecord } from '../types/kit';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  kits: SavedStarterKitRecord[];
  activeKitId: string | null;
  loading: boolean;
  onSelectKit: (record: SavedStarterKitRecord) => void;
  onRefresh: () => void;
}

function formatShortTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return 'Recent';
  }
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function HistoryDrawer({
  isOpen,
  onClose,
  kits,
  activeKitId,
  loading,
  onSelectKit,
  onRefresh,
}: HistoryDrawerProps) {
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredKits = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return kits;
    return kits.filter((item) => {
      const haystack = [
        item.kit.business_profile.suggested_shop_name,
        item.kit.vendor_summary.location,
        item.kit.vendor_summary.business_type,
        item.language,
        item.query,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [kits, searchTerm]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-drawer-title"
      id="saved-history-drawer"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#091220]/50 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer surface */}
      <aside className="relative z-10 w-full max-w-md bg-white h-full border-l border-[#D8DEE6] flex flex-col shadow-2xl">
        <div className="px-5 py-4 bg-[#0F1E36] text-white flex items-center justify-between gap-3">
          <div>
            <h2
              id="history-drawer-title"
              className="font-display font-bold text-base sm:text-lg text-white"
            >
              Saved Starter Kits
            </h2>
            <p className="text-xs text-[#BFDBFE] mt-0.5">
              Recent vendor dossiers in IBM Cloudant
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh saved history"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[#DBEAFE] hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close saved history drawer"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[#DBEAFE] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Live client-side search filter */}
        <div className="px-4 py-3 border-b border-[#E5E9F0] bg-[#F8FAFC]">
          <label htmlFor="history-search-input" className="sr-only">
            Filter saved starter kits
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="history-search-input"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by shop, city, or language..."
              className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#1D3557] focus:outline-none focus:ring-2 focus:ring-[#1D3557]/15"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#E5E9F0]">
          {loading && kits.length === 0 ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-2 animate-pulse">
                  <div className="h-4 bg-[#E2E8F0] rounded w-3/4" />
                  <div className="h-3 bg-[#EEF2F6] rounded w-full" />
                  <div className="h-3 bg-[#EEF2F6] rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredKits.length === 0 ? (
            <div className="p-8 text-center">
              <Clock className="w-8 h-8 text-[#94A3B8] mx-auto mb-3" aria-hidden="true" />
              <p className="font-semibold text-sm text-[#0F172A]">
                {kits.length === 0 ? 'No starter kits saved yet' : 'No matching kits found'}
              </p>
              <p className="text-sm text-[#475569] mt-1">
                {kits.length === 0
                  ? 'Describe a street stall or tap a sample prompt to create your first digital kit.'
                  : 'Try clearing your search filter to see all recent kits.'}
              </p>
            </div>
          ) : (
            filteredKits.map((item) => {
              const isActive = item.id === activeKitId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectKit(item);
                    onClose();
                  }}
                  className={`w-full text-left px-5 py-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1D3557] ${
                    isActive ? 'bg-[#EDF3FB]' : 'bg-white hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold text-sm text-[#0F172A] leading-snug">
                      {item.kit.business_profile.suggested_shop_name}
                    </p>
                    {isActive && (
                      <span className="text-xs font-semibold text-[#1D3557] shrink-0">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#475569] mt-1 line-clamp-2">
                    &ldquo;{item.query}&rdquo;
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B] mt-2 font-mono tabular-nums">
                    <span>{item.kit.vendor_summary.location}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span>{item.language}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span>{formatShortTimestamp(item.createdAt)}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
