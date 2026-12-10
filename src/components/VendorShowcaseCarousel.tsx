import { useEffect, useState } from 'react';
import { Store } from 'lucide-react';

export interface VendorSlide {
  src: string;
  alt: string;
  caption: string;
  highlight: string;
}

export const VENDOR_SHOWCASE_SLIDES: readonly VendorSlide[] = [
  {
    src: '/src/assets/images/vendor_market_hero_1796909948365.jpg',
    alt: 'Sunlit Indian street fruit and marigold flower stall with a UPI QR payment standee on the wooden counter',
    caption: 'Fresh Fruit & Market Lane Stalls',
    highlight: '0% UPI MDR · PM SVANidhi ₹10k–₹50k · ₹1,200/yr Cashback',
  },
  {
    src: '/src/assets/images/vendor_vadapav_stall_1796911745089.jpg',
    alt: 'Bustling Mumbai street vada pav stall serving hot snacks to commuters with a BHIM UPI QR standee on the counter',
    caption: 'Station Vada Pav & Street Food Counters',
    highlight: '30-Sec UPI Checkout · ONDC Magicpin · ₹100/yr FSSAI Basic',
  },
  {
    src: '/src/assets/images/vendor_flower_temple_1796911747967.jpg',
    alt: 'Morning Indian flower and marigold garland vendor near a historic temple lane with a UPI Scan and Pay standee',
    caption: 'Temple Flower & Garland Florists',
    highlight: 'Festival Puja Combos · WhatsApp Pre-Orders · Udyam Assist MSME',
  },
  {
    src: '/src/assets/images/vendor_chai_tapri_1796911745156.jpg',
    alt: 'Roadside Indian masala chai and samosa stall pouring steaming cutting chai into clay kulhads beside a UPI QR standee',
    caption: 'Morning Kulhad Chai & Samosa Tapris',
    highlight: 'Peak Rush Combos · Soundbox Fraud Guard · Google Maps Pin',
  },
  {
    src: '/src/assets/images/vendor_vegetable_cart_1796911747953.jpg',
    alt: 'Neighborhood Indian fresh vegetable wooden pushcart with wicker produce baskets, digital scale, and Paytm UPI QR standee',
    caption: 'Neighborhood Fresh Vegetable Pushcarts',
    highlight: 'Daily WhatsApp Broadcasts · ONDC Mystore · Zero-Fee UPI QR',
  },
] as const;

const SLIDE_INTERVAL_MS = 5500;

export function VendorShowcaseCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (isPaused) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % VENDOR_SHOWCASE_SLIDES.length);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const currentSlide = VENDOR_SHOWCASE_SLIDES[activeIndex];

  return (
    <div
      className="relative w-full h-full rounded-xl overflow-hidden border border-[#D8DEE6] min-h-[260px] sm:min-h-[300px] bg-[#0F1E36] select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-roledescription="carousel"
      aria-label="Indian street vendor digitalization showcase"
      data-testid="vendor-showcase-carousel"
    >
      {/* Crossfading editorial photography stack */}
      {VENDOR_SHOWCASE_SLIDES.map((slide, index) => {
        const isCurrent = index === activeIndex;
        const hasFailed = Boolean(failedSlides[index]);

        return (
          <div
            key={slide.src}
            aria-hidden={!isCurrent}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {!hasFailed ? (
              <img
                src={slide.src}
                alt={slide.alt}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedSlides((prev) => ({
                    ...prev,
                    [index]: true,
                  }))
                }
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-white/90 bg-gradient-to-br from-[#0F1E36] to-[#1E3A5F]">
                <Store className="w-10 h-10 mb-3 opacity-85" aria-hidden="true" />
                <p className="font-display font-semibold text-lg text-center">{slide.caption}</p>
              </div>
            )}
          </div>
        );
      })}

      {/* Measured dark scrim with scene caption and segment indicators */}
      <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#091220]/94 via-[#091220]/70 to-transparent p-5 pt-16 text-white">
        <p className="font-display font-semibold text-base sm:text-lg leading-snug">
          {currentSlide.caption}
        </p>
        <p className="text-xs text-white/90 mt-1 font-mono tabular-nums">
          {currentSlide.highlight}
        </p>

        {/* Interactive slide indicator segments */}
        <div
          className="grid grid-cols-5 gap-1.5 mt-3.5"
          role="tablist"
          aria-label="Choose vendor scene"
        >
          {VENDOR_SHOWCASE_SLIDES.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={slide.caption}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Show scene ${idx + 1}: ${slide.caption}`}
                onClick={() => setActiveIndex(idx)}
                className="py-1.5 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded"
              >
                <span
                  className={`block h-1 rounded-full transition-colors duration-300 ${
                    active ? 'bg-white' : 'bg-white/30 group-hover:bg-white/60'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
