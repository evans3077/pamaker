import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUpRight,
  Building2,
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

export type { HeroQuickIntent };

interface HeroBannerProps {
  filters: SearchFilters;
  resultCount: number;
  currency: CurrencyCode;
  onQuickSearch: (params: {
    intent: HeroQuickIntent;
    locationNode: string;
    minBedrooms?: number | null;
    minSqft?: number | null;
    minAcres?: number | null;
    scrollToResults?: boolean;
  }) => void;
  onExploreAll: () => void;
  onSelectFeaturedProperty: (property: Property) => void;
}

const INTENT_TABS: { value: HeroQuickIntent; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'sale', label: 'Buy' },
  { value: 'rent', label: 'Rent' },
  { value: 'office', label: 'Offices' },
  { value: 'warehouse', label: 'Warehouses' },
  { value: 'land', label: 'Land & Plots' },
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

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'karen-villa',
    label: '01. Karen Villas',
    sublabel: '5-Bed Stone & Cedar Residence · 0.5 Acre Freehold',
    imageUrl: '/src/assets/images/hero_savanna_estates_1795885425300.jpg',
    alt: 'Contemporary Kenyan stone and cedar estate overlooking the Nairobi skyline at twilight',
    propertyRef: 'KE-RES-208',
  },
  {
    id: 'upperhill-office',
    label: '02. Grade-A Offices',
    sublabel: 'Westlands & Upper Hill Corporate Floors · Full Backup',
    imageUrl: '/src/assets/images/prop_upperhill_tower_1795886446595.jpg',
    alt: 'Modern glass curtain-wall Grade-A corporate office tower in Upper Hill Nairobi',
    propertyRef: 'KE-OFF-325',
  },
  {
    id: 'mombasa-logistics',
    label: '03. Logistics Parks',
    sublabel: 'Mombasa Rd & Tatu City Godowns · 40ft Container Yards',
    imageUrl: '/src/assets/images/prop_industrial_godown_1795886447599.jpg',
    alt: 'Modern Grade-A Kenyan industrial logistics park with cabro turning yard and loading docks',
    propertyRef: 'KE-WH-118',
  },
];

export const HeroBanner: React.FC<HeroBannerProps> = ({
  filters,
  resultCount,
  currency,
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

  // Collapse on outside pointer tap/click so users can inspect hero photography unobstructed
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
    PROPERTIES.find((p) => p.refCode === activeSlide.propertyRef) ?? PROPERTIES[0];

  const intent = deriveHeroIntentFromFilters(filters);
  const selectedNode =
    filters.locationNodes.length === 1 ? filters.locationNodes[0] : '';
  const isCommercial = intent === 'office' || intent === 'warehouse';
  const isLand = intent === 'land';

  const specFilterValue = isCommercial
    ? filters.minSqft !== null
      ? String(filters.minSqft)
      : ''
    : isLand
    ? filters.minAcres !== null
      ? String(filters.minAcres)
      : ''
    : filters.minBedrooms !== null
    ? String(filters.minBedrooms)
    : '';

  const emitSearch = (
    nextIntent: HeroQuickIntent,
    nextNode: string,
    nextSpec: string,
    scrollToResults = false
  ) => {
    const numericSpec = nextSpec ? Number(nextSpec) : null;
    const commercial = nextIntent === 'office' || nextIntent === 'warehouse';
    const land = nextIntent === 'land';

    onQuickSearch({
      intent: nextIntent,
      locationNode: nextNode,
      minBedrooms: !commercial && !land ? numericSpec : null,
      minSqft: commercial ? numericSpec : null,
      minAcres: land ? numericSpec : null,
      scrollToResults,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    emitSearch(intent, selectedNode, specFilterValue, true);
  };

  const glassSelectClass = isOverlayExpanded
    ? 'bg-[#FAF9F6] border-[#E4E2DD] text-[#141517] focus:border-[#0F4C3A]'
    : 'bg-transparent border-white/15 text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.85)] hover:bg-white/10 focus:bg-white focus:text-[#141517] focus:[text-shadow:none] [&_option]:text-[#141517] [&_option]:bg-white';

  return (
    <section
      aria-label="Savanna Estates Hero"
      className="relative w-full bg-[#141517] overflow-hidden"
    >
      {/* Prominent Media-First Hero Canvas (Full Bleed Photo/Video Backdrop) */}
      <div className="relative w-full min-h-[440px] sm:min-h-[540px] lg:min-h-[620px] xl:min-h-[650px] flex flex-col justify-between">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeSlide.id}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, transition: { duration: 0.25 } }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : {
                    opacity: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
                    scale: { duration: 5.5, ease: 'linear' },
                  }
            }
            className="absolute inset-0"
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
              <img
                src={activeSlide.imageUrl}
                alt={activeSlide.alt}
                width={1600}
                height={900}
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
          </motion.div>
        </AnimatePresence>

        {/* Measured Contrast Scrims: protect upper-left editorial copy while leaving lower hero photography luminous behind the resting glass bar */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#141517]/55 via-[#141517]/10 to-[#141517]/18 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#141517]/65 via-[#141517]/22 to-transparent pointer-events-none"
        />

        {/* Upper Editorial Focal Zone */}
        <div className="relative z-10 max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 pt-8 sm:pt-14 lg:pt-16 pb-4 flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl space-y-2.5 sm:space-y-4"
          >
            <p className="inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium tracking-wide text-[#E7E3D8]">
              <ShieldCheck
                className="w-4 h-4 text-[#7FD1B9] shrink-0"
                aria-hidden="true"
              />
              <span>EARB Registered · Zero Viewing Fees</span>
            </p>

            <h1 className="font-editorial text-[1.75rem] sm:text-5xl lg:text-[3.65rem] font-semibold text-white leading-[1.08] tracking-tight">
              Curated Homes, Offices &amp; Logistics Spaces Across Kenya.
            </h1>

            <p className="text-xs sm:text-base text-[#E7E3D8] max-w-2xl leading-relaxed line-clamp-2 sm:line-clamp-none">
              Explore Ardhisasa-verified residences in Karen and Runda, Grade-A
              offices in Westlands and Upper Hill, and 40ft container godowns
              along Mombasa Road and Tatu City.
            </p>

            <div className="pt-0.5 flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1.5 text-[11px] sm:text-xs text-[#E7E3D8]">
              <span className="font-semibold text-white">4.9 ★ Google Reviews (142)</span>
              <span aria-hidden="true">·</span>
              <span className="hidden sm:inline">Ardhisasa Title Checks</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="hidden md:inline">KES &amp; USD Transparency</span>
              <span aria-hidden="true" className="hidden md:inline">·</span>
              <button
                type="button"
                onClick={onExploreAll}
                className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#7FD1B9] transition-colors focus-visible:outline-2 focus-visible:outline-white rounded"
              >
                <span>Browse Map &amp; Listings</span>
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>

          {/* Architectural Showcase Controls + Featured Asset Spotlight */}
          <div className="hidden lg:flex flex-col items-end gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onSelectFeaturedProperty(featuredProperty)}
              className="w-80 text-left p-4 rounded-xl bg-[#141517]/55 backdrop-blur-md border border-white/20 hover:bg-[#141517]/80 hover:border-white/40 transition-all group"
            >
              <div className="flex items-center justify-between text-[11px] text-[#E7E3D8] font-mono">
                <span>Featured · {featuredProperty.refCode}</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 text-[#7FD1B9] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                  aria-hidden="true"
                />
              </div>
              <p
                title={featuredProperty.title}
                className="text-sm font-semibold text-white mt-1 line-clamp-2 leading-snug"
              >
                {featuredProperty.title}
              </p>
              <p className="text-xs text-[#E7E3D8] mt-1 tabular-nums">
                {featuredProperty.locationNode} ·{' '}
                {formatPropertyPrice(featuredProperty, currency)}
              </p>
            </button>

            <div className="flex items-center gap-1.5 bg-[#141517]/55 backdrop-blur-md border border-white/20 rounded-lg p-1">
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
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#141517]'
                        : 'text-[#E7E3D8] hover:text-white'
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
                className="p-1 text-[#E7E3D8] hover:text-white rounded"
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

        {/* Bottom Subtle Glass Filter Overlay (almost transparent at rest; reveals crisp clarity on hover / focus / tap) */}
        <div className="relative z-20 max-w-[1200px] mx-auto w-full px-3 sm:px-6 pb-4 sm:pb-7 pt-2">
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
            aria-label="Property category and corridor launcher"
            className={`rounded-xl border transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isOverlayExpanded
                ? 'bg-white/95 backdrop-blur-xl border-[#E4E2DD] text-[#141517] shadow-2xl p-2.5 sm:p-3.5 space-y-2 sm:space-y-3'
                : 'bg-[#141517]/[0.10] backdrop-blur-[2px] border-white/15 text-white p-1.5 sm:p-2 space-y-1 sm:space-y-1.5 hover:border-white/30'
            }`}
          >
            {/* Intent Tabs + Expand/Collapse Handle */}
            <div
              className={`flex items-start sm:items-center justify-between gap-2 pb-1 sm:pb-1.5 border-b transition-colors duration-200 ${
                isOverlayExpanded ? 'border-[#E4E2DD]' : 'border-white/10'
              }`}
            >
              <div
                role="group"
                aria-label="Quick search property vertical"
                className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-1 flex-1"
              >
                {INTENT_TABS.map((tab) => {
                  const active = intent === tab.value;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => emitSearch(tab.value, selectedNode, '', false)}
                      className={`px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-semibold rounded-lg transition-colors whitespace-nowrap text-center focus-visible:outline-2 focus-visible:outline-offset-1 ${
                        active
                          ? isOverlayExpanded
                            ? 'bg-[#0F4C3A] text-white focus-visible:outline-[#0F4C3A]'
                            : 'bg-white/15 text-white border border-white/30 [text-shadow:0_1px_3px_rgba(0,0,0,0.85)] focus-visible:outline-white'
                          : isOverlayExpanded
                          ? 'text-[#54575F] hover:text-[#141517] bg-[#FAF9F6] sm:bg-transparent hover:bg-[#F2F0EB] focus-visible:outline-[#0F4C3A]'
                          : 'text-white/95 hover:text-white bg-transparent hover:bg-white/10 [text-shadow:0_1px_3px_rgba(0,0,0,0.85)] focus-visible:outline-white'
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
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#54575F] hover:text-[#141517] hover:bg-[#F2F0EB] rounded-md transition-colors shrink-0"
                >
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Minimize</span>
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
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-white/95 hover:text-white hover:bg-white/10 rounded-md transition-colors shrink-0 [text-shadow:0_1px_3px_rgba(0,0,0,0.85)]"
                >
                  <Sliders className="w-3 h-3" aria-hidden="true" />
                  <span className="hidden sm:inline">Expand</span>
                </button>
              )}
            </div>

            {/* Corridor + Adaptive Spec + Live Result Jump CTA */}
            <div className="grid grid-cols-2 md:grid-cols-12 gap-1.5 sm:gap-2.5 items-stretch">
              <div className="col-span-1 md:col-span-4 relative">
                <label htmlFor="hero-quick-node" className="sr-only">
                  Select prime Kenyan corridor
                </label>
                <MapPin
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                    isOverlayExpanded ? 'text-[#0F4C3A]' : 'text-[#7FD1B9]'
                  }`}
                  aria-hidden="true"
                />
                <select
                  id="hero-quick-node"
                  value={selectedNode}
                  onChange={(e) =>
                    emitSearch(intent, e.target.value, specFilterValue, false)
                  }
                  className={`w-full h-9 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm border rounded-lg transition-colors focus:outline-none ${glassSelectClass}`}
                >
                  <option value="">All Kenyan Nodes</option>
                  {KENYAN_NODES.map((node) => (
                    <option key={node} value={node}>
                      {node}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-1 md:col-span-4 relative">
                <label htmlFor="hero-quick-spec" className="sr-only">
                  {isCommercial
                    ? 'Minimum floor area'
                    : isLand
                    ? 'Minimum plot size'
                    : 'Minimum bedrooms'}
                </label>
                <Sliders
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                    isOverlayExpanded ? 'text-[#9A6B3E]' : 'text-[#E7E3D8]'
                  }`}
                  aria-hidden="true"
                />
                {isCommercial ? (
                  <select
                    id="hero-quick-spec"
                    value={specFilterValue}
                    onChange={(e) =>
                      emitSearch(intent, selectedNode, e.target.value, false)
                    }
                    className={`w-full h-9 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm border rounded-lg transition-colors focus:outline-none ${glassSelectClass}`}
                  >
                    <option value="">Any Sq. Ft.</option>
                    <option value="2000">2,000+ Sq. Ft.</option>
                    <option value="4000">4,000+ Sq. Ft.</option>
                    <option value="8000">8,000+ Sq. Ft.</option>
                    <option value="12000">12,000+ Sq. Ft.</option>
                  </select>
                ) : isLand ? (
                  <select
                    id="hero-quick-spec"
                    value={specFilterValue}
                    onChange={(e) =>
                      emitSearch(intent, selectedNode, e.target.value, false)
                    }
                    className={`w-full h-9 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm border rounded-lg transition-colors focus:outline-none ${glassSelectClass}`}
                  >
                    <option value="">Any Plot Size</option>
                    <option value="0.25">1/4 Acre+</option>
                    <option value="0.5">0.5 Acre+</option>
                  </select>
                ) : (
                  <select
                    id="hero-quick-spec"
                    value={specFilterValue}
                    onChange={(e) =>
                      emitSearch(intent, selectedNode, e.target.value, false)
                    }
                    className={`w-full h-9 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm border rounded-lg transition-colors focus:outline-none ${glassSelectClass}`}
                  >
                    <option value="">Any Beds</option>
                    <option value="2">2+ Bedrooms</option>
                    <option value="3">3+ Bedrooms</option>
                    <option value="4">4+ Bedrooms</option>
                    <option value="5">5+ Bedrooms</option>
                  </select>
                )}
              </div>

              <div className="col-span-2 md:col-span-4">
                <button
                  type="submit"
                  className={`w-full h-9 sm:h-10 px-4 text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    isOverlayExpanded
                      ? 'text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] focus-visible:outline-[#0F4C3A]'
                      : 'text-white bg-white/[0.06] hover:bg-white/15 border border-white/25 [text-shadow:0_1px_3px_rgba(0,0,0,0.85)] focus-visible:outline-white'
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
