import React, { useId, useRef, useState } from 'react';
import { ChevronDown, PanelLeftClose, RotateCcw, X } from 'lucide-react';
import {
  CurrencyCode,
  FilterControlConfig,
  ListingPurpose,
  PropertyCategory,
  SearchFilters,
} from '../types/property';
import { KENYAN_NODES, KES_PER_USD } from '../data/properties';
import { DEFAULT_PRICE_BRACKETS } from '../utils/siteControlStorage';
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
  onCollapseDesktop?: () => void;
  filterConfig?: FilterControlConfig;
  kesPerUsd?: number;
}

type FilterSectionKey =
  | 'intent'
  | 'category'
  | 'neighborhoods'
  | 'budget'
  | 'bedrooms'
  | 'amenities';

interface CollapsibleFilterGroupProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  activeCount?: number;
  children: React.ReactNode;
  withTopDivider?: boolean;
}

const CollapsibleFilterGroup: React.FC<CollapsibleFilterGroupProps> = ({
  title,
  isOpen,
  onToggle,
  activeCount = 0,
  children,
  withTopDivider = true,
}) => {
  const panelId = useId();

  return (
    <div className={withTopDivider ? 'pt-3.5 border-t border-[#E4E2DD]' : ''}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-2 py-1 text-left group cursor-pointer"
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold text-[#141517] group-hover:text-[#1B5E3A] transition-colors">
            {title}
          </span>
          {activeCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-semibold tabular-nums rounded-full bg-[#F3F8F5] text-[#14452B] border border-[#C89B3C]/60">
              {activeCount}
            </span>
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#54575F] group-hover:text-[#1B5E3A] shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#1B5E3A]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <div
        id={panelId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`grid transition-[grid-template-rows,opacity,visibility] duration-200 ease-out ${
          isOpen
            ? 'grid-rows-[1fr] opacity-100 mt-2.5 visible'
            : 'grid-rows-[0fr] opacity-0 pointer-events-none invisible'
        }`}
      >
        <div className="overflow-hidden">{children}</div>
      </div>
    </div>
  );
};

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
  { value: 'land', label: 'Land & Plots' },
  { value: 'offices', label: 'Commercial & Offices' },
  { value: 'warehouses', label: 'Warehouses & Godowns' },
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
  onCollapseDesktop,
  filterConfig,
  kesPerUsd = KES_PER_USD,
}) => {
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const effectiveRate =
    Number.isFinite(kesPerUsd) && kesPerUsd > 0 ? kesPerUsd : KES_PER_USD;

  const visiblePurposes = filterConfig
    ? PURPOSES.filter(
        (p) =>
          p.value === 'all' ||
          filterConfig.enabledPurposes.includes(
            p.value as Exclude<ListingPurpose, 'all'>
          )
      )
    : PURPOSES;

  const visibleCategories = filterConfig
    ? CATEGORIES.filter(
        (c) =>
          c.value === 'all' ||
          filterConfig.enabledCategories.includes(
            c.value as Exclude<PropertyCategory, 'all'>
          )
      )
    : CATEGORIES;

  const visibleNodes = filterConfig
    ? KENYAN_NODES.filter((node) => filterConfig.enabledNodes.includes(node))
    : KENYAN_NODES;

  const priceBrackets = (
    filterConfig?.priceBrackets && filterConfig.priceBrackets.length > 0
      ? filterConfig.priceBrackets
      : DEFAULT_PRICE_BRACKETS
  ).filter(
    (b) =>
      filters.purpose === 'all' ||
      b.purpose === 'all' ||
      b.purpose === filters.purpose
  );

  const [openSections, setOpenSections] = useState<
    Record<FilterSectionKey, boolean>
  >(() => ({
    intent: true,
    category: true,
    neighborhoods: true,
    budget:
      filters.minPriceKes !== null || filters.maxPriceKes !== null,
    bedrooms:
      filters.minBedrooms !== null ||
      filters.readyTitleOnly ||
      filters.offPlanOnly,
    amenities:
      filters.allEnsuite ||
      filters.dsq ||
      filters.backupGenerator ||
      filters.borehole ||
      filters.swimmingPool ||
      filters.gym ||
      filters.lift ||
      filters.gatedCommunity,
  }));

  const toggleSection = (key: FilterSectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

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
      : String(Math.round(kesVal / effectiveRate));
  };

  const fromDisplayMoney = (raw: string): number | null => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const parsed = Number(trimmed);
    if (Number.isNaN(parsed) || parsed < 0) return null;
    return currency === 'KES' ? parsed : Math.round(parsed * effectiveRate);
  };

  const intentCount = filters.purpose !== 'all' ? 1 : 0;
  const categoryCount = filters.category !== 'all' ? 1 : 0;
  const neighborhoodCount = filters.locationNodes.length;
  const budgetCount =
    (filters.minPriceKes !== null ? 1 : 0) +
    (filters.maxPriceKes !== null ? 1 : 0);
  const bedroomTitleCount =
    (filters.minBedrooms !== null ? 1 : 0) +
    (filters.readyTitleOnly ? 1 : 0) +
    (filters.offPlanOnly ? 1 : 0);
  const amenitiesCount =
    (filters.allEnsuite ? 1 : 0) +
    (filters.dsq ? 1 : 0) +
    (filters.backupGenerator ? 1 : 0) +
    (filters.borehole ? 1 : 0) +
    (filters.swimmingPool ? 1 : 0) +
    (filters.gym ? 1 : 0) +
    (filters.lift ? 1 : 0) +
    (filters.gatedCommunity ? 1 : 0);

  const activeFilterCount =
    intentCount +
    categoryCount +
    neighborhoodCount +
    budgetCount +
    bedroomTitleCount +
    amenitiesCount;

  const allExpanded = Object.values(openSections).every(Boolean);
  const toggleAllSections = () => {
    const nextVal = !allExpanded;
    setOpenSections({
      intent: nextVal,
      category: nextVal,
      neighborhoods: nextVal,
      budget: nextVal,
      bedrooms: nextVal,
      amenities: nextVal,
    });
  };

  const sidebarContent = (
    <div className="space-y-3.5 pb-4">
      {/* Header inside sidebar */}
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E4E2DD]">
        <div>
          <h2 className="text-base font-semibold text-[#141517] font-sans">
            Filter Residences
          </h2>
          <p className="text-xs text-[#54575F] tabular-nums">
            {resultCount} matching {resultCount === 1 ? 'listing' : 'listings'}
            {activeFilterCount > 0 ? ` · ${activeFilterCount} active` : ''}
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-[#1B5E3A] hover:text-[#14452B] hover:bg-[#F3F8F5] transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
          {onCollapseDesktop && (
            <button
              type="button"
              onClick={onCollapseDesktop}
              title="Collapse filter panel"
              aria-label="Collapse filter panel"
              className="hidden lg:inline-flex items-center justify-center p-1.5 rounded-md text-[#54575F] hover:text-[#14452B] hover:bg-[#F3F8F5] transition-colors cursor-pointer"
            >
              <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px]">
        <span className="text-[#54575F]">Sections</span>
        <button
          type="button"
          onClick={toggleAllSections}
          className="font-medium text-[#1B5E3A] hover:text-[#14452B] hover:underline cursor-pointer"
        >
          {allExpanded ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      {/* 1. Listing Intent */}
      <CollapsibleFilterGroup
        title="Listing Intent"
        isOpen={openSections.intent}
        onToggle={() => toggleSection('intent')}
        activeCount={intentCount}
        withTopDivider={false}
      >
        <fieldset>
          <legend className="sr-only">Listing Intent</legend>
          <div className="grid grid-cols-2 gap-1.5">
            {visiblePurposes.map((p) => {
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
      </CollapsibleFilterGroup>

      {/* 2. Property Vertical */}
      <CollapsibleFilterGroup
        title="Property Category"
        isOpen={openSections.category}
        onToggle={() => toggleSection('category')}
        activeCount={categoryCount}
      >
        <fieldset>
          <legend className="sr-only">Property Category</legend>
          <div className="space-y-1.5">
            {visibleCategories.map((c) => {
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
      </CollapsibleFilterGroup>

      {/* 3. Nairobi Neighborhood Nodes */}
      <CollapsibleFilterGroup
        title="Nairobi Neighborhoods"
        isOpen={openSections.neighborhoods}
        onToggle={() => toggleSection('neighborhoods')}
        activeCount={neighborhoodCount}
      >
        <fieldset>
          <legend className="sr-only">Nairobi Neighborhoods</legend>
          <div className="grid grid-cols-2 gap-1.5">
            {visibleNodes.map((node) => {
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
                    name="locationNode"
                    value={node}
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
      </CollapsibleFilterGroup>

      {/* 4. Budget Range */}
      <CollapsibleFilterGroup
        title={`Price / Rate Range (${currency})`}
        isOpen={openSections.budget}
        onToggle={() => toggleSection('budget')}
        activeCount={budgetCount}
      >
        <fieldset>
          <legend className="sr-only">Price / Rate Range ({currency})</legend>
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
                name="minPrice"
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
                name="maxPrice"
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
          {priceBrackets.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Quick price brackets">
              {priceBrackets.map((bracket) => {
                const isSelected =
                  filters.minPriceKes === bracket.minPriceKes &&
                  filters.maxPriceKes === bracket.maxPriceKes;
                return (
                  <button
                    key={bracket.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      onChange({
                        ...filters,
                        minPriceKes: isSelected ? null : bracket.minPriceKes,
                        maxPriceKes: isSelected ? null : bracket.maxPriceKes,
                      })
                    }
                    className={`px-2 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#1B5E3A] text-white border-[#1B5E3A]'
                        : 'bg-[#FAF9F6] text-[#43464D] border-[#E4E2DD] hover:border-[#C89B3C] hover:bg-[#FDF8EB] hover:text-[#141517]'
                    }`}
                  >
                    {bracket.label}
                  </button>
                );
              })}
            </div>
          )}
        </fieldset>
      </CollapsibleFilterGroup>

      {/* 5. Bedrooms & Development Stage */}
      <CollapsibleFilterGroup
        title="Bedrooms & Title Status"
        isOpen={openSections.bedrooms}
        onToggle={() => toggleSection('bedrooms')}
        activeCount={bedroomTitleCount}
      >
        <fieldset>
          <legend className="sr-only">Bedrooms &amp; Title Status</legend>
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
                name="readyTitleOnly"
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
                name="offPlanOnly"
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
      </CollapsibleFilterGroup>

      {/* 6. Luxury Amenities & Utilities */}
      <CollapsibleFilterGroup
        title="Amenities & Utilities"
        isOpen={openSections.amenities}
        onToggle={() => toggleSection('amenities')}
        activeCount={amenitiesCount}
      >
        <fieldset>
          <legend className="sr-only">Amenities &amp; Utilities</legend>
          <div className="space-y-0.5">
            {LUXURY_UTILITY_FLAGS.map((flag) => (
              <label
                key={flag.key}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[#141517] cursor-pointer transition-colors hover:bg-[#F3F8F5] hover:text-[#1B5E3A]"
              >
                <input
                  type="checkbox"
                  name={flag.key}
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
      </CollapsibleFilterGroup>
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
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#54575F] hover:text-[#141517] rounded-md"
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
