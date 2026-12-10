import { useState } from 'react';
import { AlertCircle, ArrowRight, Layers, Loader2, ShieldCheck } from 'lucide-react';
import { signInWithGmail, type GmailUser } from '../lib/firebaseAuth';
import { VendorShowcaseCarousel } from './VendorShowcaseCarousel';

interface GmailLoginScreenProps {
  onSignedIn: (user: GmailUser) => void;
  onContinueGuest: () => void;
}

export function GmailLoginScreen({ onSignedIn, onContinueGuest }: GmailLoginScreenProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    setSigningIn(true);
    try {
      const user = await signInWithGmail();
      onSignedIn(user);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete Gmail sign-in right now. Please try again.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F4F8] text-[#0F172A]">
      {/* Consistent deep-navy top bar */}
      <header className="bg-[#0F1E36] text-white border-b border-[#1E3354]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-display font-bold text-sm sm:text-base lg:text-lg tracking-tight truncate">
              Street Vendor Digitalization Agent
            </span>
          </div>

          <span className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-md bg-white/8 border border-white/15 text-xs font-medium text-[#DBEAFE] whitespace-nowrap shrink-0">
            Powered by IBM Granite &amp; Cloudant
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center py-8 sm:py-12">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left column: Gmail Sign-In card */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="bg-white rounded-xl border border-[#D8DEE6] shadow-[0_1px_3px_rgba(15,23,42,0.06)] p-6 sm:p-8 lg:p-10">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">
                  Vendor Workspace Sign In
                </p>
                <h1 className="font-display font-bold text-2xl sm:text-3xl lg:text-[34px] text-[#0F172A] tracking-tight leading-[1.15] mt-2">
                  Sign in with Gmail to save your stall starter kits
                </h1>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed mt-3">
                  Generate tailored UPI QR guides, PM SVANidhi loan checklists, Google Business
                  profiles, and vernacular promos in 12 Indian languages — synced directly to IBM
                  Cloudant under your Gmail account.
                </p>

                {error && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 px-4 py-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="mt-7 space-y-3">
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={signingIn}
                    data-testid="gmail-signin-button"
                    className="w-full inline-flex items-center justify-center gap-3 min-h-[52px] px-5 py-3 rounded-lg bg-[#0F1E36] hover:bg-[#193056] text-white font-semibold text-base shadow-sm transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                  >
                    {signingIn ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin shrink-0" aria-hidden="true" />
                        <span>Connecting to Google...</span>
                      </>
                    ) : (
                      <>
                        <span className="w-6 h-6 rounded bg-white flex items-center justify-center shrink-0">
                          <svg
                            viewBox="0 0 24 24"
                            className="w-4 h-4"
                            aria-hidden="true"
                          >
                            <path
                              fill="#4285F4"
                              d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                            />
                            <path
                              fill="#34A853"
                              d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                            />
                            <path
                              fill="#FBBC05"
                              d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
                            />
                            <path
                              fill="#EA4335"
                              d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                            />
                          </svg>
                        </span>
                        <span>Sign in with Google (Gmail)</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onContinueGuest}
                    disabled={signingIn}
                    data-testid="continue-guest-button"
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-lg bg-[#F8FAFC] hover:bg-[#EEF2F7] text-[#334155] border border-[#CBD5E1] font-medium text-sm transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                  >
                    <span>Continue without signing in</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-6 pt-5 border-t border-[#E2E8F0] flex items-start gap-2.5 text-xs text-[#64748B]">
                  <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Uses secure Google Sign-In. We only verify your Gmail identity to tag your
                    saved vendor starter kits in IBM Cloudant.
                  </span>
                </div>
              </div>
            </div>

            {/* Right column: Cycling Indian street vendor showcase */}
            <div className="lg:col-span-6 flex">
              <VendorShowcaseCarousel />
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#D8DEE6] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
          <span>
            Street Vendor Digitalization Agent &middot; PM SVANidhi, UPI &amp; ONDC Assistant
          </span>
          <span className="font-mono text-[11px] text-[#475569]">
            IBM watsonx.ai Granite &middot; IBM Cloudant Sync
          </span>
        </div>
      </footer>
    </div>
  );
}
