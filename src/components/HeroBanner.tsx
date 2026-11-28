import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUpRight,
  Building2,
  MapPin,
  Pause,
  Play,
  Search,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { CurrencyCode, Property } from '../types/property';
import { KENYAN_NODES, PROPERTIES } from '../data/properties';
import { formatPropertyPrice } from '../utils/propertySearch';

export type HeroQuickIntent =
  | 'all'
  | 'sale'
  | 'rent'
  | 'office'
  | 'warehouse'
  | 'land';

interface HeroBannerProps {
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onQuickSearch: (params: {
    intent: HeroQuickIntent;
    query: string;
    locationNode: string;
    minBedrooms?: number | null;
    minSqft?: number | null;
    minAcres?: number | null;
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
  currency,
  onCurrencyChange,
  onQuickSearch,
  onExploreAll,
  onSelectFeaturedProperty,
}) => {
  const [intent, setIntent] = useState<HeroQuickIntent>('all');
  const [query, setQuery] = useState('');
  const [locationNode, setLocationNode] = useState('');
  const [specFilterValue, setSpecFilterValue] = useState('');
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

  const handleIntentChange = (nextIntent: HeroQuickIntent) => {
    setIntent(nextIntent);
    setSpecFilterValue('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericSpec = specFilterValue ? Number(specFilterValue) : null;
    const isCommercialIntent = intent === 'office' || intent === 'warehouse';
    const isLandIntent = intent === 'land';

    onQuickSearch({
      intent,
      query,
      locationNode,
      minBedrooms: !isCommercialIntent && !isLandIntent ? numericSpec : null,
      minSqft: isCommercialIntent ? numericSpec : null,
      minAcres: isLandIntent ? numericSpec : null,
    });
  };

  const isCommercial = intent === 'office' || intent === 'warehouse';
  const isLand = intent === 'land';

  return (
    <section
      aria-label="Savanna Estates Hero"
      className="relative w-full bg-[#FAF9F6] pb-4 sm:pb-6"
    >
      {/* Full-Width Animated Architectural Backdrop */}
      <div className="relative w-full min-h-[250px] sm:min-h-[450px] lg:min-h-[530px] bg-[#141517] flex items-center overflow-hidden">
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
        <div className="relative z-10 max-w-[1600px] mx-auto w-full px-4 lg:px-10 pt-5 sm:pt-10 pb-14 sm:pb-24 flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl space-y-2.5 sm:space-y-4"
          >
            <p className="inline-flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm font-medium tracking-wide text-[#E7E3D8]">
              <ShieldCheck
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#7FD1B9] shrink-0"
                aria-hidden="true"
              />
              <span>
                EARB Registered · Zero Viewing Fees
              </span>
            </p>

            <h1 className="font-editorial text-[1.75rem] sm:text-5xl lg:text-[3.75rem] font-semibold text-white leading-[1.08] tracking-tight">
              Curated Homes, Offices &amp; Logistics Spaces Across Kenya.
            </h1>

            <p className="sm:hidden text-xs text-[#E7E3D8] leading-snug">
              Ardhisasa-verified homes, Westlands offices &amp; Mombasa Rd godowns.
            </p>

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

      {/* Category-Adaptive Quick-Search Dock Overlaying Bottom of Hero */}
      <div className="relative z-20 max-w-[1200px] mx-auto px-4 lg:px-6 -mt-10 sm:-mt-16">
        <form
          onSubmit={handleSubmit}
          aria-label="Quick property search"
          className="bg-white/95 backdrop-blur-md border border-[#E4E2DD] rounded-xl shadow-xl p-2.5 sm:p-4"
        >
          {/* Top Row: Intent/Vertical Tabs + Currency Toggle */}
          <div className="flex items-center justify-between gap-2 pb-2 sm:pb-3 mb-2 sm:mb-3 border-b border-[#E4E2DD]">
            <div
              role="group"
              aria-label="Quick search property vertical"
              className="flex items-center gap-1 overflow-x-auto no-scrollbar"
            >
              {INTENT_TABS.map((tab) => {
                const active = intent === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleIntentChange(tab.value)}
                    className={`px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#0F4C3A] text-white'
                        : 'text-[#54575F] hover:text-[#141517] hover:bg-[#F2F0EB]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Quick search currency"
              className="inline-flex items-center p-0.5 bg-[#F2F0EB] rounded-lg border border-[#E4E2DD] shrink-0"
            >
              <button
                type="button"
                aria-pressed={currency === 'KES'}
                onClick={() => onCurrencyChange('KES')}
                className={`px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-semibold rounded-md transition-colors ${
                  currency === 'KES'
                    ? 'bg-white text-[#141517] shadow-xs'
                    : 'text-[#54575F] hover:text-[#141517]'
                }`}
              >
                KES
              </button>
              <button
                type="button"
                aria-pressed={currency === 'USD'}
                onClick={() => onCurrencyChange('USD')}
                className={`px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-semibold rounded-md transition-colors ${
                  currency === 'USD'
                    ? 'bg-white text-[#141517] shadow-xs'
                    : 'text-[#54575F] hover:text-[#141517]'
                }`}
              >
                USD
              </button>
            </div>
          </div>

          {/* Bottom Row: Compact 2-col mobile / 12-col desktop inputs */}
          <div className="grid grid-cols-2 md:grid-cols-12 gap-2 sm:gap-2.5 items-stretch">
            <div className="col-span-2 md:col-span-4 relative">
              <label htmlFor="hero-quick-location" className="sr-only">
                Search neighborhood, landmark, or Ref code
              </label>
              <Search
                className="w-4 h-4 text-[#54575F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="hero-quick-location"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Landmark, road, or Ref (JKIA, Sarit)..."
                className="w-full h-10 sm:h-11 pl-9 pr-3 text-xs sm:text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-[#141517] placeholder:text-[#54575F] focus:outline-none focus:border-[#0F4C3A]"
              />
            </div>

            <div className="col-span-1 md:col-span-3 relative">
              <label htmlFor="hero-quick-node" className="sr-only">
                Select prime Kenyan corridor
              </label>
              <MapPin
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0F4C3A] absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="hero-quick-node"
                value={locationNode}
                onChange={(e) => setLocationNode(e.target.value)}
                className="w-full h-10 sm:h-11 pl-8 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-[#141517] focus:outline-none focus:border-[#0F4C3A]"
              >
                <option value="">All Nodes</option>
                {KENYAN_NODES.map((node) => (
                  <option key={node} value={node}>
                    {node}
                  </option>
                ))}
              </select>
            </div>

            {/* Category-Adaptive 3rd Field */}
            <div className="col-span-1 md:col-span-3 relative">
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
                  onChange={(e) => setSpecFilterValue(e.target.value)}
                  className="w-full h-10 sm:h-11 pl-8 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-[#141517] focus:outline-none focus:border-[#0F4C3A]"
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
                  onChange={(e) => setSpecFilterValue(e.target.value)}
                  className="w-full h-10 sm:h-11 pl-8 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-[#141517] focus:outline-none focus:border-[#0F4C3A]"
                >
                  <option value="">Any Plot Size</option>
                  <option value="0.25">1/4 Acre+</option>
                  <option value="0.5">0.5 Acre+</option>
                </select>
              ) : (
                <select
                  id="hero-quick-spec"
                  value={specFilterValue}
                  onChange={(e) => setSpecFilterValue(e.target.value)}
                  className="w-full h-10 sm:h-11 pl-8 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-[#141517] focus:outline-none focus:border-[#0F4C3A]"
                >
                  <option value="">Any Beds</option>
                  <option value="2">2+ Bedrooms</option>
                  <option value="3">3+ Bedrooms</option>
                  <option value="4">4+ Bedrooms</option>
                  <option value="5">5+ Bedrooms</option>
                </select>
              )}
            </div>

            <div className="col-span-2 md:col-span-2">
              <button
                type="submit"
                className="w-full h-10 sm:h-11 px-4 text-xs sm:text-sm font-semibold text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C3A]"
              >
                Search
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};
