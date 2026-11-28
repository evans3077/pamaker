import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Factory,
  Home,
  Landmark,
  MapPin,
} from 'lucide-react';
import { CurrencyCode, Property, PropertyCategory } from '../types/property';
import { LOCATION_HUBS } from '../data/locations';
import {
  computeNodeInventoryStats,
  computeVerticalCounts,
} from '../utils/propertySearch';

interface ExploreVerticalsAndNodesProps {
  properties: Property[];
  activeCategory: PropertyCategory;
  activeNodes: string[];
  currency: CurrencyCode;
  onSelectVertical: (category: Exclude<PropertyCategory, 'all'>) => void;
  onSelectLocationNode: (nodeName: string) => void;
}

export const ExploreVerticalsAndNodes: React.FC<
  ExploreVerticalsAndNodesProps
> = ({
  properties,
  activeCategory,
  activeNodes,
  currency,
  onSelectVertical,
  onSelectLocationNode,
}) => {
  const counts = useMemo(() => computeVerticalCounts(properties), [properties]);
  const [focusedHubId, setFocusedHubId] = useState<string>(LOCATION_HUBS[0].id);

  const focusedHub =
    LOCATION_HUBS.find((h) => h.id === focusedHubId) ?? LOCATION_HUBS[0];
  const focusedHubStats = computeNodeInventoryStats(properties, focusedHub.name);

  const verticalCards: {
    category: Exclude<PropertyCategory, 'all'>;
    label: string;
    benchmarkKes: string;
    benchmarkUsd: string;
    note: string;
    icon: React.ReactNode;
  }[] = [
    {
      category: 'house',
      label: 'Houses & Villas',
      benchmarkKes: 'From KES 54M',
      benchmarkUsd: 'From $ 418K',
      note: 'Karen, Runda & Diani',
      icon: <Home className="w-4 h-4 text-[#0F4C3A]" aria-hidden="true" />,
    },
    {
      category: 'apartment',
      label: 'Apartments',
      benchmarkKes: 'From KES 165K/mo',
      benchmarkUsd: 'From $ 1,280/mo',
      note: 'Kilimani & Westlands',
      icon: <Building2 className="w-4 h-4 text-[#0F4C3A]" aria-hidden="true" />,
    },
    {
      category: 'office',
      label: 'Commercial Offices',
      benchmarkKes: 'From KES 95/psf',
      benchmarkUsd: 'From $ 0.74/psf',
      note: 'Westlands & Upper Hill',
      icon: <Building2 className="w-4 h-4 text-[#9A6B3E]" aria-hidden="true" />,
    },
    {
      category: 'warehouse',
      label: 'Warehouses & Godowns',
      benchmarkKes: 'From KES 38/psf',
      benchmarkUsd: 'From $ 0.29/psf',
      note: 'Mombasa Rd, Tatu & Ind. Area',
      icon: <Factory className="w-4 h-4 text-[#9A6B3E]" aria-hidden="true" />,
    },
    {
      category: 'land',
      label: 'Land & Plots',
      benchmarkKes: 'From KES 9.5M',
      benchmarkUsd: 'From $ 73.6K',
      note: 'Tatu City & Ruiru',
      icon: <Landmark className="w-4 h-4 text-[#0F4C3A]" aria-hidden="true" />,
    },
  ];

  return (
    <section
      id="explore-nodes"
      aria-label="Explore Kenyan Property Verticals and Prime Nodes"
      className="bg-[#FAF9F6] border-b border-[#E4E2DD] py-10 lg:py-12 scroll-mt-16"
    >
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 space-y-8">
        {/* 5-Tile Vertical Discovery Row */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
            <div>
              <p className="text-xs font-medium text-[#54575F]">
                Portfolio Verticals
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#141517]">
                Explore by Property Category
              </h2>
            </div>
            <p className="text-xs text-[#54575F] tabular-nums">
              {properties.length} live verified assets across Nairobi, Kiambu &amp; Kwale
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {verticalCards.map((v) => {
              const isSelected = activeCategory === v.category;
              const count = counts[v.category];
              return (
                <button
                  key={v.category}
                  type="button"
                  onClick={() => onSelectVertical(v.category)}
                  aria-pressed={isSelected}
                  className={`text-left p-4 rounded-xl border transition-all duration-150 flex flex-col justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#0F4C3A] text-white border-[#0F4C3A] shadow-sm'
                      : 'bg-white text-[#141517] border-[#E4E2DD] hover:border-[#0F4C3A]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`p-2 rounded-lg ${
                        isSelected ? 'bg-white/15 text-white' : 'bg-[#F2F0EB]'
                      }`}
                    >
                      {v.icon}
                    </span>
                    <span
                      className={`text-xs font-mono tabular-nums ${
                        isSelected ? 'text-[#E7E3D8]' : 'text-[#54575F]'
                      }`}
                    >
                      {count} {count === 1 ? 'listing' : 'listings'}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm font-semibold leading-snug">
                      {v.label}
                    </p>
                    <p
                      className={`text-xs mt-1 tabular-nums ${
                        isSelected ? 'text-[#E7E3D8]' : 'text-[#54575F]'
                      }`}
                    >
                      {currency === 'KES' ? v.benchmarkKes : v.benchmarkUsd} ·{' '}
                      {v.note}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Prime Kenyan Nodes Directory & Corridor Spotlight */}
        <div className="bg-white border border-[#E4E2DD] rounded-xl p-5 lg:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E4E2DD]">
            <div>
              <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-[#141517]">
                Prime Kenyan Locations &amp; Corridors
              </h3>
              <p className="text-xs text-[#54575F] mt-0.5">
                Select a corridor to inspect local rate benchmarks or filter the live map below.
              </p>
            </div>
            <div
              role="tablist"
              aria-label="Kenyan location hubs"
              className="flex flex-wrap items-center gap-1.5"
            >
              {LOCATION_HUBS.map((hub) => {
                const selected = hub.id === focusedHub.id;
                const filteredActive = activeNodes.includes(hub.name);
                return (
                  <button
                    key={hub.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setFocusedHubId(hub.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      selected
                        ? 'bg-[#141517] text-white border-[#141517]'
                        : filteredActive
                        ? 'bg-[#F2F0EB] text-[#0F4C3A] border-[#0F4C3A]'
                        : 'bg-[#FAF9F6] text-[#54575F] border-[#E4E2DD] hover:text-[#141517]'
                    }`}
                  >
                    {hub.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#54575F]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#0F4C3A]">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  {focusedHub.name}, {focusedHub.county} County
                </span>
                <span aria-hidden="true">·</span>
                <span>{focusedHub.nodeType}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#141517] font-medium">
                  {focusedHub.benchmarkRate}
                </span>
              </div>

              <p className="text-sm text-[#141517] leading-relaxed max-w-3xl">
                {focusedHub.editorialOverview}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#54575F] pt-1">
                {focusedHub.highlights.map((item, idx) => (
                  <React.Fragment key={item}>
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <span>{item}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3">
              <p className="text-xs text-[#54575F] tabular-nums">
                {focusedHubStats.count} active{' '}
                {focusedHubStats.count === 1 ? 'listing' : 'listings'} in{' '}
                {focusedHub.name}
              </p>
              <button
                type="button"
                onClick={() => onSelectLocationNode(focusedHub.name)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg transition-colors whitespace-nowrap"
              >
                <span>Browse {focusedHub.name} Listings</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
