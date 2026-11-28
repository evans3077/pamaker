import React from 'react';
import { RotateCcw, SearchX, X } from 'lucide-react';
import {
  CurrencyCode,
  Property,
  SearchFilters,
  SortOption,
  ViewMode,
} from '../types/property';
import { PropertyCard } from './PropertyCard';

interface PropertyGridProps {
  properties: Property[];
  filters: SearchFilters;
  onUpdateFilters: (next: SearchFilters) => void;
  onResetFilters: () => void;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  currency: CurrencyCode;
  viewMode: ViewMode;
  shortlistIds: string[];
  onToggleShortlist: (id: string) => void;
  highlightedPropertyId: string | null;
  onHoverProperty: (id: string | null) => void;
  onSelectProperty: (property: Property) => void;
  mapBoundsActive: boolean;
  onClearMapBounds: () => void;
}

export const PropertyGrid: React.FC<PropertyGridProps> = ({
  properties,
  filters,
  onUpdateFilters,
  onResetFilters,
  sort,
  onSortChange,
  currency,
  viewMode,
  shortlistIds,
  onToggleShortlist,
  highlightedPropertyId,
  onHoverProperty,
  onSelectProperty,
  mapBoundsActive,
  onClearMapBounds,
}) => {
  const categoryHeadingMap: Record<SearchFilters['category'], string> = {
    all: 'Verified Kenyan Properties',
    house: 'Houses & Villas in Kenya',
    apartment: 'Apartments & Residences',
    office: 'Commercial Offices for Rent & Lease',
    warehouse: 'Warehouses & Logistics Godowns',
    land: 'Serviced Land & Commercial Plots',
  };

  const activeChips: { label: string; clear: () => void }[] = [];
  if (filters.purpose !== 'all') {
    activeChips.push({
      label: `Intent: ${filters.purpose}`,
      clear: () => onUpdateFilters({ ...filters, purpose: 'all' }),
    });
  }
  if (filters.category !== 'all') {
    activeChips.push({
      label: `Type: ${filters.category}`,
      clear: () => onUpdateFilters({ ...filters, category: 'all' }),
    });
  }
  filters.locationNodes.forEach((node) => {
    activeChips.push({
      label: node,
      clear: () =>
        onUpdateFilters({
          ...filters,
          locationNodes: filters.locationNodes.filter((n) => n !== node),
        }),
    });
  });
  if (filters.minSqft) {
    activeChips.push({
      label: `${filters.minSqft.toLocaleString()}+ Sq. Ft.`,
      clear: () => onUpdateFilters({ ...filters, minSqft: null }),
    });
  }
  if (filters.minBedrooms) {
    activeChips.push({
      label: `${filters.minBedrooms}+ Bedrooms`,
      clear: () => onUpdateFilters({ ...filters, minBedrooms: null }),
    });
  }
  if (filters.threePhasePower) {
    activeChips.push({
      label: '3-Phase Power',
      clear: () => onUpdateFilters({ ...filters, threePhasePower: false }),
    });
  }
  if (filters.truckAccess40ft) {
    activeChips.push({
      label: '40ft Truck Access',
      clear: () => onUpdateFilters({ ...filters, truckAccess40ft: false }),
    });
  }
  if (filters.hasDsq) {
    activeChips.push({
      label: 'Includes DSQ',
      clear: () => onUpdateFilters({ ...filters, hasDsq: false }),
    });
  }
  if (mapBoundsActive) {
    activeChips.push({
      label: 'Map Area Filtered',
      clear: onClearMapBounds,
    });
  }

  const quickCategories: { value: SearchFilters['category']; label: string }[] = [
    { value: 'all', label: 'All Listings' },
    { value: 'house', label: 'Houses' },
    { value: 'apartment', label: 'Apartments' },
    { value: 'office', label: 'Offices' },
    { value: 'warehouse', label: 'Warehouses' },
    { value: 'land', label: 'Land' },
  ];

  const gridColsClass =
    viewMode === 'grid'
      ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
      : 'grid-cols-1 md:grid-cols-2';

  return (
    <section
      aria-label="Property search results"
      className="flex-1 min-w-0 px-3 sm:px-4 lg:px-6 py-2.5 sm:py-4 lg:py-5 overflow-y-auto pane-scroll"
    >
      {/* Breadcrumb & Heading */}
      <div className="flex flex-wrap items-center sm:items-end justify-between gap-2 pb-2 sm:pb-3 border-b border-[#E4E2DD]">
        <div>
          <p className="hidden sm:block text-xs text-[#54575F] mb-0.5">
            <span>Kenya</span>
            <span aria-hidden="true"> / </span>
            <span>
              {filters.locationNodes.length === 1
                ? filters.locationNodes[0]
                : 'Nairobi, Kiambu & Coast'}
            </span>
          </p>
          <h2 className="font-editorial text-xl sm:text-2xl lg:text-3xl font-semibold text-[#141517] leading-tight">
            {categoryHeadingMap[filters.category]}
          </h2>
          <p className="text-[11px] sm:text-xs text-[#54575F] mt-0.5 tabular-nums">
            {properties.length} verified{' '}
            {properties.length === 1 ? 'listing' : 'listings'} · No viewing fees
          </p>
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-1.5 shrink-0">
          <label
            htmlFor="property-sort"
            className="hidden sm:inline text-xs font-medium text-[#54575F]"
          >
            Sort by
          </label>
          <select
            id="property-sort"
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="px-2.5 py-1 sm:py-1.5 text-xs font-medium bg-white border border-[#E4E2DD] rounded-lg text-[#141517] focus:outline-none focus:border-[#0F4C3A]"
          >
            <option value="newest">Newest Listed</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="size_desc">Floor Area: Largest</option>
          </select>
        </div>
      </div>

      {/* Compact Single-Row Category Strip */}
      <div
        role="group"
        aria-label="Quick property category filter"
        className="flex items-center gap-1.5 overflow-x-auto py-2 border-b border-[#E4E2DD] no-scrollbar"
      >
        {quickCategories.map((cat) => {
          const active = filters.category === cat.value;
          return (
            <button
              key={cat.value}
              type="button"
              aria-pressed={active}
              onClick={() => onUpdateFilters({ ...filters, category: cat.value })}
              className={`px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#0F4C3A] text-white border-[#0F4C3A]'
                  : 'bg-white text-[#54575F] border-[#E4E2DD] hover:text-[#141517]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Removable Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 py-3">
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-[#F2F0EB] text-[#141517] hover:bg-[#E4E2DD] rounded-md transition-colors"
            >
              <span>{chip.label}</span>
              <X className="w-3 h-3 text-[#54575F]" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              onResetFilters();
              onClearMapBounds();
            }}
            className="text-xs font-medium text-[#0F4C3A] hover:underline px-1.5"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Results Grid or Empty State */}
      {properties.length > 0 ? (
        <div className={`grid ${gridColsClass} gap-5 pt-4 pb-8`}>
          {properties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              currency={currency}
              isShortlisted={shortlistIds.includes(property.id)}
              isHighlighted={highlightedPropertyId === property.id}
              onToggleShortlist={onToggleShortlist}
              onHoverChange={onHoverProperty}
              onSelectProperty={onSelectProperty}
            />
          ))}
        </div>
      ) : (
        <div className="my-12 py-14 px-6 bg-white border border-[#E4E2DD] rounded-xl text-center max-w-md mx-auto">
          <SearchX
            className="w-10 h-10 text-[#54575F] mx-auto mb-3"
            aria-hidden="true"
          />
          <h2 className="font-editorial text-2xl font-semibold text-[#141517] mb-1">
            No matching properties
          </h2>
          <p className="text-sm text-[#54575F] mb-5">
            Try widening your square footage, switching location corridors, or
            clearing active filters.
          </p>
          <button
            type="button"
            onClick={() => {
              onResetFilters();
              onClearMapBounds();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset All Filters</span>
          </button>
        </div>
      )}
    </section>
  );
};
