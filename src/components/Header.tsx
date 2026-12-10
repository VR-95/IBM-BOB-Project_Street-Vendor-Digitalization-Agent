import { History, Layers, LogIn, LogOut } from 'lucide-react';
import type { HealthResponse } from '../types/kit';
import type { GmailUser } from '../lib/firebaseAuth';

interface HeaderProps {
  historyCount: number;
  historyOpen: boolean;
  health: HealthResponse | null;
  user: GmailUser | null;
  onToggleHistory: () => void;
  onSignInClick: () => void;
  onSignOutClick: () => void;
}

export function Header({
  historyCount,
  historyOpen,
  health,
  user,
  onToggleHistory,
  onSignInClick,
  onSignOutClick,
}: HeaderProps) {
  const isLiveIbm = Boolean(
    health?.services.watsonx.reachable && health?.services.cloudant.reachable
  );

  const userInitial = (user?.displayName || user?.email || 'G').charAt(0).toUpperCase();

  return (
    <header className="no-print sticky top-0 z-30 bg-[#0F1E36] text-white border-b border-[#1E3354]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-5">
        {/* Zone 1: Architectural Brand Lockup */}
        <a
          href="#top"
          className="flex items-center gap-2 text-white hover:text-[#E2ECFA] transition-colors min-w-0 flex-1 lg:flex-initial"
        >
          <span className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-display font-bold text-sm sm:text-base lg:text-lg tracking-tight truncate">
            Street Vendor Digitalization Agent
          </span>
        </a>

        {/* Zone 2: Requested IBM Granite & Cloudant status badge */}
        <div
          className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/8 border border-white/15 text-xs font-medium text-[#DBEAFE] whitespace-nowrap shrink-0"
          aria-label="Powered by IBM Granite and Cloudant"
        >
          <span>Powered by IBM Granite &amp; Cloudant</span>
          {isLiveIbm && (
            <>
              <span className="text-white/35" aria-hidden="true">
                |
              </span>
              <span className="font-mono text-[11px] text-[#86EFAC]">Connected</span>
            </>
          )}
        </div>

        {/* Zone 3: Saved History Drawer toggle + Gmail Account */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleHistory}
            aria-expanded={historyOpen}
            aria-controls="saved-history-drawer"
            aria-label={`Toggle Saved History (${historyCount} saved kits)`}
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[42px] px-2.5 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white bg-white/10 border border-white/18 hover:bg-white/18 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <History className="w-4 h-4 text-[#93C5FD] shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Saved History</span>
            <span className="sm:hidden">History</span>
            <span className="font-mono text-xs tabular-nums text-[#BFDBFE]">
              ({historyCount})
            </span>
          </button>

          {user ? (
            <div className="flex items-center gap-1.5 pl-1.5 pr-1 py-1 rounded-lg bg-white/8 border border-white/15 shrink-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-md object-cover shrink-0 border border-white/20"
                />
              ) : (
                <span className="w-7 h-7 rounded-md bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {userInitial}
                </span>
              )}
              <span
                className="hidden md:inline max-w-[140px] truncate text-xs font-medium text-[#E2ECFA]"
                title={user.email}
              >
                {user.email || user.displayName}
              </span>
              <button
                type="button"
                onClick={onSignOutClick}
                aria-label="Sign out of Gmail account"
                title="Sign out"
                data-testid="header-signout-button"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md text-[#CBD5E1] hover:text-white hover:bg-white/15 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignInClick}
              aria-label="Sign in with Gmail"
              data-testid="header-signin-button"
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-2.5 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold text-[#0F1E36] bg-white hover:bg-[#E2ECFA] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Gmail Login</span>
              <span className="sm:hidden">Login</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
