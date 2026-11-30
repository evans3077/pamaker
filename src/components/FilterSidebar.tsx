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
  { value: 'sale', label: 'For Sale' },
  { value: 'rent', label: 'To Rent' },
  { value: 'lease', label: 'Commercial Lease' },
];

const CATEGORIES: { value: PropertyCategory; label: string }[] = [
  { value: 'all', label: 'All Property Types' },
  { value: 'house', label: 'Houses & Villas' },
  { value: 'apartment', label: 'Apartments' },
  { value: 'office', label: 'Commercial Offices' },
  { value: 'warehouse', label: 'Warehouses & Godowns' },
  { value: 'land', label: 'Land & Plots' },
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

  const isResidential =
    filters.category === 'all' ||
    filters.category === 'house' ||
    filters.category === 'apartment';
  const isCommercial =
    filters.category === 'office' || filters.category === 'warehouse';
  const isWarehouse = filters.category === 'warehouse';
  const isLand = filters.category === 'land';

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
    (filters.minSqft !== null ? 1 : 0) +
    (filters.minAcres !== null ? 1 : 0) +
    (filters.hasDsq ? 1 : 0) +
    (filters.threePhasePower ? 1 : 0) +
    (filters.truckAccess40ft ? 1 : 0) +
    (filters.borehole ? 1 : 0) +
    (filters.backupGenerator ? 1 : 0) +
    (filters.readyTitleOnly ? 1 : 0) +
    (filters.offPlanOnly ? 1 : 0);

  const sidebarContent = (
    <div className="space-y-6 pb-8">
      {/* Header inside sidebar */}
      <div className="flex items-center justify-between pb-3 border-b border-[#E4E2DD]">
        <div>
          <h2 className="text-base font-semibold text-[#141517] font-sans">
            Filter Inventory
          </h2>
          <p className="text-xs text-[#54575F] tabular-nums">
            {resultCount} matching {resultCount === 1 ? 'listing' : 'listings'}
            {activeFilterCount > 0 ? ` · ${activeFilterCount} active` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#0F4C3A] hover:text-[#0B3A2C] whitespace-nowrap"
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
                className={`px-2.5 py-2 text-xs font-medium rounded-lg border text-left transition-colors ${
                  active
                    ? 'bg-[#0F4C3A] text-white border-[#0F4C3A]'
                    : 'bg-[#FAF9F6] text-[#141517] border-[#E4E2DD] hover:bg-[#F2F0EB]'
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
                className={`flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#F2F0EB] text-[#141517] border-[#0F4C3A]'
                    : 'bg-white text-[#54575F] border-[#E4E2DD] hover:text-[#141517]'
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
                  className="accent-[#0F4C3A]"
                />
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* 3. Kenyan Location Nodes */}
      <fieldset>
        <legend className="text-xs font-semibold text-[#141517] mb-2.5">
          Kenyan Locations &amp; Corridors
        </legend>
        <div className="grid grid-cols-2 gap-1.5">
          {KENYAN_NODES.map((node) => {
            const checked = filters.locationNodes.includes(node);
            return (
              <label
                key={node}
                className={`flex items-center gap-1.5 px-2 py-1.5 text-[11px] rounded-md border cursor-pointer transition-colors ${
                  checked
                    ? 'bg-[#F2F0EB] border-[#0F4C3A] text-[#141517] font-medium'
                    : 'bg-white border-[#E4E2DD] text-[#54575F] hover:text-[#141517]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleNode(node)}
                  className="accent-[#0F4C3A] rounded shrink-0"
                />
                <span className="whitespace-nowrap">{node}</span>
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
              className="w-full px-2.5 py-1.5 text-xs tabular-nums bg-[#FAF9F6] border border-[#E4E2DD] rounded-md focus:outline-none focus:border-[#0F4C3A]"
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
              className="w-full px-2.5 py-1.5 text-xs tabular-nums bg-[#FAF9F6] border border-[#E4E2DD] rounded-md focus:outline-none focus:border-[#0F4C3A]"
            />
          </div>
        </div>
      </fieldset>

      {/* 5. Category-Adaptive Specifications */}
      {isResidential && (
        <fieldset className="pt-4 border-t border-[#E4E2DD]">
          <legend className="text-xs font-semibold text-[#141517] mb-2.5">
            Residential Specifications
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
                    className={`flex-1 py-1.5 text-xs font-medium rounded border tabular-nums transition-colors ${
                      active
                        ? 'bg-[#0F4C3A] text-white border-[#0F4C3A]'
                        : 'bg-white text-[#141517] border-[#E4E2DD] hover:bg-[#F2F0EB]'
                    }`}
                  >
                    {num === null ? 'Any' : `${num}+`}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs text-[#141517] cursor-pointer">
              <input
                type="checkbox"
                checked={filters.hasDsq}
                onChange={(e) =>
                  onChange({ ...filters, hasDsq: e.target.checked })
                }
                className="accent-[#0F4C3A]"
              />
              <span>Includes DSQ (Staff Quarters)</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-[#141517] cursor-pointer">
              <input
                type="checkbox"
                checked={filters.offPlanOnly}
                onChange={(e) =>
                  onChange({ ...filters, offPlanOnly: e.target.checked })
                }
                className="accent-[#0F4C3A]"
              />
              <span>Off-Plan / Ongoing Developments</span>
            </label>
          </div>
        </fieldset>
      )}

      {isCommercial && (
        <fieldset className="pt-4 border-t border-[#E4E2DD]">
          <legend className="text-xs font-semibold text-[#141517] mb-2.5">
            {isWarehouse
              ? 'Warehouse & Industrial Specs'
              : 'Commercial Office Specs'}
          </legend>
          <div className="mb-3">
            <label
              htmlFor="filter-min-sqft"
              className="block text-[11px] text-[#54575F] mb-1"
            >
              Minimum Floor Area (Sq. Ft.)
            </label>
            <select
              id="filter-min-sqft"
              value={filters.minSqft ?? ''}
              onChange={(e) =>
                onChange({
                  ...filters,
                  minSqft: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="w-full px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-md text-[#141517] focus:outline-none focus:border-[#0F4C3A]"
            >
              <option value="">Any Size</option>
              <option value="2000">2,000+ Sq. Ft.</option>
              <option value="4000">4,000+ Sq. Ft.</option>
              <option value="8000">8,000+ Sq. Ft.</option>
              <option value="12000">12,000+ Sq. Ft.</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs text-[#141517] cursor-pointer">
              <input
                type="checkbox"
                checked={filters.threePhasePower}
                onChange={(e) =>
                  onChange({ ...filters, threePhasePower: e.target.checked })
                }
                className="accent-[#0F4C3A]"
              />
              <span>3-Phase Power Supply</span>
            </label>
            {isWarehouse && (
              <label className="flex items-center gap-2 text-xs text-[#141517] cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.truckAccess40ft}
                  onChange={(e) =>
                    onChange({
                      ...filters,
                      truckAccess40ft: e.target.checked,
                    })
                  }
                  className="accent-[#0F4C3A]"
                />
                <span>40ft Container / Truck Access</span>
              </label>
            )}
          </div>
        </fieldset>
      )}

      {isLand && (
        <fieldset className="pt-4 border-t border-[#E4E2DD]">
          <legend className="text-xs font-semibold text-[#141517] mb-2.5">
            Land &amp; Parcel Size
          </legend>
          <label
            htmlFor="filter-min-acres"
            className="block text-[11px] text-[#54575F] mb-1"
          >
            Minimum Size (Acres)
          </label>
          <select
            id="filter-min-acres"
            value={filters.minAcres ?? ''}
            onChange={(e) =>
              onChange({
                ...filters,
                minAcres: e.target.value ? Number(e.target.value) : null,
              })
            }
            className="w-full px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-md text-[#141517] focus:outline-none focus:border-[#0F4C3A]"
          >
            <option value="">Any Plot Size</option>
            <option value="0.125">1/8 Acre (50×100 ft)+</option>
            <option value="0.25">1/4 Acre+</option>
            <option value="0.5">0.5 Acre+</option>
            <option value="1">1+ Acre</option>
          </select>
        </fieldset>
      )}

      {/* 6. Utilities & Trust Verification */}
      <fieldset className="pt-4 border-t border-[#E4E2DD]">
        <legend className="text-xs font-semibold text-[#141517] mb-2.5">
          Utilities &amp; Kenyan Trust Signals
        </legend>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs text-[#141517] cursor-pointer">
            <input
              type="checkbox"
              checked={filters.readyTitleOnly}
              onChange={(e) =>
                onChange({ ...filters, readyTitleOnly: e.target.checked })
              }
              className="accent-[#0F4C3A]"
            />
            <span>Verified Title / Sectional Deed</span>
          </label>
          <label className="flex items-center gap-2 text-xs text-[#141517] cursor-pointer">
            <input
              type="checkbox"
              checked={filters.borehole}
              onChange={(e) =>
                onChange({ ...filters, borehole: e.target.checked })
              }
              className="accent-[#0F4C3A]"
            />
            <span>Borehole Water Supply</span>
          </label>
          <label className="flex items-center gap-2 text-xs text-[#141517] cursor-pointer">
            <input
              type="checkbox"
              checked={filters.backupGenerator}
              onChange={(e) =>
                onChange({ ...filters, backupGenerator: e.target.checked })
              }
              className="accent-[#0F4C3A]"
            />
            <span>Full Backup Generator</span>
          </label>
        </div>
      </fieldset>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Filter Sidebar */}
      {isDesktopVisible && (
        <aside
          aria-label="Property Search Filters"
          className="hidden lg:block w-[296px] shrink-0 border-r border-[#E4E2DD] bg-white px-5 py-5 overflow-y-auto pane-scroll"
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
                className="flex-1 py-2.5 px-3 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg transition-colors tabular-nums"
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
