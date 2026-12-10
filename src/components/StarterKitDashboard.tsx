import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Landmark,
  MapPin,
  Megaphone,
  Printer,
  QrCode,
  Store,
  TrendingUp,
} from 'lucide-react';
import type { SavedStarterKitRecord } from '../types/kit';
import { downloadStarterKitTxt, formatStarterKitText } from '../utils/kitExport';
import { CopyButton } from './CopyButton';

type SectionFilter = 'all' | 'identity' | 'payments' | 'growth';

const FILTER_TABS: Array<{ id: SectionFilter; label: string }> = [
  { id: 'all', label: 'All Sections (6)' },
  { id: 'identity', label: 'Identity & Promo' },
  { id: 'payments', label: 'Payments & SEO' },
  { id: 'growth', label: 'Growth & Schemes' },
];

interface StarterKitDashboardProps {
  record: SavedStarterKitRecord | null;
  isGenerating: boolean;
  error: string | null;
  onRetry: () => void;
}

export function StarterKitDashboard({
  record,
  isGenerating,
  error,
  onRetry,
}: StarterKitDashboardProps) {
  const [activeFilter, setActiveFilter] = useState<SectionFilter>('all');
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [provenanceOpen, setProvenanceOpen] = useState(false);

  // Reset checklist and filter when switching to a different starter kit
  useEffect(() => {
    setCheckedSteps({});
    setActiveFilter('all');
    setProvenanceOpen(false);
  }, [record?.id]);

  if (isGenerating) {
    return (
      <section
        aria-label="Generating digital starter kit"
        aria-busy="true"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16"
      >
        <div className="bg-[#0F1E36] rounded-xl p-6 mb-6 animate-pulse">
          <div className="h-4 bg-white/15 rounded w-56" />
          <div className="h-7 bg-white/20 rounded w-80 mt-3" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {[5, 7, 6, 6, 5, 7].map((span, idx) => (
            <div
              key={idx}
              className={`${
                span === 5
                  ? 'lg:col-span-5'
                  : span === 7
                    ? 'lg:col-span-7'
                    : 'lg:col-span-6'
              } bg-white border border-[#D8DEE6] rounded-xl p-6 space-y-4 animate-pulse`}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#E2E8F0]" />
                <div className="h-5 bg-[#E2E8F0] rounded w-44" />
              </div>
              <div className="space-y-2.5 pt-2">
                <div className="h-3.5 bg-[#EEF2F6] rounded w-full" />
                <div className="h-3.5 bg-[#EEF2F6] rounded w-11/12" />
                <div className="h-3.5 bg-[#EEF2F6] rounded w-4/5" />
                <div className="h-3.5 bg-[#EEF2F6] rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section role="alert" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-white border border-[#FCA5A5] rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-lg text-[#991B1B]">
              Could not generate starter kit
            </h2>
            <p className="text-sm text-[#475569] mt-1">{error}</p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0F1E36] text-white text-sm font-semibold hover:bg-[#193052] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Try Again
          </button>
        </div>
      </section>
    );
  }

  if (!record) {
    return (
      <section
        aria-labelledby="empty-dashboard-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16"
      >
        <div className="bg-white border border-[#D8DEE6] rounded-xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-5 border-b border-[#E5E9F0]">
            <div>
              <h2
                id="empty-dashboard-heading"
                className="font-display font-bold text-lg sm:text-xl text-[#0F172A]"
              >
                6-Module Digital Onboarding Dossier
              </h2>
              <p className="text-sm text-[#475569] mt-1 max-w-2xl">
                Every generated kit outputs structured, field-ready operational modules tailored to
                the vendor&rsquo;s stall, city hub, and preferred language.
              </p>
            </div>
            <span className="text-xs font-mono text-[#64748B] whitespace-nowrap">
              RAG-Grounded &middot; Print &amp; Export Ready
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
            <div>
              <p className="font-mono text-xs font-semibold text-[#1D3557]">01 &ndash; 02</p>
              <p className="font-display font-semibold text-base text-[#0F172A] mt-1">
                Identity &amp; Zero-MDR UPI Setup
              </p>
              <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
                Google Business Profile bio, WhatsApp About copy, and an interactive step-by-step
                QR setup checklist for GPay, PhonePe, and Paytm.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-[#1D3557]">03 &ndash; 04</p>
              <p className="font-display font-semibold text-base text-[#0F172A] mt-1">
                Vernacular Signage &amp; Local SEO
              </p>
              <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
                Ready-to-broadcast WhatsApp message, printable counter poster headline, ONDC seller
                apps (Mystore / Magicpin), and local search keywords.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-[#1D3557]">05 &ndash; 06</p>
              <p className="font-display font-semibold text-base text-[#0F172A] mt-1">
                Hyperlocal Playbook &amp; Govt Schemes
              </p>
              <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
                Peak footfall timings, high-velocity combo pricing, and verified PM SVANidhi, Udyam
                Assist, and FSSAI eligibility checklists.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const { kit } = record;
  const totalUpiSteps = kit.upi_setup_guide.steps.length;
  const completedUpiSteps = Object.values(checkedSteps).filter(Boolean).length;
  const upiProgressPct =
    totalUpiSteps > 0 ? Math.round((completedUpiSteps / totalUpiSteps) * 100) : 0;

  const toggleUpiStep = (index: number) => {
    setCheckedSteps((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const showBusinessProfile = activeFilter === 'all' || activeFilter === 'identity';
  const showVernacularPromo = activeFilter === 'all' || activeFilter === 'identity';
  const showUpiGuide = activeFilter === 'all' || activeFilter === 'payments';
  const showLocalSeo = activeFilter === 'all' || activeFilter === 'payments';
  const showPricing = activeFilter === 'all' || activeFilter === 'growth';
  const showGovtSchemes = activeFilter === 'all' || activeFilter === 'growth';

  const fullTextGuide = formatStarterKitText(record);

  return (
    <section
      id="starter-kit-dashboard"
      aria-labelledby="kit-shop-title"
      className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16"
      data-testid="starter-kit-dashboard"
    >
      {/* Executive Dossier Header Band */}
      <div className="bg-[#0F1E36] text-white rounded-xl p-5 sm:p-6 mb-5 border border-[#1E3354]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-[#BFDBFE]">
              <span>{kit.vendor_summary.business_type}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{kit.vendor_summary.location}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{kit.vendor_summary.language}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{record.source === 'watsonx' ? 'IBM Granite Live' : 'RAG Synthesizer'}</span>
            </div>
            <h2
              id="kit-shop-title"
              className="font-display font-bold text-xl sm:text-2xl lg:text-[1.7rem] text-white mt-1.5 tracking-tight"
            >
              {kit.business_profile.suggested_shop_name}
            </h2>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
            <CopyButton
              text={fullTextGuide}
              ariaLabel="Copy Full Starter Kit Guide"
              label="Copy All"
              variant="onDark"
            />
            <button
              type="button"
              onClick={() => downloadStarterKitTxt(record)}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-white text-[#0F1E36] text-sm font-semibold hover:bg-[#EDF2F7] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Download (.txt)</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-white/10 text-white border border-white/20 hover:bg-white/18 text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Print Guide</span>
            </button>
          </div>
        </div>

        {/* Section Filter Bar */}
        <div className="no-print mt-5 pt-4 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter starter kit sections"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FILTER_TABS.map((tab) => {
              const selected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    selected
                      ? 'bg-white text-[#0F1E36] font-semibold'
                      : 'text-[#CBD5E1] hover:text-white hover:bg-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="text-xs font-mono tabular-nums text-[#93C5FD]">
            UPI Checklist: {completedUpiSteps}/{totalUpiSteps} done
          </span>
        </div>
      </div>

      {/* 6 Visual Starter Kit Cards in Balanced 12-Column Asymmetric Architectural Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* CARD 1: Business Profile */}
        {showBusinessProfile && (
          <article
            className={`${
              activeFilter === 'all' ? 'lg:col-span-5' : 'lg:col-span-6'
            } print-break-inside-avoid bg-white border border-[#D8DEE6] rounded-xl p-6 flex flex-col`}
            data-testid="kit-card-business-profile"
          >
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E5E9F0]">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-[#EDF3FB] text-[#1D3557] flex items-center justify-center shrink-0">
                  <Store className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-base text-[#0F172A]">
                    01. Business Profile
                  </h3>
                  <p className="text-xs text-[#64748B]">Google Maps &amp; WhatsApp identity</p>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-5 flex-1">
              <div>
                <p className="text-xs font-semibold text-[#64748B]">Suggested Shop Name</p>
                <p className="font-display font-semibold text-base text-[#0F172A] mt-1">
                  {kit.business_profile.suggested_shop_name}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E5E9F0]">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div>
                    <p className="text-xs font-semibold text-[#64748B]">Google Business Bio</p>
                    <p className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                      {kit.business_profile.google_business_bio.length} chars
                    </p>
                  </div>
                  <CopyButton
                    text={kit.business_profile.google_business_bio}
                    ariaLabel="Copy Google Business Bio"
                  />
                </div>
                <p className="text-sm text-[#1E293B] leading-relaxed bg-[#F8FAFC] rounded-lg p-3.5 border border-[#E5E9F0]">
                  {kit.business_profile.google_business_bio}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E5E9F0]">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div>
                    <p className="text-xs font-semibold text-[#64748B]">WhatsApp About</p>
                    <p className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                      {kit.business_profile.whatsapp_about.length} chars
                    </p>
                  </div>
                  <CopyButton
                    text={kit.business_profile.whatsapp_about}
                    ariaLabel="Copy WhatsApp About"
                  />
                </div>
                <p className="text-sm text-[#1E293B] leading-relaxed bg-[#F8FAFC] rounded-lg p-3.5 border border-[#E5E9F0]">
                  {kit.business_profile.whatsapp_about}
                </p>
              </div>
            </div>
          </article>
        )}

        {/* CARD 2: UPI Setup Guide with Interactive Onboarding Checklist */}
        {showUpiGuide && (
          <article
            className={`${
              activeFilter === 'all' ? 'lg:col-span-7' : 'lg:col-span-6'
            } print-break-inside-avoid bg-white border border-[#D8DEE6] rounded-xl p-6 flex flex-col`}
            data-testid="kit-card-upi-setup"
          >
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E5E9F0]">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-[#ECFDF5] text-[#15803D] flex items-center justify-center shrink-0">
                  <QrCode className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-base text-[#0F172A]">
                    02. UPI Setup Guide
                  </h3>
                  <p className="text-xs text-[#64748B]">Interactive Zero-MDR QR checklist</p>
                </div>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-[#15803D] shrink-0">
                {completedUpiSteps}/{totalUpiSteps} Done
              </span>
            </div>

            <div className="mt-4 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#64748B]">Recommended Merchant Apps</p>
                    <p className="text-sm font-semibold text-[#0F172A] mt-0.5">
                      {kit.upi_setup_guide.recommended_apps.join(' · ')}
                    </p>
                  </div>
                  <div
                    className="w-full sm:w-36 h-1.5 bg-[#E5E9F0] rounded-full overflow-hidden shrink-0"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full bg-[#15803D] transition-all duration-200"
                      style={{ width: `${upiProgressPct}%` }}
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E5E9F0]">
                  <p className="text-xs font-semibold text-[#64748B] mb-2">
                    Tap each step as completed
                  </p>
                  <ol className="space-y-2">
                    {kit.upi_setup_guide.steps.map((step, index) => {
                      const done = Boolean(checkedSteps[index]);
                      return (
                        <li key={index}>
                          <label
                            className={`flex items-start gap-3 p-2.5 rounded-lg border transition-colors cursor-pointer ${
                              done
                                ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                                : 'bg-[#FAFBFC] border-[#E5E9F0] hover:bg-[#F1F5F9]'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={done}
                              onChange={() => toggleUpiStep(index)}
                              className="mt-0.5 w-4 h-4 rounded accent-[#15803D] shrink-0 cursor-pointer"
                            />
                            <span className="font-mono text-xs font-semibold tabular-nums text-[#1D3557] pt-0.5 shrink-0">
                              {String(index + 1).padStart(2, '0')}.
                            </span>
                            <span
                              className={`text-sm leading-relaxed ${
                                done ? 'line-through text-[#475569]' : 'text-[#1E293B]'
                              }`}
                            >
                              {step}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>

              <div className="mt-4 rounded-lg bg-[#ECFDF5] border border-[#BBF7D0] p-3.5">
                <p className="text-xs font-semibold text-[#166534]">
                  Cashback &amp; Zero-MDR Benefit
                </p>
                <p className="text-xs sm:text-sm text-[#14532D] mt-1 leading-relaxed font-medium">
                  {kit.upi_setup_guide.incentive_note}
                </p>
              </div>
            </div>
          </article>
        )}

        {/* CARD 3: Vernacular Promo Pack & Printable Counter Standee */}
        {showVernacularPromo && (
          <article
            className="lg:col-span-6 print-break-inside-avoid bg-white border border-[#D8DEE6] rounded-xl p-6 flex flex-col"
            data-testid="kit-card-vernacular-promo"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-[#E5E9F0]">
              <span className="w-9 h-9 rounded-lg bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
                <Megaphone className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display font-bold text-base text-[#0F172A]">
                  03. Vernacular Promo Pack
                </h3>
                <p className="text-xs text-[#64748B]">
                  Ready-to-share {kit.vendor_summary.language} outreach &amp; counter signage
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="text-xs font-semibold text-[#64748B]">
                    WhatsApp Broadcast Message
                  </p>
                  <CopyButton
                    text={kit.vernacular_promo.whatsapp_broadcast_message}
                    ariaLabel="Copy WhatsApp Broadcast Message"
                  />
                </div>
                <p className="text-sm text-[#1E293B] leading-relaxed bg-[#F8FAFC] rounded-lg p-4 border border-[#E5E9F0]">
                  {kit.vernacular_promo.whatsapp_broadcast_message}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E5E9F0]">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <p className="text-xs font-semibold text-[#64748B]">
                    Stall Poster Headline (Print-Ready)
                  </p>
                  <CopyButton
                    text={kit.vernacular_promo.stall_poster_headline}
                    ariaLabel="Copy Stall Poster Headline"
                  />
                </div>
                <div className="rounded-lg bg-[#0F1E36] text-white p-5 sm:p-6 border border-[#1E3354]">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#93C5FD] pb-3 border-b border-white/12">
                    <span className="truncate pr-2">
                      {kit.business_profile.suggested_shop_name}
                    </span>
                    <span className="shrink-0">UPI ACCEPTED</span>
                  </div>
                  <p className="font-display font-bold text-lg sm:text-xl leading-snug tracking-tight text-center py-4">
                    {kit.vernacular_promo.stall_poster_headline}
                  </p>
                  <div className="w-12 h-0.5 bg-[#F59E0B] mx-auto" aria-hidden="true" />
                  <p className="text-xs text-[#CBD5E1] text-center mt-3">
                    {kit.vendor_summary.location} &middot; GPay / PhonePe / Paytm
                  </p>
                </div>
              </div>
            </div>
          </article>
        )}

        {/* CARD 4: Local SEO & Platforms */}
        {showLocalSeo && (
          <article
            className="lg:col-span-6 print-break-inside-avoid bg-white border border-[#D8DEE6] rounded-xl p-6 flex flex-col"
            data-testid="kit-card-local-seo"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-[#E5E9F0]">
              <span className="w-9 h-9 rounded-lg bg-[#EDF3FB] text-[#1D3557] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display font-bold text-base text-[#0F172A]">
                  04. Local SEO &amp; Platforms
                </h3>
                <p className="text-xs text-[#64748B]">ONDC, Google Maps &amp; discovery channels</p>
              </div>
            </div>

            <div className="mt-4 space-y-5 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-[#64748B] mb-2.5">
                  Priority Platforms to Join
                </p>
                <ul className="divide-y divide-[#E5E9F0] border border-[#E5E9F0] rounded-lg overflow-hidden">
                  {kit.local_seo_and_platforms.platforms_to_join.map((platform, idx) => (
                    <li
                      key={idx}
                      className="flex items-center justify-between gap-3 px-3.5 py-3 bg-white text-sm text-[#0F172A]"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <CheckCircle2
                          className="w-4 h-4 text-[#15803D] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="font-medium">{platform}</span>
                      </span>
                      <span className="font-mono text-xs text-[#64748B] shrink-0">
                        #{String(idx + 1).padStart(2, '0')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#E5E9F0]">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <p className="text-xs font-semibold text-[#64748B]">Local Search Keywords</p>
                  <CopyButton
                    text={kit.local_seo_and_platforms.local_search_keywords.join(', ')}
                    ariaLabel="Copy Local Search Keywords"
                  />
                </div>
                <div className="bg-[#F8FAFC] border border-[#E5E9F0] rounded-lg p-4 text-sm text-[#1E293B] leading-relaxed">
                  {kit.local_seo_and_platforms.local_search_keywords.map((kw, idx) => (
                    <span key={idx}>
                      <span className="font-medium">{kw}</span>
                      {idx < kit.local_seo_and_platforms.local_search_keywords.length - 1 && (
                        <span className="mx-2 text-[#94A3B8]" aria-hidden="true">
                          /
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </article>
        )}

        {/* CARD 5: Pricing & Engagement */}
        {showPricing && (
          <article
            className={`${
              activeFilter === 'all' ? 'lg:col-span-5' : 'lg:col-span-6'
            } print-break-inside-avoid bg-white border border-[#D8DEE6] rounded-xl p-6 flex flex-col`}
            data-testid="kit-card-pricing"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-[#E5E9F0]">
              <span className="w-9 h-9 rounded-lg bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display font-bold text-base text-[#0F172A]">
                  05. Pricing &amp; Engagement
                </h3>
                <p className="text-xs text-[#64748B]">Peak footfall &amp; repeat customer loops</p>
              </div>
            </div>

            <div className="mt-4 divide-y divide-[#E5E9F0] flex-1">
              <div className="pb-4">
                <p className="text-xs font-semibold text-[#64748B]">Peak Rush Hours</p>
                <p className="text-sm text-[#0F172A] font-semibold mt-1 leading-relaxed tabular-nums">
                  {kit.pricing_and_engagement.peak_rush_hours}
                </p>
              </div>

              <div className="py-4">
                <p className="text-xs font-semibold text-[#64748B]">High-Velocity Combo Offer</p>
                <p className="text-sm text-[#1E293B] mt-1 leading-relaxed">
                  {kit.pricing_and_engagement.combo_offer_idea}
                </p>
              </div>

              <div className="pt-4">
                <p className="text-xs font-semibold text-[#64748B]">Customer Retention Loop</p>
                <p className="text-sm text-[#1E293B] mt-1 leading-relaxed">
                  {kit.pricing_and_engagement.customer_retention_tip}
                </p>
              </div>
            </div>
          </article>
        )}

        {/* CARD 6: Government Schemes */}
        {showGovtSchemes && (
          <article
            className={`${
              activeFilter === 'all' ? 'lg:col-span-7' : 'lg:col-span-6'
            } print-break-inside-avoid bg-white border border-[#D8DEE6] rounded-xl p-6 flex flex-col`}
            data-testid="kit-card-govt-schemes"
          >
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E5E9F0]">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-[#EDF3FB] text-[#1D3557] flex items-center justify-center shrink-0">
                  <Landmark className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display font-bold text-base text-[#0F172A]">
                    06. Government Schemes &amp; Compliance
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Collateral-free credit, MSME &amp; food safety
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs text-[#64748B] shrink-0 tabular-nums">
                {kit.govt_schemes.length} Eligible
              </span>
            </div>

            <div className="mt-4 divide-y divide-[#E5E9F0] flex-1">
              {kit.govt_schemes.map((scheme, idx) => (
                <div key={idx} className={idx === 0 ? 'pb-4' : 'py-4 last:pb-0'}>
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-semibold text-sm sm:text-[15px] text-[#0F172A]">
                      {scheme.name}
                    </h4>
                  </div>
                  <p className="text-sm text-[#1E293B] mt-1.5 leading-relaxed tabular-nums">
                    {scheme.benefit}
                  </p>
                  <p className="text-xs text-[#475569] mt-2 leading-relaxed bg-[#F8FAFC] rounded-lg px-3 py-2 border border-[#E5E9F0]">
                    <span className="font-semibold text-[#0F172A]">Documents required: </span>
                    {scheme.required_docs}
                  </p>
                </div>
              ))}
            </div>
          </article>
        )}
      </div>

      {/* Collapsible RAG Grounding & Model Provenance Bar */}
      <div className="no-print mt-5 bg-white border border-[#D8DEE6] rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setProvenanceOpen((prev) => !prev)}
          aria-expanded={provenanceOpen}
          className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-4 h-4 text-[#1D3557] shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-semibold text-[#0F172A] truncate">
              RAG Grounding &amp; Model Provenance
            </span>
            <span className="hidden sm:inline text-xs font-mono text-[#64748B] truncate">
              &middot; {record.modelUsed} &middot; {record.retrievedChunks.length} KB sources
            </span>
          </div>
          {provenanceOpen ? (
            <ChevronUp className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
          )}
        </button>

        {provenanceOpen && (
          <div className="px-5 py-4 border-t border-[#E5E9F0] bg-[#F8FAFC] grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
            <div className="md:col-span-4 space-y-1.5">
              <p className="font-semibold text-[#0F172A]">Generation Metadata</p>
              <p className="font-mono text-[#475569]">Model: {record.modelUsed}</p>
              <p className="font-mono text-[#475569]">
                Engine: {record.source === 'watsonx' ? 'IBM watsonx.ai REST API' : 'Local RAG Fallback'}
              </p>
              <p className="font-mono text-[#475569]">Record ID: {record.id}</p>
            </div>
            <div className="md:col-span-8">
              <p className="font-semibold text-[#0F172A] mb-1.5">
                Retrieved Indian Street-Vendor Knowledge Base Chunks
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[#334155]">
                {record.retrievedChunks.map((title, idx) => (
                  <li key={idx} className="truncate">
                    <span className="font-mono text-[#64748B] mr-1.5">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    {title}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
