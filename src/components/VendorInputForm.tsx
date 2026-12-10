import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Globe,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
} from 'lucide-react';
import { LANGUAGE_METADATA, type LanguageOption } from '../types/kit';
import { VendorShowcaseCarousel } from './VendorShowcaseCarousel';

export const SAMPLE_VENDOR_QUERIES = [
  "I sell fresh fruit in Pune's Camp area",
  'Main Dadar station ke bahar vada pav bechta hoon',
  'Flower and garland stall near Mumbai temple',
] as const;

const SPEECH_LOCALE_BY_LANGUAGE: Record<LanguageOption, string> = LANGUAGE_METADATA.reduce(
  (acc, item) => {
    acc[item.value] = item.speechLocale;
    return acc;
  },
  {} as Record<LanguageOption, string>
);

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  readonly length: number;
  readonly isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: {
    readonly length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  readonly error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

interface VendorInputFormProps {
  query: string;
  language: LanguageOption;
  isGenerating: boolean;
  validationError: string | null;
  onQueryChange: (value: string) => void;
  onLanguageChange: (language: LanguageOption) => void;
  onSubmit: (queryToSubmit?: string, languageOverride?: LanguageOption) => void;
}

export function VendorInputForm({
  query,
  language,
  isGenerating,
  validationError,
  onQueryChange,
  onLanguageChange,
  onSubmit,
}: VendorInputFormProps) {
  const [isListening, setIsListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup stop errors
      }
    };
  }, []);

  const handleToggleVoice = () => {
    setVoiceMessage(null);

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechCtor = getSpeechRecognitionCtor();
    if (!SpeechCtor) {
      setVoiceMessage(
        'Voice input is not supported in this browser. Type your stall details or select an example below.'
      );
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.lang = SPEECH_LOCALE_BY_LANGUAGE[language] || 'en-IN';
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          combined += event.results[i][0]?.transcript ?? '';
        }
        if (combined.trim()) {
          onQueryChange(combined.trim());
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceMessage('Microphone permission was blocked. Allow microphone access or type below.');
        } else if (event.error !== 'aborted') {
          setVoiceMessage('Could not capture audio clearly. Tap the mic again or type your stall details.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceMessage('Could not start voice capture. Please type your business details below.');
    }
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim() || query.trim().length < 3) {
      textareaRef.current?.focus();
    }
    onSubmit();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !isGenerating) {
      e.preventDefault();
      onSubmit();
    }
  };

  const handleSampleClick = (sampleText: string) => {
    setVoiceMessage(null);
    onQueryChange(sampleText);
    textareaRef.current?.focus();
  };

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="no-print max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Left column: Industrial-Grade Vendor Onboarding Console */}
        <div className="lg:col-span-7 bg-white border border-[#D8DEE6] rounded-xl p-5 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[#E5E9F0]">
              <span className="text-xs font-semibold text-[#1D3557]">
                Field Digitalization Workbench
              </span>
              <span className="md:hidden text-xs font-medium text-[#4B5563]">
                Powered by IBM Granite &amp; Cloudant
              </span>
              <span className="hidden md:inline text-xs font-mono text-[#64748B] tabular-nums">
                {LANGUAGE_METADATA.length} Languages &middot; 6-Part Starter Dossier
              </span>
            </div>

            <h1
              id="hero-heading"
              className="font-display font-bold text-2xl sm:text-3xl lg:text-[2.1rem] leading-[1.15] tracking-tight text-[#0F172A] text-balance"
            >
              Generate an actionable digital starter kit for any street stall
            </h1>
            <p className="text-sm sm:text-[15px] text-[#475569] mt-2.5 leading-relaxed max-w-2xl">
              Speak or describe the vendor&rsquo;s products and street locality in any of 12 Indian
              languages. Get UPI QR setup, Google Maps bio, ONDC channels, PM SVANidhi checklists,
              and vernacular promos.
            </p>

            <form onSubmit={handleFormSubmit} noValidate className="mt-5 space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="vendor-query-input"
                    className="text-sm font-semibold text-[#0F172A]"
                  >
                    Vendor stall description &amp; locality
                  </label>
                  <div className="flex items-center gap-3">
                    {query.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          onQueryChange('');
                          textareaRef.current?.focus();
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span>Clear</span>
                      </button>
                    )}
                    <span className="text-xs font-mono tabular-nums text-[#64748B]">
                      {query.length}/600
                    </span>
                  </div>
                </div>

                <div className="relative">
                  <textarea
                    ref={textareaRef}
                    id="vendor-query-input"
                    name="query"
                    rows={3}
                    maxLength={600}
                    value={query}
                    onChange={(e) => onQueryChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Example: I sell fresh fruit in Pune's Camp area..."
                    aria-invalid={Boolean(validationError)}
                    aria-describedby={
                      validationError ? 'vendor-query-error' : 'vendor-query-hint'
                    }
                    className={`w-full rounded-lg border bg-[#F8FAFC] px-4 py-3 pr-14 text-base text-[#0F172A] placeholder:text-[#64748B] leading-relaxed resize-none transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                      validationError
                        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                        : 'border-[#CBD5E1] focus:border-[#1D3557] focus:ring-[#1D3557]/15'
                    }`}
                  />

                  <button
                    type="button"
                    onClick={handleToggleVoice}
                    aria-label={
                      isListening ? 'Stop voice input' : 'Start voice input with microphone'
                    }
                    aria-pressed={isListening}
                    title={isListening ? 'Stop listening' : `Speak in ${language}`}
                    className={`absolute right-2.5 bottom-2.5 min-h-[44px] min-w-[44px] rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D3557] ${
                      isListening
                        ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                        : 'bg-[#E8EEF7] text-[#1D3557] hover:bg-[#D7E3F4]'
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Mic className="w-5 h-5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {isListening && (
                  <p role="status" className="text-xs font-medium text-[#B91C1C] mt-1.5">
                    Listening in {language} ({SPEECH_LOCALE_BY_LANGUAGE[language]})... Speak your
                    stall type and location, or tap mic to stop.
                  </p>
                )}

                {voiceMessage && (
                  <p role="status" className="text-xs text-[#92400E] mt-1.5">
                    {voiceMessage}
                  </p>
                )}

                {validationError ? (
                  <p
                    id="vendor-query-error"
                    role="alert"
                    className="text-xs font-medium text-[#DC2626] mt-1.5"
                  >
                    {validationError}
                  </p>
                ) : (
                  <p id="vendor-query-hint" className="text-xs text-[#64748B] mt-1.5">
                    Tip: Mention both what is sold and the street, station, or temple landmark.
                  </p>
                )}
              </div>

              {/* Language selector (12 languages) + Primary Generate CTA */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
                <div className="sm:w-60 shrink-0">
                  <label
                    htmlFor="vendor-language-select"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#334155] mb-1.5"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#1D3557]" aria-hidden="true" />
                    <span>Language (Voice &amp; Output)</span>
                  </label>
                  <select
                    id="vendor-language-select"
                    name="language"
                    value={language}
                    onChange={(e) => onLanguageChange(e.target.value as LanguageOption)}
                    className="w-full min-h-[48px] rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm font-medium text-[#0F172A] focus:border-[#1D3557] focus:outline-none focus:ring-2 focus:ring-[#1D3557]/15 cursor-pointer"
                  >
                    {LANGUAGE_METADATA.map((lang) => (
                      <option key={lang.value} value={lang.value}>
                        {lang.value === 'English'
                          ? 'English (India)'
                          : lang.value === 'Hinglish'
                            ? `${lang.label} (${lang.nativeLabel})`
                            : `${lang.label} — ${lang.nativeLabel}`}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isGenerating}
                  className="flex-1 min-h-[48px] px-6 py-3 rounded-lg bg-[#0F1E36] text-white font-semibold text-sm sm:text-base hover:bg-[#193052] active:scale-[0.99] transition-all duration-150 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1E36]"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                      <span>Generating Starter Kit...</span>
                    </>
                  ) : (
                    <>
                      <span>Generate Starter Kit</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Quick-try sample chips */}
          <div className="mt-5 pt-4 border-t border-[#E5E9F0]">
            <p className="text-xs font-semibold text-[#475569] mb-2.5">
              Quick-try vendor examples
            </p>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_VENDOR_QUERIES.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => handleSampleClick(sample)}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg text-left text-xs sm:text-sm font-medium text-[#1E293B] bg-[#F4F6F9] hover:bg-[#E7EEF7] hover:text-[#0F1E36] border border-[#D8DEE6] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D3557]"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Clean Timed Cycling Street Vendor Photo Carousel */}
        <div className="lg:col-span-5 flex">
          <VendorShowcaseCarousel />
        </div>
      </div>
    </section>
  );
}
