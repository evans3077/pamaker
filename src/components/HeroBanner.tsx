import React, { useState } from 'react';
import {
  ArrowDown,
  Building2,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { CurrencyCode } from '../types/property';
import { KENYAN_NODES } from '../data/properties';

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
  }) => void;
  onExploreAll: () => void;
}

const INTENT_TABS: { value: HeroQuickIntent; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'sale', label: 'Buy' },
  { value: 'rent', label: 'Rent' },
  { value: 'office', label: 'Offices' },
  { value: 'warehouse', label: 'Warehouses' },
  { value: 'land', label: 'Land & Plots' },
];

export const HeroBanner: React.FC<HeroBannerProps> = ({
  currency,
  onCurrencyChange,
  onQuickSearch,
  onExploreAll,
}) => {
  const [intent, setIntent] = useState<HeroQuickIntent>('all');
  const [query, setQuery] = useState('');
  const [locationNode, setLocationNode] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickSearch({ intent, query, locationNode });
  };

  return (
    <section
      aria-label="Savanna Estates Hero"
      className="relative w-full bg-[#FAF9F6] pb-6 sm:pb-8"
    >
      {/* High-Impact Full-Width Architectural Backdrop */}
      <div className="relative w-full min-h-[440px] sm:min-h-[490px] lg:min-h-[530px] bg-[#141517] flex items-center overflow-hidden">
        {!imgFailed ? (
          <img
            src="/src/assets/images/hero_savanna_estates_1795885425300.jpg"
            alt="Contemporary Kenyan stone and cedar estate overlooking the Nairobi skyline at twilight"
            referrerPolicy="no-referrer"
            fetchPriority="high"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#141517] via-[#1C2A24] to-[#2B241D] flex items-center justify-end pr-16 opacity-90"
          >
            <Building2 className="w-40 h-40 text-white/10" />
          </div>
        )}

        {/* Measured Multi-Stop Scrim for WCAG AA Legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#141517]/60 via-[#141517]/45 to-[#141517]/90"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#141517]/75 via-[#141517]/35 to-transparent"
        />

        {/* Value Proposition Content */}
        <div className="relative z-10 max-w-[1600px] mx-auto w-full px-4 lg:px-10 pt-8 sm:pt-10 pb-24 sm:pb-28">
          <div className="max-w-3xl space-y-3.5 sm:space-y-4">
            <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium tracking-wide text-[#E7E3D8]">
              <ShieldCheck
                className="w-4 h-4 text-[#7FD1B9] shrink-0"
                aria-hidden="true"
              />
              <span>
                Savanna Estates · EARB Registered · Zero Viewing Fees
              </span>
            </p>

            <h1 className="font-editorial text-[2.25rem] sm:text-5xl lg:text-[3.75rem] font-semibold text-white leading-[1.06] tracking-tight">
              Curated Homes, Offices &amp; Logistics Spaces Across Kenya.
            </h1>

            <p className="text-sm sm:text-base text-[#E7E3D8] max-w-2xl leading-relaxed">
              Explore verified residential estates in Karen and Runda, Grade-A
              offices in Westlands, and industrial godowns along Mombasa Road
              and Tatu City—complete with exact landmark wayfinding and live
              video tours.
            </p>

            <div className="pt-1.5 flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-2 text-xs text-[#E7E3D8]">
              <span>4.9 ★ Google Reviews</span>
              <span aria-hidden="true">·</span>
              <span>Verified Title Deeds</span>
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
          </div>
        </div>
      </div>

      {/* Integrated Quick-Search Bar Overlaying the Bottom of the Hero Image */}
      <div className="relative z-20 max-w-[1160px] mx-auto px-4 lg:px-6 -mt-16 sm:-mt-20">
        <form
          onSubmit={handleSubmit}
          aria-label="Quick property search"
          className="bg-white/95 backdrop-blur-md border border-[#E4E2DD] rounded-xl shadow-xl p-3 sm:p-4"
        >
          {/* Top Row: Intent/Vertical Tabs + Currency Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 sm:pb-3 mb-2.5 sm:mb-3 border-b border-[#E4E2DD]">
            <div
              role="group"
              aria-label="Quick search property vertical"
              className="flex flex-wrap items-center gap-1"
            >
              {INTENT_TABS.map((tab) => {
                const active = intent === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setIntent(tab.value)}
                    className={`px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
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
              className="inline-flex items-center p-0.5 bg-[#F2F0EB] rounded-lg border border-[#E4E2DD]"
            >
              <button
                type="button"
                aria-pressed={currency === 'KES'}
                onClick={() => onCurrencyChange('KES')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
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
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                  currency === 'USD'
                    ? 'bg-white text-[#141517] shadow-xs'
                    : 'text-[#54575F] hover:text-[#141517]'
                }`}
              >
                USD
              </button>
            </div>
          </div>

          {/* Bottom Row: Location Input + Kenyan Node Select + Search CTA */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-stretch">
            <div className="md:col-span-6 relative">
              <label htmlFor="hero-quick-location" className="sr-only">
                Search neighborhood, landmark, or Ref code
              </label>
              <Search
                className="w-4 h-4 text-[#54575F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="hero-quick-location"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Neighborhood, landmark, or Ref (e.g. JKIA, Sarit, Karen)..."
                className="w-full h-11 pl-10 pr-3 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-[#141517] placeholder:text-[#54575F] focus:outline-none focus:border-[#0F4C3A]"
              />
            </div>

            <div className="md:col-span-3 relative">
              <label htmlFor="hero-quick-node" className="sr-only">
                Select prime Kenyan corridor
              </label>
              <MapPin
                className="w-4 h-4 text-[#0F4C3A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="hero-quick-node"
                value={locationNode}
                onChange={(e) => setLocationNode(e.target.value)}
                className="w-full h-11 pl-9 pr-3 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-[#141517] focus:outline-none focus:border-[#0F4C3A]"
              >
                <option value="">All Kenyan Nodes</option>
                {KENYAN_NODES.map((node) => (
                  <option key={node} value={node}>
                    {node}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                className="w-full h-11 px-5 text-sm font-semibold text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C3A]"
              >
                Search Properties
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};
