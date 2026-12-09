import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Building2,
  ChevronDown,
  MapPin,
  Minimize2,
  Pause,
  Play,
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

  const glassSelectClass = isOverlayExpanded
    ? 'bg-[#FAF9F6] border-[#E4E2DD] text-[#141517] hover:bg-white hover:border-[#1B5E3A]/55 focus:bg-white focus:border-[#1B5E3A] focus:ring-2 focus:ring-[#1B5E3A]/15 cursor-pointer'
    : 'bg-transparent border-white/20 text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.85)] hover:bg-white/15 hover:border-white/45 focus:bg-white focus:text-[#141517] focus:[text-shadow:none] [&_option]:text-[#141517] [&_option]:bg-white cursor-pointer';

  return (
    <section
      aria-label="Pamaker Homes & Properties Kenya Hero"
      className="relative w-full bg-[#141517] overflow-hidden"
    >
      <div className="relative w-full min-h-[370px] sm:min-h-[540px] lg:min-h-[620px] xl:min-h-[650px] flex flex-col justify-end sm:justify-between">
        <div
          key={activeSlide.id}
          className="absolute inset-0 transition-opacity duration-300"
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
            <OptimizedImage
              src={activeSlide.imageUrl}
              sizes="100vw"
              alt={activeSlide.alt}
              width={1280}
              height={714}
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
          ) : (
            <div
              aria-hidden="true"
              className="w-full h-full bg-gradient-to-br from-[#141517] via-[#1C2A24] to-[#2B241D] flex items-center justify-end pr-16 opacity-90"
            >
              <Building2 className="w-40 h-40 text-white/10" />
            </div>
          )}
        </div>

        {/* Measured Contrast Scrims — open upper photo on mobile, deep contrast at bottom */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#141517]/95 via-[#141517]/55 via-55% to-transparent sm:bg-gradient-to-b sm:from-[#141517]/55 sm:via-[#141517]/10 sm:to-[#141517]/18 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute inset-0 bg-gradient-to-r from-[#141517]/65 via-[#141517]/22 to-transparent pointer-events-none"
        />

        {/* Upper Editorial Focal Zone */}
        <div className="relative z-10 max-w-[1600px] mx-auto w-full px-3.5 sm:px-6 lg:px-10 pt-24 sm:pt-14 lg:pt-16 pb-2 sm:pb-4 flex flex-col lg:flex-row lg:items-end justify-between gap-2.5 sm:gap-6 lg:gap-8">
          <div className="max-w-3xl space-y-1.5 sm:space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="inline-flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm font-medium tracking-wide text-[#E7E3D8] whitespace-nowrap">
                <ShieldCheck
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C89B3C] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Pamaker Homes
                  <span className="hidden sm:inline"> &amp; Properties Kenya</span>
                  {' · @pamaker_ke'}
                </span>
              </p>

              {/* Compact slide indicator dots on mobile & tablet (< lg) */}
              <div
                className="flex lg:hidden items-center gap-1.5 shrink-0"
                role="group"
                aria-label="Featured showcase slides"
              >
                {HERO_SLIDES.map((slide, idx) => {
                  const active = idx === activeSlideIndex;
                  return (
                    <button
                      key={`dot-${slide.id}`}
                      type="button"
                      aria-label={`Show slide ${slide.label}`}
                      aria-pressed={active}
                      onClick={() => {
                        setActiveSlideIndex(idx);
                        setIsPlaying(false);
                      }}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        active
                          ? 'w-5 bg-[#C89B3C]'
                          : 'w-1.5 bg-white/45 hover:bg-white/75'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <h1 className="font-editorial text-[1.4rem] leading-[1.14] sm:text-5xl lg:text-[3.5rem] sm:leading-[1.08] font-semibold text-white tracking-tight text-balance max-w-md sm:max-w-3xl">
              Curated Homes, Estates, Land &amp; Spaces Across Kenya.
            </h1>

            <p className="hidden sm:block text-base text-[#E7E3D8] max-w-2xl leading-relaxed">
              Guiding homeowners, tenants, and investors with strategic insights across{' '}
              Karen, Old Kitisuru, Nyari South, Westlands, Kileleshwa, Kilimani &amp; Lavington.
            </p>

            <div className="pt-0.5 flex flex-wrap items-center gap-x-2.5 sm:gap-x-4 gap-y-1 text-[11px] sm:text-xs text-[#E7E3D8]">
              <span className="font-semibold text-white">
                19.5K+ Community
                <span className="hidden sm:inline"> · 18,700+ Properties Marketed</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>4.9 ★ Reviews</span>
              <span aria-hidden="true" className="hidden md:inline">·</span>
              <span className="hidden md:inline">KES &amp; USD Transparency</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onExploreAll}
                className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#D9B45B] transition-colors focus-visible:outline-2 focus-visible:outline-white rounded py-0.5"
              >
                <span>Browse Listings</span>
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Clean 1-line spotlight link on mobile/tablet (< lg) instead of stacked card boxes */}
            <button
              type="button"
              onClick={() => onSelectFeaturedProperty(featuredProperty)}
              className="lg:hidden flex items-center gap-1.5 w-full text-left text-[11px] font-medium text-[#E7E3D8] hover:text-white transition-colors pt-0.5 cursor-pointer"
            >
              <span className="font-mono text-[#D9B45B] shrink-0">
                Featured ·
              </span>
              <span className="truncate text-white/95">
                {featuredProperty.title}
              </span>
              <span className="shrink-0 font-semibold text-[#F2D58B] tabular-nums">
                · {formatPropertyPrice(featuredProperty, currency)}
              </span>
              <ArrowUpRight
                className="w-3.5 h-3.5 text-[#C89B3C] shrink-0"
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Desktop Architectural Showcase Controls + Featured Asset Spotlight */}
          <div className="hidden lg:flex flex-col items-end gap-3 w-auto shrink-0">
            <button
              type="button"
              onClick={() => onSelectFeaturedProperty(featuredProperty)}
              className="w-80 text-left p-4 rounded-xl bg-[#14452B]/80 backdrop-blur-md border border-[#C89B3C]/45 hover:bg-[#14452B]/90 hover:border-[#C89B3C] hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(20,69,43,0.45)] transition-all duration-200 group cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#D9B45B] font-mono">
                <span className="truncate">Featured · {featuredProperty.refCode}</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 text-[#C89B3C] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0"
                  aria-hidden="true"
                />
              </div>
              <p
                title={featuredProperty.title}
                className="text-sm font-semibold text-white group-hover:text-[#F2D58B] transition-colors mt-1 line-clamp-2 leading-snug"
              >
                {featuredProperty.title}
              </p>
              <p className="text-xs text-[#DCE8E0] mt-1 tabular-nums">
                {featuredProperty.locationNode} ·{' '}
                {formatPropertyPrice(featuredProperty, currency)}
              </p>
            </button>

            <div className="flex items-center gap-1 max-w-full bg-[#14452B]/75 backdrop-blur-md border border-[#C89B3C]/35 rounded-lg p-1">
              {HERO_SLIDES.map((slide, idx) => {
                const active = idx === activeSlideIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setActiveSlideIndex(idx);
                      setIsPlaying(false);
                    }}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#C89B3C] text-[#141517] font-semibold shadow-xs'
                        : 'text-[#E7EFEA] hover:text-white hover:bg-white/15'
                    }`}
                  >
                    {slide.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Pause showcase motion' : 'Play showcase motion'}
                className="p-1 text-[#E7E3D8] hover:text-white hover:bg-white/15 rounded transition-colors shrink-0 cursor-pointer"
              >
                {isPlaying && !prefersReducedMotion ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Subtle Glass Filter Overlay */}
        <div className="relative z-20 max-w-[1200px] mx-auto w-full px-3.5 sm:px-6 pb-3 sm:pb-7 pt-1 sm:pt-2">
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
            className={`rounded-xl border p-1.5 sm:p-3 space-y-2 sm:space-y-2.5 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isOverlayExpanded
                ? 'bg-white/95 backdrop-blur-xl border-[#C89B3C]/40 text-[#141517] shadow-[0_20px_50px_rgba(20,21,23,0.28)]'
                : 'bg-[#141517]/[0.10] backdrop-blur-[2px] border-white/20 text-white hover:border-white/35'
            }`}
          >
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
                className={`inline-flex items-center gap-2 min-h-[44px] px-3 text-xs font-semibold rounded-lg border transition-colors ${
                  isOverlayExpanded
                    ? 'bg-[#FAF9F6] text-[#141517] border-[#E4E2DD]'
                    : 'bg-white/15 text-white border-white/30'
                }`}
              >
                <Sliders className="w-3.5 h-3.5 text-[#C89B3C]" aria-hidden="true" />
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
                className={`min-h-[44px] px-4 text-xs font-semibold rounded-lg transition-all tabular-nums whitespace-nowrap shrink-0 ${
                  isOverlayExpanded
                    ? 'text-white bg-[#1B5E3A] hover:bg-[#14452B]'
                    : 'text-white bg-[#1B5E3A]/90 border border-[#C89B3C]/50'
                }`}
              >
                Show {resultCount}
              </button>
            </div>

            {/* Intent Tabs + Expand/Collapse Handle */}
            <div
              className={`${
                isMobileQuickOpen ? 'flex' : 'hidden sm:flex'
              } items-center justify-between gap-2 pb-1.5 border-b transition-colors duration-200 ${
                isOverlayExpanded ? 'border-[#E4E2DD]' : 'border-white/15'
              }`}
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
                      className={`min-h-[36px] sm:min-h-0 px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-semibold rounded-lg border transition-all duration-150 whitespace-nowrap shrink-0 text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 ${
                        active
                          ? isOverlayExpanded
                            ? 'bg-[#1B5E3A] hover:bg-[#14452B] text-white border-[#1B5E3A] shadow-xs focus-visible:outline-[#1B5E3A]'
                            : 'bg-white/20 text-white border-white/35 [text-shadow:0_1px_3px_rgba(0,0,0,0.85)] focus-visible:outline-white'
                          : isOverlayExpanded
                          ? 'text-[#54575F] border-transparent hover:text-[#1B5E3A] bg-[#FAF9F6] sm:bg-transparent hover:bg-[#F3F8F5] hover:border-[#1B5E3A]/20 focus-visible:outline-[#1B5E3A]'
                          : 'text-white/95 border-transparent hover:text-white bg-transparent hover:bg-white/15 hover:border-white/20 [text-shadow:0_1px_3px_rgba(0,0,0,0.85)] focus-visible:outline-white'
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
                  className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#54575F] hover:text-[#141517] hover:bg-[#F2F0EB] rounded-md transition-colors shrink-0 cursor-pointer"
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
                  className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-white/95 hover:text-white hover:bg-white/15 rounded-md transition-colors shrink-0 cursor-pointer [text-shadow:0_1px_3px_rgba(0,0,0,0.85)]"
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
              } grid-cols-2 md:grid-cols-12 gap-1.5 sm:gap-2.5 items-stretch`}
            >
              <div className="col-span-1 md:col-span-4 relative">
                <label htmlFor="hero-quick-node" className="sr-only">
                  Select Nairobi neighborhood
                </label>
                <MapPin
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                    isOverlayExpanded ? 'text-[#1B5E3A]' : 'text-[#D9B45B]'
                  }`}
                  aria-hidden="true"
                />
                <select
                  id="hero-quick-node"
                  name="neighborhood"
                  value={selectedNode}
                  onChange={(e) =>
                    emitSearch(intent, e.target.value, specFilterValue, false)
                  }
                  className={`w-full h-11 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm border rounded-lg transition-colors focus:outline-none ${glassSelectClass}`}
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
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                    isOverlayExpanded ? 'text-[#C89B3C]' : 'text-[#E7E3D8]'
                  }`}
                  aria-hidden="true"
                />
                <select
                  id="hero-quick-spec"
                  name="minBedrooms"
                  value={specFilterValue}
                  onChange={(e) =>
                    emitSearch(intent, selectedNode, e.target.value, false)
                  }
                  className={`w-full h-11 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm border rounded-lg transition-colors focus:outline-none ${glassSelectClass}`}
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
                  className={`w-full h-10 px-4 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-150 whitespace-nowrap tabular-nums cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    isOverlayExpanded
                      ? 'text-white bg-[#1B5E3A] hover:bg-[#14452B] hover:shadow-md hover:-translate-y-[1px] active:translate-y-0 focus-visible:outline-[#1B5E3A]'
                      : 'text-white bg-white/[0.08] hover:bg-white/20 border border-white/25 hover:border-white/45 [text-shadow:0_1px_3px_rgba(0,0,0,0.85)] focus-visible:outline-white'
                  }`}
                >
                  Show {resultCount} {resultCount === 1 ? 'Property' : 'Properties'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
