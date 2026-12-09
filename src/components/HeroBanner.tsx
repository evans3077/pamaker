import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Minimize2,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { CurrencyCode, Property, SearchFilters } from '../types/property';
import { KENYAN_NODES, PROPERTIES } from '../data/properties';
import {
  deriveHeroIntentFromFilters,
  formatPropertyPrice,
  HeroQuickIntent,
} from '../utils/propertySearch';
import { OptimizedImage } from './OptimizedImage';

export type { HeroQuickIntent };

interface HeroBannerProps {
  filters: SearchFilters;
  resultCount: number;
  currency: CurrencyCode;
  allProperties?: Property[];
  onQuickSearch: (params: {
    intent: HeroQuickIntent;
    locationNode: string;
    minBedrooms?: number | null;
    scrollToResults?: boolean;
  }) => void;
  onExploreAll: () => void;
  onSelectFeaturedProperty: (property: Property) => void;
}

const INTENT_TABS: { value: HeroQuickIntent; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'sale', label: 'Buy' },
  { value: 'rent', label: 'Rent' },
  { value: 'short-stay', label: 'Short-Stay' },
  { value: 'apartments', label: 'Apartments' },
  { value: 'penthouses', label: 'Penthouses' },
  { value: 'villas', label: 'Villas' },
  { value: 'land', label: 'Land' },
  { value: 'offices', label: 'Offices' },
  { value: 'warehouses', label: 'Warehouses' },
];

interface HeroSlide {
  id: string;
  label: string;
  sublabel: string;
  imageUrl: string;
  videoUrl?: string;
  alt: string;
  propertyRef: string;
}

const getSlideImg = (refCode: string, fallback: string) =>
  PROPERTIES.find((p) => p.refCode === refCode)?.imageUrl ?? fallback;

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'kitisuru-villa',
    label: '01. Old Kitisuru',
    sublabel: '4-Bed Diplomatic Villas · Compound of 2 · USD 5,500/mo',
    imageUrl: getSlideImg(
      'PM-115',
      '/src/assets/images/hero_savanna_estates_1795885425300.jpg'
    ),
    alt: 'Contemporary flat-roof 4-bedroom diplomatic villa in Old Kitisuru, Nairobi',
    propertyRef: 'PM-115',
  },
  {
    id: 'hardy-karen',
    label: '02. Hardy, Karen',
    sublabel: '4.5-Acre Freehold Estate · 3 Houses + Pool · KES 540M',
    imageUrl: getSlideImg(
      'PM-102',
      '/src/assets/images/prop_karen_villa_1795884991581.jpg'
    ),
    alt: '4.5-acre red-soil freehold estate on Milima Road in Hardy, Karen',
    propertyRef: 'PM-102',
  },
  {
    id: 'westlands-rhapta',
    label: '03. Rhapta Rd, Westlands',
    sublabel: 'Luxury 3-Bed 142 SQM · Rooftop Infinity Pool · KES 19.02M',
    imageUrl: getSlideImg(
      'PM-111',
      '/src/assets/images/prop_upperhill_tower_1795886446595.jpg'
    ),
    alt: 'Luxury 3-bedroom residence along Rhapta Road in Westlands, Nairobi',
    propertyRef: 'PM-111',
  },
];

export const HeroBanner: React.FC<HeroBannerProps> = ({
  filters,
  resultCount,
  currency,
  allProperties = PROPERTIES,
  onQuickSearch,
  onExploreAll,
  onSelectFeaturedProperty,
}) => {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Collapsible hero words overlay state (hover / focus / tap, Escape or Collapse to hide)
  const wordsRef = useRef<HTMLDivElement>(null);
  const [isWordsHovered, setIsWordsHovered] = useState(false);
  const [isWordsFocusWithin, setIsWordsFocusWithin] = useState(false);
  const [isWordsTappedOpen, setIsWordsTappedOpen] = useState(false);
  const [wordsHoverSuppressed, setWordsHoverSuppressed] = useState(false);

  const isWordsExpanded =
    (isWordsHovered && !wordsHoverSuppressed) ||
    isWordsFocusWithin ||
    isWordsTappedOpen;

  // Subtle Glass Overlay Filter reveal state (hover / focus / tap, Escape or outside click to collapse)
  const dockRef = useRef<HTMLFormElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [isTappedOpen, setIsTappedOpen] = useState(false);
  const [hoverSuppressed, setHoverSuppressed] = useState(false);
  const [isMobileQuickOpen, setIsMobileQuickOpen] = useState(false);

  const isOverlayExpanded =
    (isHovered && !hoverSuppressed) || isFocusWithin || isTappedOpen;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (!isPlaying || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPlaying, prefersReducedMotion]);

  const collapseWords = (e?: React.SyntheticEvent) => {
    e?.stopPropagation();
    setIsWordsTappedOpen(false);
    setIsWordsFocusWithin(false);
    setWordsHoverSuppressed(true);
    if (
      typeof document !== 'undefined' &&
      document.activeElement instanceof HTMLElement &&
      wordsRef.current?.contains(document.activeElement)
    ) {
      document.activeElement.blur();
    }
  };

  useEffect(() => {
    if (!isWordsTappedOpen && !isWordsFocusWithin) return;
    const handleOutsideWords = (e: PointerEvent) => {
      if (wordsRef.current && !wordsRef.current.contains(e.target as Node)) {
        setIsWordsTappedOpen(false);
        setIsWordsFocusWithin(false);
      }
    };
    document.addEventListener('pointerdown', handleOutsideWords);
    return () => {
      document.removeEventListener('pointerdown', handleOutsideWords);
    };
  }, [isWordsTappedOpen, isWordsFocusWithin]);

  const collapseOverlay = (e?: React.SyntheticEvent) => {
    e?.stopPropagation();
    setIsTappedOpen(false);
    setIsFocusWithin(false);
    setHoverSuppressed(true);
    if (
      typeof document !== 'undefined' &&
      document.activeElement instanceof HTMLElement &&
      dockRef.current?.contains(document.activeElement)
    ) {
      document.activeElement.blur();
    }
  };

  useEffect(() => {
    if (!isTappedOpen && !isFocusWithin) return;
    const handleOutsidePointerDown = (e: PointerEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setIsTappedOpen(false);
        setIsFocusWithin(false);
      }
    };
    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
    };
  }, [isTappedOpen, isFocusWithin]);

  const activeSlide = HERO_SLIDES[activeSlideIndex];
  const featuredProperty =
    allProperties.find((p) => p.refCode === activeSlide.propertyRef) ??
    allProperties[0] ??
    PROPERTIES[0];
  const secondaryImage =
    featuredProperty.images[1] ?? featuredProperty.images[0];
  const tertiaryImage =
    featuredProperty.images[2] ?? secondaryImage ?? featuredProperty.images[0];

  const intent = deriveHeroIntentFromFilters(filters);
  const selectedNode =
    filters.locationNodes.length === 1 ? filters.locationNodes[0] : '';
  const specFilterValue =
    filters.minBedrooms !== null ? String(filters.minBedrooms) : '';

  const emitSearch = (
    nextIntent: HeroQuickIntent,
    nextNode: string,
    nextBedrooms: string,
    scrollToResults = false
  ) => {
    onQuickSearch({
      intent: nextIntent,
      locationNode: nextNode,
      minBedrooms: nextBedrooms ? Number(nextBedrooms) : null,
      scrollToResults,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    emitSearch(intent, selectedNode, specFilterValue, true);
  };

  const glassSelectClass =
    'bg-[#FAF9F6] border-[#E4E2DD] text-[#141517] hover:bg-white hover:border-[#1B5E3A]/55 focus:bg-white focus:border-[#1B5E3A] focus:ring-2 focus:ring-[#1B5E3A]/15 [&_option]:text-[#141517] [&_option]:bg-white cursor-pointer';

  return (
    <section
      aria-label="Pamaker Homes & Properties Kenya Hero"
      className="relative w-full bg-[#FAF9F6]"
    >
      {/* Full-Bleed Architectural Media Stage (edge-to-edge 1:1 showcase panels, zero blank borders) */}
      <div className="relative w-full h-[370px] sm:h-[440px] lg:h-[520px] xl:h-[560px] flex flex-col justify-between overflow-hidden bg-[#141517]">
        {/* Edge-to-Edge Architectural Gallery Layer: 1 frame on mobile, 2-frame diptych on sm, 3-frame triptych on lg+ */}
        <div
          key={activeSlide.id}
          className="absolute inset-0 transition-opacity duration-300 overflow-hidden"
        >
          {activeSlide.videoUrl && !prefersReducedMotion ? (
            <video
              src={activeSlide.videoUrl}
              poster={activeSlide.imageUrl}
              autoPlay
              muted
              loop
              playsInline
              aria-label={activeSlide.alt}
              className="w-full h-full object-cover object-center"
            />
          ) : !failedImages[activeSlide.id] ? (
            <div className="w-full h-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[2px] bg-[#141517]">
              <div className="relative w-full h-full overflow-hidden">
                <OptimizedImage
                  src={activeSlide.imageUrl}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 34vw"
                  alt={activeSlide.alt}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [activeSlide.id]: true,
                    }))
                  }
                  className="w-full h-full object-cover object-center"
                />
              </div>
              {secondaryImage && (
                <div className="hidden sm:block relative w-full h-full overflow-hidden">
                  <OptimizedImage
                    src={secondaryImage.url}
                    sizes="(max-width: 1024px) 50vw, 33vw"
                    alt={secondaryImage.caption || activeSlide.alt}
                    referrerPolicy="no-referrer"
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              )}
              {tertiaryImage && (
                <div className="hidden lg:block relative w-full h-full overflow-hidden">
                  <OptimizedImage
                    src={tertiaryImage.url}
                    sizes="33vw"
                    alt={tertiaryImage.caption || activeSlide.alt}
                    referrerPolicy="no-referrer"
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              )}
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="w-full h-full bg-gradient-to-br from-[#141517] via-[#1C2A24] to-[#2B241D] flex items-center justify-center opacity-90"
            >
              <Building2 className="w-32 h-32 text-white/10" />
            </div>
          )}
        </div>

        {/* Refined Edge Vignettes — keeps showcase photography crisp while framing top badges & straddling filter */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2] bg-gradient-to-b from-[#141517]/50 via-transparent via-45% to-[#141517]/65 pointer-events-none"
        />

        {/* Quiet Edge Arrows for Cycling Showcase Slides */}
        {HERO_SLIDES.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => {
                setActiveSlideIndex(
                  (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
                );
                setIsPlaying(false);
              }}
              aria-label="Previous showcase property"
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/40 hover:bg-[#1B5E3A] border border-white/20 text-white/90 hover:text-white backdrop-blur-xs flex items-center justify-center transition-all opacity-75 hover:opacity-100 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
                setIsPlaying(false);
              }}
              aria-label="Next showcase property"
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/40 hover:bg-[#1B5E3A] border border-white/20 text-white/90 hover:text-white backdrop-blur-xs flex items-center justify-center transition-all opacity-75 hover:opacity-100 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Top Corners Only: Collapsible Words (Left) + Single Featured Listing & Location (Right) */}
        <div className="relative z-30 max-w-[1600px] mx-auto w-full px-3 sm:px-6 lg:px-10 pt-3 sm:pt-5 flex items-start justify-between gap-2.5 pointer-events-none">
          {!isWordsExpanded && (
            <h1 className="sr-only">
              Curated Homes, Estates, Land &amp; Spaces Across Kenya.
            </h1>
          )}

          {/* Top-Left: Collapsible Hero Words (Appear on Hover / Focus / Tap) */}
          <div
            ref={wordsRef}
            data-words-state={isWordsExpanded ? 'expanded' : 'collapsed'}
            onMouseEnter={() => {
              setIsWordsHovered(true);
            }}
            onMouseLeave={() => {
              setIsWordsHovered(false);
              setWordsHoverSuppressed(false);
            }}
            onFocusCapture={() => {
              setWordsHoverSuppressed(false);
              setIsWordsFocusWithin(true);
            }}
            onBlurCapture={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setIsWordsFocusWithin(false);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                collapseWords(e);
              }
            }}
            className="pointer-events-auto max-w-full"
          >
            {!isWordsExpanded ? (
              <button
                type="button"
                aria-expanded="false"
                aria-controls="hero-words-panel"
                aria-label="Reveal Pamaker Homes overview"
                onClick={(e) => {
                  e.stopPropagation();
                  setWordsHoverSuppressed(false);
                  setIsWordsTappedOpen(true);
                }}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#141517]/60 hover:bg-[#141517]/80 backdrop-blur-md border border-white/25 text-[11px] sm:text-xs font-medium text-[#E7E3D8] hover:text-white transition-all cursor-pointer shadow-sm"
              >
                <ShieldCheck
                  className="w-3.5 h-3.5 text-[#C89B3C] shrink-0"
                  aria-hidden="true"
                />
                <span>Pamaker Homes</span>
                <span className="hidden sm:inline text-white/65">
                  · Hover for overview
                </span>
                <ChevronDown className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
              </button>
            ) : (
              <div
                id="hero-words-panel"
                className="bg-[#141517]/90 backdrop-blur-xl border border-[#C89B3C]/40 rounded-xl p-3.5 sm:p-5 max-w-xl shadow-[0_20px_50px_rgba(0,0,0,0.45)] space-y-2.5 text-white"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-medium tracking-wide text-[#E7E3D8]">
                    <ShieldCheck
                      className="w-3.5 h-3.5 text-[#C89B3C] shrink-0"
                      aria-hidden="true"
                    />
                    <span>Pamaker Homes &amp; Properties Kenya · @pamaker_ke</span>
                  </p>
                  <button
                    type="button"
                    onClick={collapseWords}
                    aria-label="Collapse hero overview"
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-white/80 hover:text-white hover:bg-white/15 rounded-md transition-colors shrink-0 cursor-pointer"
                  >
                    <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Minimize</span>
                  </button>
                </div>

                <h1 className="font-editorial text-xl sm:text-3xl lg:text-4xl font-semibold text-white tracking-tight leading-[1.12]">
                  Curated Homes, Estates, Land &amp; Spaces Across Kenya.
                </h1>

                <p className="text-xs sm:text-sm text-[#E7E3D8] leading-relaxed">
                  Guiding homeowners, tenants, and investors across Karen, Old Kitisuru, Nyari South, Westlands, Kileleshwa, Kilimani &amp; Lavington.
                </p>

                <div className="pt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] sm:text-xs text-[#E7E3D8]">
                  <span className="font-semibold text-white">
                    19.5K+ Community · 18,700+ Properties Marketed
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>4.9 ★ Reviews</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={onExploreAll}
                    className="inline-flex items-center gap-1 font-semibold text-[#F2D58B] hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Browse Listings</span>
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Top-Right: Single Active Featured Listing Name + Location Link */}
          <button
            type="button"
            onClick={() => onSelectFeaturedProperty(featuredProperty)}
            aria-label={`View featured property in ${featuredProperty.locationNode}: ${featuredProperty.title}`}
            className="pointer-events-auto flex items-start justify-between gap-2.5 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-[#141517]/80 hover:bg-[#14452B]/95 backdrop-blur-md border border-[#C89B3C]/50 hover:border-[#C89B3C] text-left transition-all cursor-pointer group shadow-[0_14px_34px_rgba(0,0,0,0.45)] max-w-[215px] sm:max-w-[360px] shrink-0"
          >
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-medium text-[#E7E3D8]">
                <MapPin
                  className="w-3 h-3 text-[#C89B3C] shrink-0"
                  aria-hidden="true"
                />
                <span className="truncate">{featuredProperty.locationNode}</span>
                <span aria-hidden="true" className="text-white/35">
                  ·
                </span>
                <span className="text-[#F2D58B] font-mono tabular-nums whitespace-nowrap shrink-0">
                  {formatPropertyPrice(featuredProperty, currency)}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs font-semibold text-white leading-snug line-clamp-2 sm:line-clamp-1">
                {featuredProperty.title}
              </p>
            </div>
            <ArrowUpRight
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C89B3C] shrink-0 mt-0.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Minimalist Slide Progress Bars cleanly above the straddling filter bridge */}
        {HERO_SLIDES.length > 1 && (
          <div className="relative z-10 pb-12 sm:pb-16 flex items-center justify-center gap-1.5 pointer-events-auto">
            {HERO_SLIDES.map((slide, idx) => {
              const isCurrent = idx === activeSlideIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => {
                    setActiveSlideIndex(idx);
                    setIsPlaying(false);
                  }}
                  aria-label={`Show showcase property ${idx + 1} of ${HERO_SLIDES.length}`}
                  aria-pressed={isCurrent}
                  className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                    isCurrent
                      ? 'w-7 bg-[#C89B3C]'
                      : 'w-2.5 bg-white/45 hover:bg-white/80'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Straddling Filter Bridge: Upper half sits in front of hero images, lower half blends into main content */}
      <div
        data-hero-filter-slot="between-hero-and-content"
        className="relative z-20 -mt-10 sm:-mt-14 pb-3 sm:pb-5 max-w-[1180px] mx-auto px-3 sm:px-6"
      >
        <form
          ref={dockRef}
          onSubmit={handleSubmit}
          onMouseEnter={() => {
            setIsHovered(true);
          }}
          onMouseLeave={() => {
            setIsHovered(false);
            setHoverSuppressed(false);
          }}
          onFocusCapture={() => {
            setHoverSuppressed(false);
            setIsFocusWithin(true);
          }}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsFocusWithin(false);
            }
          }}
          onClick={() => {
            setHoverSuppressed(false);
            setIsTappedOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              collapseOverlay(e);
            }
          }}
          data-glass-state={isOverlayExpanded ? 'expanded' : 'resting'}
          aria-label="Property category and neighborhood launcher"
          className={`relative overflow-hidden rounded-2xl border text-[#141517] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isOverlayExpanded
              ? 'bg-white/98 backdrop-blur-2xl border-[#C89B3C]/70 shadow-[0_24px_60px_-12px_rgba(20,21,23,0.32)] -translate-y-0.5'
              : 'bg-white/88 backdrop-blur-xl border-[#C89B3C]/40 shadow-[0_18px_45px_-12px_rgba(20,21,23,0.26)] hover:border-[#C89B3C]/65'
          }`}
        >
          {/* Bespoke Emerald-Brass hairline accent bar bridging hero to content */}
          <div
            aria-hidden="true"
            className="h-[2px] w-full bg-gradient-to-r from-[#1B5E3A] via-[#C89B3C] to-[#1B5E3A] opacity-85"
          />

          <div className="px-3 py-2.5 sm:px-5 sm:py-3.5 space-y-2.5">
            {/* Mobile Compact Filter Toggle Row (< sm) */}
            <div className="flex sm:hidden items-center justify-between gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMobileQuickOpen((prev) => !prev);
                  setIsTappedOpen(true);
                }}
                aria-expanded={isMobileQuickOpen}
                className="inline-flex items-center gap-2 min-h-[42px] px-3 text-xs font-semibold rounded-xl border bg-[#FAF9F6] text-[#141517] border-[#E4E2DD] hover:border-[#1B5E3A]/45 transition-colors cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5 text-[#1B5E3A]" aria-hidden="true" />
                <span>
                  {isMobileQuickOpen ? 'Hide Filters' : 'Quick Filter'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    isMobileQuickOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-4 text-xs font-semibold rounded-xl text-white bg-[#1B5E3A] hover:bg-[#14452B] transition-colors tabular-nums whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                Show {resultCount}
              </button>
            </div>

            {/* Intent Tabs + Expand/Collapse Handle */}
            <div
              className={`${
                isMobileQuickOpen ? 'flex' : 'hidden sm:flex'
              } items-center justify-between gap-2 pb-2 border-b border-[#E4E2DD]`}
            >
              <div
                role="group"
                aria-label="Quick search property vertical"
                className="flex sm:flex-wrap items-center gap-1 overflow-x-auto flex-1 pb-0.5 sm:pb-0"
              >
                {INTENT_TABS.map((tab) => {
                  const active = intent === tab.value;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => emitSearch(tab.value, selectedNode, '', false)}
                      className={`min-h-[36px] sm:min-h-0 px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-semibold rounded-lg border transition-all duration-150 whitespace-nowrap shrink-0 text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1B5E3A] ${
                        active
                          ? 'bg-[#1B5E3A] hover:bg-[#14452B] text-white border-[#1B5E3A] shadow-xs'
                          : 'text-[#54575F] border-transparent hover:text-[#1B5E3A] bg-[#FAF9F6] sm:bg-transparent hover:bg-[#F3F8F5] hover:border-[#1B5E3A]/20'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {isOverlayExpanded ? (
                <button
                  type="button"
                  onClick={collapseOverlay}
                  aria-label="Collapse filter overlay to view hero media"
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#54575F] hover:text-[#141517] hover:bg-[#F2F0EB] rounded-md transition-colors shrink-0 cursor-pointer"
                >
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Minimize</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setHoverSuppressed(false);
                    setIsTappedOpen(true);
                  }}
                  aria-label="Expand filter overlay"
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#54575F] hover:text-[#14452B] hover:bg-[#F2F0EB] rounded-md transition-colors shrink-0 cursor-pointer"
                >
                  <Sliders className="w-3 h-3" aria-hidden="true" />
                  <span>Expand</span>
                </button>
              )}
            </div>

            {/* Neighborhood + Bedrooms + Live Result Jump CTA */}
            <div
              className={`${
                isMobileQuickOpen ? 'grid' : 'hidden sm:grid'
              } grid-cols-2 md:grid-cols-12 gap-2 sm:gap-2.5 items-stretch`}
            >
              <div className="col-span-1 md:col-span-4 relative">
                <label htmlFor="hero-quick-node" className="sr-only">
                  Select Nairobi neighborhood
                </label>
                <MapPin
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#1B5E3A]"
                  aria-hidden="true"
                />
                <select
                  id="hero-quick-node"
                  name="neighborhood"
                  value={selectedNode}
                  onChange={(e) =>
                    emitSearch(intent, e.target.value, specFilterValue, false)
                  }
                  className={`w-full h-11 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm border rounded-xl transition-colors focus:outline-none ${glassSelectClass}`}
                >
                  <option value="">All Nairobi Neighborhoods</option>
                  {KENYAN_NODES.map((node) => (
                    <option key={node} value={node}>
                      {node}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-1 md:col-span-4 relative">
                <label htmlFor="hero-quick-spec" className="sr-only">
                  Minimum bedrooms
                </label>
                <Sliders
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#C89B3C]"
                  aria-hidden="true"
                />
                <select
                  id="hero-quick-spec"
                  name="minBedrooms"
                  value={specFilterValue}
                  onChange={(e) =>
                    emitSearch(intent, selectedNode, e.target.value, false)
                  }
                  className={`w-full h-11 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm border rounded-xl transition-colors focus:outline-none ${glassSelectClass}`}
                >
                  <option value="">Any Bedrooms</option>
                  <option value="1">1+ Bedroom</option>
                  <option value="2">2+ Bedrooms</option>
                  <option value="3">3+ Bedrooms</option>
                  <option value="4">4+ Bedrooms</option>
                  <option value="5">5+ Bedrooms</option>
                </select>
              </div>

              <div className="hidden sm:block col-span-2 md:col-span-4">
                <button
                  type="submit"
                  className="w-full h-10 px-4 text-xs sm:text-sm font-semibold rounded-xl transition-all duration-150 whitespace-nowrap tabular-nums cursor-pointer text-white bg-[#1B5E3A] hover:bg-[#14452B] shadow-xs hover:shadow-md hover:-translate-y-[1px] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3A]"
                >
                  Show {resultCount} {resultCount === 1 ? 'Property' : 'Properties'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};
