import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  Home,
  KeyRound,
  MapPin,
  Sparkles,
  Trees,
  Warehouse,
} from 'lucide-react';
import {
  CorridorConfigItem,
  CurrencyCode,
  Property,
  PropertyCategory,
} from '../types/property';
import { LOCATION_HUBS } from '../data/locations';
import {
  computeNodeInventoryStats,
  computeVerticalCounts,
} from '../utils/propertySearch';
import {
  classifyLocationSector,
  CORRIDOR_LANDING_PRESETS,
  LocationSectorFilter,
} from '../utils/navigation';
import { FaqSection } from '../components/FaqSection';

interface LocationsPageProps {
  properties: Property[];
  activeNodes: string[];
  currency: CurrencyCode;
  onSelectLocationNode: (nodeName: string) => void;
  onSelectVertical: (category: Exclude<PropertyCategory, 'all'>) => void;
  onBackToProperties: () => void;
  corridors?: CorridorConfigItem[];
}

const SECTOR_TABS: { value: LocationSectorFilter; label: string }[] = [
  { value: 'all', label: `All Nairobi Hubs (${LOCATION_HUBS.length})` },
  { value: 'urban_suites', label: 'Apartments & Short-Stay' },
  { value: 'luxury_villas', label: 'Villas & Estates' },
  { value: 'growth_corridors', label: 'Kiambu Rd & Kitengela' },
];

export const LocationsPage: React.FC<LocationsPageProps> = ({
  properties,
  activeNodes,
  currency,
  onSelectLocationNode,
  onSelectVertical,
  onBackToProperties,
  corridors,
}) => {
  const [sectorFilter, setSectorFilter] =
    useState<LocationSectorFilter>('all');
  const counts = useMemo(() => computeVerticalCounts(properties), [properties]);

  const filteredHubs = useMemo(() => {
    if (sectorFilter === 'all') return LOCATION_HUBS;
    return LOCATION_HUBS.filter(
      (hub) => classifyLocationSector(hub) === sectorFilter
    );
  }, [sectorFilter]);

  const verticalCards: {
    category: Exclude<PropertyCategory, 'all'>;
    label: string;
    benchmarkKes: string;
    benchmarkUsd: string;
    note: string;
    icon: React.ReactNode;
  }[] = [
    {
      category: 'apartments',
      label: 'Apartments & Suites',
      benchmarkKes: 'From KES 50K/mo',
      benchmarkUsd: 'From $ 388/mo',
      note: 'Kilimani, Kileleshwa & Westlands',
      icon: <Building2 className="w-4 h-4 text-[#1B5E3A]" aria-hidden="true" />,
    },
    {
      category: 'penthouses',
      label: 'Penthouses',
      benchmarkKes: 'From KES 57M',
      benchmarkUsd: 'From $ 442K',
      note: 'Kileleshwa & General Mathenge',
      icon: <Sparkles className="w-4 h-4 text-[#C89B3C]" aria-hidden="true" />,
    },
    {
      category: 'villas',
      label: 'Villas & Townhouses',
      benchmarkKes: 'KES 110M – 540M',
      benchmarkUsd: 'From $ 4,500/mo',
      note: 'Karen, Old Kitisuru, Nyari & Lavington',
      icon: <Home className="w-4 h-4 text-[#1B5E3A]" aria-hidden="true" />,
    },
    {
      category: 'short-stay',
      label: 'Airbnb & Short-Stay',
      benchmarkKes: 'Curated On Request',
      benchmarkUsd: 'Curated On Request',
      note: 'Kilimani, Westlands & GTC',
      icon: <KeyRound className="w-4 h-4 text-[#C89B3C]" aria-hidden="true" />,
    },
    {
      category: 'land',
      label: 'Land & Plots',
      benchmarkKes: 'Off-Market Briefs',
      benchmarkUsd: 'Off-Market Briefs',
      note: 'Karen, Redhill & Growth Belts',
      icon: <Trees className="w-4 h-4 text-[#1B5E3A]" aria-hidden="true" />,
    },
    {
      category: 'offices',
      label: 'Commercial & Offices',
      benchmarkKes: 'Off-Market Briefs',
      benchmarkUsd: 'Off-Market Briefs',
      note: 'Westlands, Riverside & Upper Hill',
      icon: <Briefcase className="w-4 h-4 text-[#1B5E3A]" aria-hidden="true" />,
    },
    {
      category: 'warehouses',
      label: 'Warehouses & Godowns',
      benchmarkKes: 'Off-Market Briefs',
      benchmarkUsd: 'Off-Market Briefs',
      note: 'Industrial Logistics Corridors',
      icon: <Warehouse className="w-4 h-4 text-[#C89B3C]" aria-hidden="true" />,
    },
  ];

  return (
    <>
      <main
        id="main-content"
        tabIndex={-1}
        aria-label="Nairobi Property Neighborhoods and Investment Nodes"
        className="bg-[#FAF9F6] border-b border-[#E4E2DD] py-10 lg:py-14 focus:outline-none"
      >
        <div className="max-w-[1600px] mx-auto px-4 lg:px-6 space-y-10">
          {/* Page Header */}
          <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#E4E2DD]">
            <div className="space-y-2 max-w-3xl">
              <button
                type="button"
                onClick={onBackToProperties}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B5E3A] hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to Properties Search</span>
              </button>
              <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#141517] leading-tight">
                Prime Nairobi Neighborhoods &amp; Investment Hubs
              </h1>
              <p className="text-sm sm:text-base text-[#54575F] leading-relaxed">
                Compare residential purchase and rental ranges near Sarit
                Centre, Yaya Centre, the French School, Kasuku Centre, Valley
                Arcade, and UN Gigiri across Pamaker&apos;s 12 Nairobi &amp;
                satellite corridors—then jump straight into verified listings.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter Kenyan hubs by sector"
              className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F0EB] rounded-lg border border-[#E4E2DD]"
            >
              {SECTOR_TABS.map((tab) => {
                const active = sectorFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSectorFilter(tab.value)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#141517] shadow-xs'
                        : 'text-[#54575F] hover:text-[#141517]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* All Matching Kenyan Corridor Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredHubs.map((hub) => {
              const stats = computeNodeInventoryStats(properties, hub.name);
              const isActiveFilter = activeNodes.includes(hub.name);
              const landingRoute = corridors
                ? corridors.find(
                    (preset) =>
                      preset.enabled && preset.locationNode === hub.name
                  )
                : CORRIDOR_LANDING_PRESETS.find(
                    (preset) => preset.locationNode === hub.name
                  );
              return (
                <article
                  key={hub.id}
                  className={`p-6 bg-white rounded-xl border transition-colors flex flex-col justify-between gap-5 ${
                    isActiveFilter
                      ? 'border-[#1B5E3A] shadow-sm'
                      : 'border-[#E4E2DD] hover:border-[#1B5E3A]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#1B5E3A]">
                        <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {hub.name} · {hub.county} County
                        </span>
                      </span>
                      <span className="font-mono tabular-nums text-[#141517] font-medium">
                        {hub.benchmarkRate}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_148px] gap-4 items-center">
                      <div>
                        <h2 className="font-editorial text-2xl font-semibold text-[#141517]">
                          {hub.name}
                        </h2>
                        <p className="text-xs font-medium text-[#C89B3C] mt-0.5">
                          {hub.nodeType}
                        </p>
                        <p className="text-xs text-[#141517] mt-2 leading-snug">
                          <span className="font-semibold text-[#1B5E3A]">
                            Best For:
                          </span>{' '}
                          {hub.bestFor}
                        </p>
                      </div>

                      {/* Schematic Corridor Mini-Map */}
                      <div
                        aria-hidden="true"
                        className="rounded-lg border border-[#E4E2DD] bg-[#FAF9F6] p-2 space-y-1"
                      >
                        <svg
                          viewBox="0 0 140 72"
                          className="w-full h-16 overflow-visible"
                        >
                          <line
                            x1="8"
                            y1="22"
                            x2="132"
                            y2="22"
                            stroke="#E4E2DD"
                            strokeWidth="1"
                            strokeDasharray="3 3"
                          />
                          <line
                            x1="8"
                            y1="50"
                            x2="132"
                            y2="50"
                            stroke="#E4E2DD"
                            strokeWidth="1"
                            strokeDasharray="3 3"
                          />
                          <path
                            d="M 10 58 Q 62 34 130 18"
                            fill="none"
                            stroke="#C8C2B4"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          />
                          <path
                            d="M 24 12 L 108 62"
                            fill="none"
                            stroke="#D8D2C5"
                            strokeWidth="1.5"
                            strokeDasharray="4 2"
                          />
                          <circle
                            cx={Math.round((hub.pinPercentX / 100) * 140)}
                            cy={Math.round((hub.pinPercentY / 100) * 72)}
                            r="9"
                            fill="#1B5E3A"
                            fillOpacity="0.16"
                          />
                          <circle
                            cx={Math.round((hub.pinPercentX / 100) * 140)}
                            cy={Math.round((hub.pinPercentY / 100) * 72)}
                            r="4.5"
                            fill="#1B5E3A"
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                          />
                        </svg>
                        <p className="text-[10px] font-mono text-[#54575F] truncate">
                          {hub.anchorLandmark}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-[#54575F] leading-relaxed">
                      {hub.editorialOverview}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#141517] pt-1">
                      <span>{hub.arterialRoad}</span>
                      {hub.highlights.map((item) => (
                        <React.Fragment key={item}>
                          <span aria-hidden="true" className="text-[#54575F]">
                            ·
                          </span>
                          <span>{item}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E4E2DD] flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#54575F] tabular-nums">
                      {stats.count} active{' '}
                      {stats.count === 1 ? 'listing' : 'listings'}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {landingRoute && (
                        <Link
                          to={landingRoute.path}
                          className="px-3 py-2 text-xs font-semibold text-[#1B5E3A] bg-[#FAF9F6] border border-[#E4E2DD] hover:border-[#1B5E3A] rounded-lg transition-colors whitespace-nowrap"
                        >
                          Dedicated Guide &amp; Search
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => onSelectLocationNode(hub.name)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors whitespace-nowrap"
                      >
                        <span>Browse {hub.name} Listings</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Portfolio Verticals Summary Row */}
          <section
            aria-label="Browse Kenya Portfolio Verticals"
            className="pt-4 space-y-4"
          >
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 className="font-editorial text-2xl font-semibold text-[#141517]">
                Explore by Property Category
              </h2>
              <p className="text-xs text-[#54575F] tabular-nums">
                {properties.length} live verified residential listings across
                Nairobi &amp; satellite estates
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {verticalCards.map((v) => {
                const count = counts[v.category];
                return (
                  <button
                    key={v.category}
                    type="button"
                    onClick={() => onSelectVertical(v.category)}
                    className="text-left p-4 rounded-xl border border-[#E4E2DD] bg-white text-[#141517] hover:border-[#1B5E3A] transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="p-2 rounded-lg bg-[#F2F0EB]">{v.icon}</span>
                      <span className="text-xs font-mono tabular-nums text-[#54575F]">
                        {count} {count === 1 ? 'listing' : 'listings'}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold leading-snug">
                        {v.label}
                      </p>
                      <p className="text-xs mt-1 tabular-nums text-[#54575F]">
                        {currency === 'KES' ? v.benchmarkKes : v.benchmarkUsd} ·{' '}
                        {v.note}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>
      <FaqSection pageContext="locations" />
    </>
  );
};
