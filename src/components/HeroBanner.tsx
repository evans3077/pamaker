import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUpRight,
  Building2,
  MapPin,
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

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [isPlaying]);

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

  return (
    <section
      aria-label="Savanna Estates Hero"
      className="relative w-full bg-[#FAF9F6] pb-2 sm:pb-5"
    >
      {/* Full-Width Animated Architectural Backdrop */}
      <div className="relative w-full min-h-[144px] sm:min-h-[420px] lg:min-h-[500px] bg-[#141517] flex items-center overflow-hidden">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 1.1, ease: [0.16, 1, 0.3, 1] },
              scale: { duration: 7.5, ease: 'linear' },
            }}
            className="absolute inset-0"
          >
            {!failedImages[activeSlide.id] ? (
              <img
                src={activeSlide.imageUrl}
                alt={activeSlide.alt}
                referrerPolicy="no-referrer"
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

        {/* Measured Multi-Stop Contrast Scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#141517]/60 via-[#141517]/45 to-[#141517]/90"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#141517]/80 via-[#141517]/40 to-transparent"
        />

        {/* Hero Editorial Content + Featured Asset Card */}
        <div className="relative z-10 max-w-[1600px] mx-auto w-full px-4 lg:px-10 pt-3 sm:pt-10 pb-7 sm:pb-20 flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl space-y-1.5 sm:space-y-4"
          >
            <p className="inline-flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm font-medium tracking-wide text-[#E7E3D8]">
              <ShieldCheck
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#7FD1B9] shrink-0"
                aria-hidden="true"
              />
              <span>EARB Registered · Zero Viewing Fees</span>
            </p>

            <h1 className="font-editorial text-[1.4rem] sm:text-5xl lg:text-[3.5rem] font-semibold text-white leading-[1.08] tracking-tight">
              Curated Homes, Offices &amp; Logistics Spaces Across Kenya.
            </h1>

            <p className="hidden sm:block text-sm sm:text-base text-[#E7E3D8] max-w-2xl leading-relaxed">
              Explore Ardhisasa-verified residences in Karen and Runda, Grade-A
              offices in Westlands and Upper Hill, and 40ft container godowns
              along Mombasa Road and Tatu City.
            </p>

            <div className="hidden sm:flex pt-1 flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#E7E3D8]">
              <span className="font-semibold text-white">4.9 ★ Google Reviews (142)</span>
              <span aria-hidden="true">·</span>
              <span>Ardhisasa Title Checks</span>
              <span aria-hidden="true">·</span>
              <span>KES &amp; USD Transparency</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onExploreAll}
                className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#7FD1B9] transition-colors"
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
              className="w-80 text-left p-4 rounded-xl bg-[#141517]/75 backdrop-blur-md border border-white/15 hover:border-white/35 transition-colors group"
            >
              <div className="flex items-center justify-between text-[11px] text-[#E7E3D8] font-mono">
                <span>Featured · {featuredProperty.refCode}</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 text-[#7FD1B9] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                  aria-hidden="true"
                />
              </div>
              <p className="text-sm font-semibold text-white mt-1 line-clamp-1">
                {featuredProperty.title}
              </p>
              <p className="text-xs text-[#E7E3D8] mt-1 tabular-nums">
                {featuredProperty.locationNode} ·{' '}
                {formatPropertyPrice(featuredProperty, currency)}
              </p>
            </button>

            <div className="flex items-center gap-1.5 bg-[#141517]/75 backdrop-blur-md border border-white/15 rounded-lg p-1">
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
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Unified Intent & Corridor Launcher Dock (synced two-way with search filters; single keyword search lives below in sticky WorkspaceToolbar) */}
      <div className="relative z-20 max-w-[1200px] mx-auto px-3 sm:px-4 lg:px-6 -mt-4 sm:-mt-12">
        <form
          onSubmit={handleSubmit}
          aria-label="Property category and corridor launcher"
          className="bg-white/95 backdrop-blur-md border border-[#E4E2DD] rounded-xl shadow-lg p-2 sm:p-3.5 space-y-2 sm:space-y-3"
        >
          {/* Intent Tabs — wrap cleanly on 390px so all 6 options stay visible without clipping */}
          <div
            role="group"
            aria-label="Quick search property vertical"
            className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-1 pb-2 border-b border-[#E4E2DD]"
          >
            {INTENT_TABS.map((tab) => {
              const active = intent === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => emitSearch(tab.value, selectedNode, '', false)}
                  className={`px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition-colors whitespace-nowrap text-center ${
                    active
                      ? 'bg-[#0F4C3A] text-white'
                      : 'text-[#54575F] hover:text-[#141517] bg-[#FAF9F6] sm:bg-transparent hover:bg-[#F2F0EB]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Corridor + Adaptive Spec + Live Result Jump CTA */}
          <div className="grid grid-cols-2 md:grid-cols-12 gap-1.5 sm:gap-2.5 items-stretch">
            <div className="col-span-1 md:col-span-4 relative">
              <label htmlFor="hero-quick-node" className="sr-only">
                Select prime Kenyan corridor
              </label>
              <MapPin
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0F4C3A] absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="hero-quick-node"
                value={selectedNode}
                onChange={(e) =>
                  emitSearch(intent, e.target.value, specFilterValue, false)
                }
                className="w-full h-9 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-[#141517] focus:outline-none focus:border-[#0F4C3A]"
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
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#9A6B3E] absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              {isCommercial ? (
                <select
                  id="hero-quick-spec"
                  value={specFilterValue}
                  onChange={(e) =>
                    emitSearch(intent, selectedNode, e.target.value, false)
                  }
                  className="w-full h-9 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-[#141517] focus:outline-none focus:border-[#0F4C3A]"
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
                  className="w-full h-9 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-[#141517] focus:outline-none focus:border-[#0F4C3A]"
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
                  className="w-full h-9 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-[#141517] focus:outline-none focus:border-[#0F4C3A]"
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
                className="w-full h-9 sm:h-10 px-4 text-xs sm:text-sm font-semibold text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg transition-colors whitespace-nowrap tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C3A]"
              >
                Show {resultCount} {resultCount === 1 ? 'Property' : 'Properties'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};
