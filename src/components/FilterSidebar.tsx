import React, { useRef } from 'react';
import { RotateCcw, X } from 'lucide-react';
import {
  CurrencyCode,
  ListingPurpose,
  PropertyCategory,
  SearchFilters,
} from '../types/property';
import { KENYAN_NODES, KES_PER_USD } from '../data/properties';
import { useModalAccessibility } from '../utils/useModalAccessibility';

interface FilterSidebarProps {
  filters: SearchFilters;
  onChange: (next: SearchFilters) => void;
  onReset: () => void;
  currency: CurrencyCode;
  resultCount: number;
  isMobileDrawerOpen: boolean;
  onCloseMobileDrawer: () => void;
  isDesktopVisible: boolean;
}

const PURPOSES: { value: ListingPurpose; label: string }[] = [
  { value: 'all', label: 'All Intents' },
  { value: 'sale', label: 'Buy' },
  { value: 'rent', label: 'Rent' },
  { value: 'short-stay', label: 'Short-Stay' },
];

const CATEGORIES: { value: PropertyCategory; label: string }[] = [
  { value: 'all', label: 'All Property Types' },
  { value: 'apartments', label: 'Apartments & Suites' },
  { value: 'penthouses', label: 'Penthouses' },
  { value: 'villas', label: 'Villas & Townhouses' },
  { value: 'short-stay', label: 'Airbnb & Short-Stay' },
];

const LUXURY_UTILITY_FLAGS: {
  key: keyof Pick<
    SearchFilters,
    | 'allEnsuite'
    | 'dsq'
    | 'backupGenerator'
    | 'borehole'
    | 'swimmingPool'
    | 'gym'
    | 'lift'
    | 'gatedCommunity'
  >;
  label: string;
}[] = [
  { key: 'allEnsuite', label: 'All Bedrooms En-Suite' },
  { key: 'dsq', label: 'DSQ Available' },
  { key: 'backupGenerator', label: 'Full Backup Generator' },
  { key: 'borehole', label: 'Borehole Water' },
  { key: 'swimmingPool', label: 'Swimming Pool' },
  { key: 'gym', label: 'Gym & Wellness' },
  { key: 'lift', label: 'Private / High-Speed Lift' },
  { key: 'gatedCommunity', label: 'Gated Community' },
];

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  onChange,
  onReset,
  currency,
  resultCount,
  isMobileDrawerOpen,
  onCloseMobileDrawer,
  isDesktopVisible,
}) => {
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  useModalAccessibility({
    isOpen: isMobileDrawerOpen,
    onClose: onCloseMobileDrawer,
    containerRef: mobileDrawerRef,
  });

  const toggleNode = (node: string) => {
    const exists = filters.locationNodes.includes(node);
    const nextNodes = exists
      ? filters.locationNodes.filter((n) => n !== node)
      : [...filters.locationNodes, node];
    onChange({ ...filters, locationNodes: nextNodes });
  };

  const toDisplayMoney = (kesVal: number | null) => {
    if (kesVal === null) return '';
    return currency === 'KES'
      ? String(kesVal)
      : String(Math.round(kesVal / KES_PER_USD));
  };

  const fromDisplayMoney = (raw: string): number | null => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const parsed = Number(trimmed);
    if (Number.isNaN(parsed) || parsed < 0) return null;
    return currency === 'KES' ? parsed : Math.round(parsed * KES_PER_USD);
  };

  const activeFilterCount =
    (filters.purpose !== 'all' ? 1 : 0) +
    (filters.category !== 'all' ? 1 : 0) +
    filters.locationNodes.length +
    (filters.minPriceKes !== null ? 1 : 0) +
    (filters.maxPriceKes !== null ? 1 : 0) +
    (filters.minBedrooms !== null ? 1 : 0) +
    (filters.allEnsuite ? 1 : 0) +
    (filters.dsq ? 1 : 0) +
    (filters.backupGenerator ? 1 : 0) +
    (filters.borehole ? 1 : 0) +
    (filters.swimmingPool ? 1 : 0) +
    (filters.gym ? 1 : 0) +
    (filters.lift ? 1 : 0) +
    (filters.gatedCommunity ? 1 : 0) +
    (filters.readyTitleOnly ? 1 : 0) +
    (filters.offPlanOnly ? 1 : 0);

  const sidebarContent = (
    <div className="space-y-5 pb-4">
      {/* Header inside sidebar */}
      <div className="flex items-center justify-between pb-3 border-b border-[#E4E2DD]">
        <div>
          <h2 className="text-base font-semibold text-[#141517] font-sans">
            Filter Residences
          </h2>
          <p className="text-xs text-[#54575F] tabular-nums">
            {resultCount} matching {resultCount === 1 ? 'listing' : 'listings'}
            {activeFilterCount > 0 ? ` · ${activeFilterCount} active` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 px-2 py-1 -mr-2 rounded-md text-xs font-medium text-[#1B5E3A] hover:text-[#14452B] hover:bg-[#F3F8F5] transition-colors whitespace-nowrap cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* 1. Listing Intent */}
      <fieldset>
        <legend className="text-xs font-semibold text-[#141517] mb-2.5">
          Listing Intent
        </legend>
        <div className="grid grid-cols-2 gap-1.5">
          {PURPOSES.map((p) => {
            const active = filters.purpose === p.value;
            return (
              <button
                key={p.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...filters, purpose: p.value })}
                className={`px-2.5 py-2 text-xs font-medium rounded-lg border text-left transition-all duration-150 cursor-pointer ${
                  active
                    ? 'bg-[#1B5E3A] hover:bg-[#14452B] text-white border-[#1B5E3A] shadow-xs'
                    : 'bg-[#FAF9F6] text-[#141517] border-[#E4E2DD] hover:bg-[#F3F8F5] hover:border-[#1B5E3A]/45 hover:text-[#1B5E3A]'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* 2. Property Vertical */}
      <fieldset>
        <legend className="text-xs font-semibold text-[#141517] mb-2.5">
          Property Category
        </legend>
        <div className="space-y-1.5">
          {CATEGORIES.map((c) => {
            const active = filters.category === c.value;
            return (
              <label
                key={c.value}
                className={`flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer transition-all duration-150 ${
                  active
                    ? 'bg-[#F3F8F5] text-[#141517] border-[#1B5E3A] shadow-2xs hover:bg-[#EAF3EE]'
                    : 'bg-white text-[#54575F] border-[#E4E2DD] hover:bg-[#FAF9F6] hover:border-[#1B5E3A]/45 hover:text-[#141517]'
                }`}
              >
                <span>{c.label}</span>
                <input
                  type="radio"
                  name="property-category"
                  value={c.value}
                  checked={active}
                  onChange={() =>
                    onChange({
                      ...filters,
                      category: c.value,
                    })
                  }
                  className="accent-[#1B5E3A] cursor-pointer"
                />
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* 3. Nairobi Neighborhood Nodes */}
      <fieldset>
        <legend className="text-xs font-semibold text-[#141517] mb-2.5">
          Nairobi Neighborhoods
        </legend>
        <div className="grid grid-cols-2 gap-1.5">
          {KENYAN_NODES.map((node) => {
            const checked = filters.locationNodes.includes(node);
            const spanTwo = node.length > 16;
            return (
              <label
                key={node}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] leading-tight rounded-md border cursor-pointer transition-all duration-150 ${
                  spanTwo ? 'col-span-2' : ''
                } ${
                  checked
                    ? 'bg-[#F3F8F5] border-[#1B5E3A] text-[#141517] font-medium hover:bg-[#EAF3EE]'
                    : 'bg-white border-[#E4E2DD] text-[#54575F] hover:bg-[#FAF9F6] hover:border-[#1B5E3A]/45 hover:text-[#141517]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleNode(node)}
                  className="accent-[#1B5E3A] rounded shrink-0 cursor-pointer"
                />
                <span>{node}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* 4. Budget Range */}
      <fieldset>
        <legend className="text-xs font-semibold text-[#141517] mb-2">
          Price / Rate Range ({currency})
        </legend>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="filter-min-price"
              className="block text-[11px] text-[#54575F] mb-1"
            >
              Min ({currency})
            </label>
            <input
              id="filter-min-price"
              type="number"
              min={0}
              placeholder="Any"
              value={toDisplayMoney(filters.minPriceKes)}
              onChange={(e) =>
                onChange({
                  ...filters,
                  minPriceKes: fromDisplayMoney(e.target.value),
                })
              }
              className="w-full px-2.5 py-1.5 text-xs tabular-nums bg-[#FAF9F6] border border-[#E4E2DD] rounded-md transition-colors hover:bg-white hover:border-[#1B5E3A]/50 focus:bg-white focus:outline-none focus:border-[#1B5E3A] focus:ring-2 focus:ring-[#1B5E3A]/15"
            />
          </div>
          <div>
            <label
              htmlFor="filter-max-price"
              className="block text-[11px] text-[#54575F] mb-1"
            >
              Max ({currency})
            </label>
            <input
              id="filter-max-price"
              type="number"
              min={0}
              placeholder="Any"
              value={toDisplayMoney(filters.maxPriceKes)}
              onChange={(e) =>
                onChange({
                  ...filters,
                  maxPriceKes: fromDisplayMoney(e.target.value),
                })
              }
              className="w-full px-2.5 py-1.5 text-xs tabular-nums bg-[#FAF9F6] border border-[#E4E2DD] rounded-md transition-colors hover:bg-white hover:border-[#1B5E3A]/50 focus:bg-white focus:outline-none focus:border-[#1B5E3A] focus:ring-2 focus:ring-[#1B5E3A]/15"
            />
          </div>
        </div>
      </fieldset>

      {/* 5. Bedrooms & Development Stage */}
      <fieldset className="pt-4 border-t border-[#E4E2DD]">
        <legend className="text-xs font-semibold text-[#141517] mb-2.5">
          Bedrooms &amp; Title Status
        </legend>
        <div className="mb-3">
          <span className="block text-[11px] text-[#54575F] mb-1.5">
            Minimum Bedrooms
          </span>
          <div className="flex items-center gap-1">
            {[null, 1, 2, 3, 4, 5].map((num) => {
              const active = filters.minBedrooms === num;
              return (
                <button
                  key={String(num)}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...filters, minBedrooms: num })}
                  className={`flex-1 py-1.5 text-xs font-medium rounded border tabular-nums transition-all duration-150 cursor-pointer ${
                    active
                      ? 'bg-[#1B5E3A] hover:bg-[#14452B] text-white border-[#1B5E3A] shadow-xs'
                      : 'bg-white text-[#141517] border-[#E4E2DD] hover:bg-[#F3F8F5] hover:border-[#1B5E3A]/45 hover:text-[#1B5E3A]'
                  }`}
                >
                  {num === null ? 'Any' : `${num}+`}
                </button>
              );
            })}
          </div>
        </div>
        <div className="space-y-0.5">
          <label className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[#141517] cursor-pointer transition-colors hover:bg-[#F3F8F5] hover:text-[#1B5E3A]">
            <input
              type="checkbox"
              checked={filters.readyTitleOnly}
              onChange={(e) =>
                onChange({ ...filters, readyTitleOnly: e.target.checked })
              }
              className="accent-[#1B5E3A] shrink-0 cursor-pointer"
            />
            <span>Verified Title / Sectional Deed</span>
          </label>
          <label className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[#141517] cursor-pointer transition-colors hover:bg-[#F3F8F5] hover:text-[#1B5E3A]">
            <input
              type="checkbox"
              checked={filters.offPlanOnly}
              onChange={(e) =>
                onChange({ ...filters, offPlanOnly: e.target.checked })
              }
              className="accent-[#1B5E3A] shrink-0 cursor-pointer"
            />
            <span>Off-Plan / Milestone Plans</span>
          </label>
        </div>
      </fieldset>

      {/* 6. Luxury Amenities & Utilities */}
      <fieldset className="pt-4 border-t border-[#E4E2DD]">
        <legend className="text-xs font-semibold text-[#141517] mb-2.5">
          Amenities &amp; Utilities
        </legend>
        <div className="space-y-0.5">
          {LUXURY_UTILITY_FLAGS.map((flag) => (
            <label
              key={flag.key}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[#141517] cursor-pointer transition-colors hover:bg-[#F3F8F5] hover:text-[#1B5E3A]"
            >
              <input
                type="checkbox"
                checked={filters[flag.key]}
                onChange={(e) =>
                  onChange({ ...filters, [flag.key]: e.target.checked })
                }
                className="accent-[#1B5E3A] shrink-0 cursor-pointer"
              />
              <span>{flag.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sticky Filter Sidebar */}
      {isDesktopVisible && (
        <aside
          aria-label="Property Search Filters"
          className="hidden lg:block w-[310px] xl:w-[324px] shrink-0 border-r border-[#E4E2DD] bg-white px-5 py-5 lg:sticky lg:top-32 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto overscroll-contain pane-scroll"
        >
          {sidebarContent}
        </aside>
      )}

      {/* Mobile & Tablet Slide-Over Filter Drawer */}
      {isMobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Filter Properties"
        >
          <div
            className="fixed inset-0 bg-black/45"
            onClick={onCloseMobileDrawer}
          />
          <div
            ref={mobileDrawerRef}
            tabIndex={-1}
            className="relative w-full max-w-xs bg-white h-full overflow-hidden shadow-xl z-10 flex flex-col focus:outline-none"
          >
            <div className="flex-1 overflow-y-auto px-5 pt-4 pb-5 pane-scroll">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-[#141517]">
                  Search Filters
                </span>
                <button
                  type="button"
                  aria-label="Close filter drawer"
                  onClick={onCloseMobileDrawer}
                  className="p-1.5 text-[#54575F] hover:text-[#141517] rounded-md"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
              {sidebarContent}
            </div>
            <div className="shrink-0 bg-white px-5 py-3 border-t border-[#E4E2DD] flex items-center gap-2">
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={onReset}
                  className="px-3.5 py-2.5 text-xs font-semibold text-[#141517] bg-[#FAF9F6] border border-[#E4E2DD] hover:bg-[#F2F0EB] rounded-lg transition-colors whitespace-nowrap"
                >
                  Reset ({activeFilterCount})
                </button>
              )}
              <button
                type="button"
                onClick={onCloseMobileDrawer}
                className="flex-1 py-2.5 px-3 text-sm font-medium text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors tabular-nums"
              >
                Apply · Show {resultCount}{' '}
                {resultCount === 1 ? 'Property' : 'Properties'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
