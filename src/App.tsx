import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Header } from './components/Header';
import { VendorInputForm } from './components/VendorInputForm';
import { StarterKitDashboard } from './components/StarterKitDashboard';
import { HistoryDrawer } from './components/HistoryDrawer';
import { GmailLoginScreen } from './components/GmailLoginScreen';
import {
  getAuthIdToken,
  signOutGmail,
  subscribeToAuthChanges,
  type GmailUser,
} from './lib/firebaseAuth';
import type { HealthResponse, LanguageOption, SavedStarterKitRecord } from './types/kit';

function isAutostartEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const [user, setUser] = useState<GmailUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guestMode, setGuestMode] = useState<boolean>(() => isAutostartEnabled());

  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState<LanguageOption>('English');
  const [validationError, setValidationError] = useState<string | null>(null);

  const [activeRecord, setActiveRecord] = useState<SavedStarterKitRecord | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyKits, setHistoryKits] = useState<SavedStarterKitRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    let resolved = false;
    const unsubscribe = subscribeToAuthChanges((nextUser) => {
      resolved = true;
      setUser(nextUser);
      setAuthReady(true);
    });

    // Safety timeout so UI never blocks if Firebase auth init is slow offline
    const fallbackTimer = window.setTimeout(() => {
      if (!resolved) {
        setAuthReady(true);
      }
    }, 1500);

    return () => {
      window.clearTimeout(fallbackTimer);
      unsubscribe();
    };
  }, []);

  const buildAuthHeaders = useCallback(async (extra?: Record<string, string>) => {
    const headers: Record<string, string> = { ...(extra ?? {}) };
    const token = await getAuthIdToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }, []);

  const fetchHealth = useCallback(async () => {
    try {
      const response = await fetch('/api/health');
      if (!response.ok) return;
      const data = (await response.json()) as HealthResponse;
      if (data && data.services) {
        setHealth(data);
      }
    } catch {
      // Non-blocking health check
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const headers = await buildAuthHeaders();
      const response = await fetch('/api/kits', { headers });
      if (!response.ok) {
        throw new Error('Failed to load history');
      }
      const data = (await response.json()) as { kits?: SavedStarterKitRecord[] };
      if (Array.isArray(data.kits)) {
        setHistoryKits(data.kits);
      }
    } catch {
      // Keep existing history if refresh fails temporarily
    } finally {
      setHistoryLoading(false);
    }
  }, [buildAuthHeaders]);

  const showWorkbench = Boolean(user || guestMode);

  useEffect(() => {
    if (!authReady || !showWorkbench) return;
    fetchHistory();
    fetchHealth();
  }, [authReady, showWorkbench, user?.uid, fetchHistory, fetchHealth]);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (validationError && value.trim().length >= 3) {
      setValidationError(null);
    }
  };

  const handleGenerateKit = async (
    queryOverride?: string,
    languageOverride?: LanguageOption
  ) => {
    const trimmedQuery = (queryOverride ?? query).trim();
    const chosenLanguage = languageOverride ?? language;

    if (trimmedQuery.length < 3) {
      setValidationError('Please describe your stall or business (at least 3 characters).');
      return;
    }

    setValidationError(null);
    setGenerationError(null);
    setIsGenerating(true);

    try {
      const headers = await buildAuthHeaders({ 'Content-Type': 'application/json' });
      const response = await fetch('/api/generate-kit', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          query: trimmedQuery,
          language: chosenLanguage,
        }),
      });

      const payload = (await response.json()) as {
        record?: SavedStarterKitRecord;
        error?: string;
      };

      if (!response.ok || !payload.record) {
        throw new Error(payload.error || 'Could not generate starter kit right now.');
      }

      const newRecord = payload.record;
      setActiveRecord(newRecord);
      setHistoryKits((prev) => {
        const filtered = prev.filter((item) => item.id !== newRecord.id);
        return [newRecord, ...filtered].slice(0, 10);
      });
      fetchHealth();
      window.requestAnimationFrame(() => {
        document
          .getElementById('starter-kit-dashboard')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } catch (err) {
      setGenerationError(
        err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectSavedKit = (record: SavedStarterKitRecord) => {
    setActiveRecord(record);
    setQuery(record.query);
    setLanguage(record.language);
    setValidationError(null);
    setGenerationError(null);
  };

  const handleSignOut = async () => {
    try {
      await signOutGmail();
    } catch {
      // Ignore transient sign-out error and reset UI state
    }
    setUser(null);
    setGuestMode(false);
    setHistoryOpen(false);
    setActiveRecord(null);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F2F4F8] text-[#0F172A] gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-[#2563EB]" aria-hidden="true" />
        <p className="text-sm font-medium text-[#475569]">Loading Street Vendor Agent...</p>
      </div>
    );
  }

  if (!showWorkbench) {
    return (
      <GmailLoginScreen
        onSignedIn={(signedInUser) => {
          setUser(signedInUser);
          setGuestMode(false);
        }}
        onContinueGuest={() => setGuestMode(true)}
      />
    );
  }

  const syncedCount =
    health?.services.cloudant.reachable && typeof health.services.cloudant.docCount === 'number'
      ? health.services.cloudant.docCount
      : historyKits.length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F4F8] text-[#0F172A]">
      <Header
        historyCount={historyKits.length}
        historyOpen={historyOpen}
        health={health}
        user={user}
        onToggleHistory={() => setHistoryOpen((prev) => !prev)}
        onSignInClick={() => setGuestMode(false)}
        onSignOutClick={handleSignOut}
      />

      <main className="flex-1">
        <VendorInputForm
          query={query}
          language={language}
          isGenerating={isGenerating}
          validationError={validationError}
          onQueryChange={handleQueryChange}
          onLanguageChange={setLanguage}
          onSubmit={handleGenerateKit}
        />

        <StarterKitDashboard
          record={activeRecord}
          isGenerating={isGenerating}
          error={generationError}
          onRetry={() => handleGenerateKit()}
        />
      </main>

      <footer className="no-print border-t border-[#D8DEE6] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
          <span>
            Street Vendor Digitalization Agent &middot; PM SVANidhi, UPI &amp; ONDC Assistant
          </span>
          <div
            className="flex flex-wrap items-center justify-center sm:justify-end gap-x-2.5 gap-y-1 font-mono text-[11px] text-[#475569] tabular-nums"
            data-testid="footer-ibm-status"
          >
            <span>
              IBM watsonx.ai:{' '}
              {health?.services.watsonx.reachable ? 'Granite Live' : 'RAG Local'}
            </span>
            <span aria-hidden="true">&middot;</span>
            <span>
              IBM Cloudant:{' '}
              {health?.services.cloudant.reachable
                ? `${syncedCount} ${syncedCount === 1 ? 'Doc' : 'Docs'} Synced`
                : `${historyKits.length} Local`}
            </span>
          </div>
        </div>
      </footer>

      <HistoryDrawer
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        kits={historyKits}
        activeKitId={activeRecord?.id ?? null}
        loading={historyLoading}
        onSelectKit={handleSelectSavedKit}
        onRefresh={fetchHistory}
      />
    </div>
  );
}
