import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, MapPin, RotateCcw, SearchX, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  CurrencyCode,
  Property,
  SearchFilters,
  SortOption,
  ViewMode,
} from '../types/property';
import { DEFAULT_FILTERS, sanitizeWhatsappNumber } from '../utils/propertySearch';
import { PropertyCard } from './PropertyCard';
import { WhatsAppIcon } from './WhatsAppIcon';

const PAGE_SIZE = 6;
const RECOVERY_NODES = ['Karen', 'Westlands', 'Kileleshwa', 'Kilimani'] as const;

interface PropertyGridProps {
  properties: Property[];
  filters: SearchFilters;
  onUpdateFilters: (next: SearchFilters) => void;
  onResetFilters: () => void;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  currency: CurrencyCode;
  viewMode: ViewMode;
  showDesktopSidebar?: boolean;
  shortlistIds: string[];
  onToggleShortlist: (id: string) => void;
  highlightedPropertyId: string | null;
  onHoverProperty: (id: string | null) => void;
  onSelectProperty: (property: Property) => void;
  mapBoundsActive: boolean;
  onClearMapBounds: () => void;
  siteOrigin?: string;
  localPhone?: string;
  localWhatsapp?: string;
  enabledNodes?: string[];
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
  showDesktopSidebar = true,
  shortlistIds,
  onToggleShortlist,
  highlightedPropertyId,
  onHoverProperty,
  onSelectProperty,
  mapBoundsActive,
  onClearMapBounds,
  siteOrigin,
  localPhone = SITE_CONFIG.localPhone,
  localWhatsapp = SITE_CONFIG.localWhatsapp,
  enabledNodes,
}) => {
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [isFilterUpdating, setIsFilterUpdating] = useState<boolean>(false);
  const hasMountedRef = useRef<boolean>(false);
  const loadMoreSentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    setIsFilterUpdating(true);
    const timer = window.setTimeout(() => setIsFilterUpdating(false), 180);
    return () => window.clearTimeout(timer);
  }, [filters, sort, mapBoundsActive]);

  const displayedProperties = properties.slice(0, visibleCount);
  const remainingCount = Math.max(0, properties.length - displayedProperties.length);
  const nextBatchCount = Math.min(PAGE_SIZE, remainingCount);

  // Automatic progressive listing loading as user scrolls toward the grid bottom
  useEffect(() => {
    if (remainingCount <= 0) return;

    const advanceBatch = () => {
      setVisibleCount((prev) =>
        Math.min(properties.length, prev + PAGE_SIZE)
      );
    };

    const sentinel = loadMoreSentinelRef.current;
    let observer: IntersectionObserver | null = null;
    if (sentinel && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            advanceBatch();
          }
        },
        { rootMargin: '450px 0px', threshold: 0 }
      );
      observer.observe(sentinel);
    }

    const handleScroll = () => {
      if (!sentinel || typeof window === 'undefined' || window.scrollY <= 0) {
        return;
      }
      const rect = sentinel.getBoundingClientRect();
      if (rect.height > 0 && rect.top <= window.innerHeight + 450) {
        advanceBatch();
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', handleScroll, { passive: true });
    }

    return () => {
      observer?.disconnect();
      if (typeof window !== 'undefined') {
        window.removeEventListener('scroll', handleScroll);
      }
    };
  }, [remainingCount, properties.length]);

  const categoryHeadingMap: Record<SearchFilters['category'], string> = {
    all: 'Curated Nairobi Homes, Estates, Land & Commercial Stock',
    apartments: 'Apartments & Suites in Nairobi',
    penthouses: 'Luxury Sky Penthouses in Nairobi',
    villas: 'Villas, Townhouses & Estates Across Nairobi',
    'short-stay': 'Furnished Airbnb & Short-Stay Suites',
    land: 'Land & Development Plots Across Kenya',
    offices: 'Commercial & Office Spaces',
    warehouses: 'Warehouses & Industrial Godowns',
  };

  const isMultiVerticalEmptyCategory =
    filters.category === 'land' ||
    filters.category === 'offices' ||
    filters.category === 'warehouses';

  const activeChips: { label: string; clear: () => void }[] = [];
  if (filters.query.trim()) {
    activeChips.push({
      label: `Search: "${filters.query.trim()}"`,
      clear: () => onUpdateFilters({ ...filters, query: '' }),
    });
  }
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
  if (filters.minBedrooms) {
    activeChips.push({
      label: `${filters.minBedrooms}+ Bedrooms`,
      clear: () => onUpdateFilters({ ...filters, minBedrooms: null }),
    });
  }
  if (filters.allEnsuite) {
    activeChips.push({
      label: 'All Bedrooms En-Suite',
      clear: () => onUpdateFilters({ ...filters, allEnsuite: false }),
    });
  }
  if (filters.dsq) {
    activeChips.push({
      label: 'DSQ Available',
      clear: () => onUpdateFilters({ ...filters, dsq: false }),
    });
  }
  if (filters.backupGenerator) {
    activeChips.push({
      label: 'Full Backup Generator',
      clear: () => onUpdateFilters({ ...filters, backupGenerator: false }),
    });
  }
  if (filters.borehole) {
    activeChips.push({
      label: 'Borehole Water',
      clear: () => onUpdateFilters({ ...filters, borehole: false }),
    });
  }
  if (filters.swimmingPool) {
    activeChips.push({
      label: 'Swimming Pool',
      clear: () => onUpdateFilters({ ...filters, swimmingPool: false }),
    });
  }
  if (filters.gym) {
    activeChips.push({
      label: 'Gym & Wellness',
      clear: () => onUpdateFilters({ ...filters, gym: false }),
    });
  }
  if (filters.lift) {
    activeChips.push({
      label: 'High-Speed Lift',
      clear: () => onUpdateFilters({ ...filters, lift: false }),
    });
  }
  if (filters.gatedCommunity) {
    activeChips.push({
      label: 'Gated Community',
      clear: () => onUpdateFilters({ ...filters, gatedCommunity: false }),
    });
  }
  if (mapBoundsActive) {
    activeChips.push({
      label: 'Map Area Filtered',
      clear: onClearMapBounds,
    });
  }

  const gridColsClass =
    viewMode === 'grid'
      ? showDesktopSidebar
        ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
      : showDesktopSidebar
      ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-2';

  return (
    <section
      aria-label="Property search results"
      className="flex-1 min-w-0 px-4 sm:px-5 lg:px-6 py-4 sm:py-5 lg:py-6"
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
                : 'Nairobi & Satellite Neighborhoods'}
            </span>
          </p>
          <h2
            id="property-results-heading"
            tabIndex={-1}
            className="font-editorial text-xl sm:text-2xl lg:text-3xl font-semibold text-[#14452B] leading-tight focus:outline-none"
          >
            {categoryHeadingMap[filters.category]}
          </h2>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] sm:text-xs text-[#54575F] tabular-nums">
            <p aria-live="polite" aria-atomic="true">
              {properties.length === 0
                ? '0 verified listings · No viewing fees'
                : `Showing 1–${displayedProperties.length} of ${properties.length} verified ${
                    properties.length === 1 ? 'listing' : 'listings'
                  } · No viewing fees`}
            </p>
            {activeChips.length > 0 && (
              <span className="text-[#1B5E3A] font-medium">
                · {activeChips.length} active{' '}
                {activeChips.length === 1 ? 'filter' : 'filters'} synced
              </span>
            )}
          </div>
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-1.5 shrink-0">
          <label
            htmlFor="property-sort"
            className="sr-only sm:not-sr-only sm:inline text-xs font-medium text-[#54575F]"
          >
            Sort by
          </label>
          <select
            id="property-sort"
            name="sort"
            aria-label="Sort properties"
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="px-2.5 py-1 sm:py-1.5 text-xs font-medium bg-white border border-[#E4E2DD] hover:border-[#1B5E3A]/50 rounded-lg text-[#141517] focus:outline-none focus:border-[#1B5E3A] cursor-pointer transition-colors"
          >
            <option value="newest">Newest Listed</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="size_desc">Bedrooms / Size: Largest</option>
          </select>
        </div>
      </div>

      {/* Removable Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 py-3">
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.clear}
              aria-label={`Remove filter ${chip.label}`}
              className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium bg-[#F3F8F5] text-[#14452B] border border-[#1B5E3A]/25 hover:bg-[#EAF3EE] rounded-md transition-colors cursor-pointer"
            >
              <span>{chip.label}</span>
              <X className="w-3.5 h-3.5 sm:w-3 sm:h-3 text-[#1B5E3A]" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              onResetFilters();
              onClearMapBounds();
            }}
            className="min-h-[36px] sm:min-h-0 text-xs font-medium text-[#1B5E3A] hover:underline px-2.5 py-1.5 sm:px-1.5 sm:py-0"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Subtle Non-Blocking Filter Transition Shimmer */}
      {isFilterUpdating && (
        <div
          aria-hidden="true"
          className="h-1 w-full rounded-full bg-[#EAF3EE] overflow-hidden mt-2"
        >
          <div className="h-full w-1/2 bg-[#1B5E3A]/60 animate-pulse rounded-full" />
        </div>
      )}

      {/* Results Grid, Pagination & Empty State Recovery */}
      {properties.length > 0 ? (
        <div className="pt-5 pb-24 md:pb-10 space-y-6">
          <div
            className={`grid ${gridColsClass} gap-5 transition-opacity duration-150 ${
              isFilterUpdating ? 'opacity-85' : 'opacity-100'
            }`}
          >
            {displayedProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                currency={currency}
                isShortlisted={shortlistIds.includes(property.id)}
                isHighlighted={highlightedPropertyId === property.id}
                onToggleShortlist={onToggleShortlist}
                onHoverChange={onHoverProperty}
                onSelectProperty={onSelectProperty}
                siteOrigin={siteOrigin}
              />
            ))}
          </div>

          {remainingCount > 0 && (
            <div className="pt-2 flex flex-col items-center gap-2 border-t border-[#E4E2DD]">
              <div
                ref={loadMoreSentinelRef}
                aria-hidden="true"
                className="h-1 w-full"
              />
              <p className="text-xs text-[#54575F] tabular-nums pt-2">
                Showing {displayedProperties.length} of {properties.length} verified
                properties · Loading more automatically as you scroll
              </p>
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((prev) =>
                    Math.min(properties.length, prev + PAGE_SIZE)
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#141517] bg-white border border-[#E4E2DD] hover:border-[#1B5E3A] hover:text-[#1B5E3A] rounded-lg transition-colors shadow-2xs"
              >
                <span>
                  Show {nextBatchCount} More{' '}
                  {nextBatchCount === 1 ? 'Property' : 'Properties'}
                </span>
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div
          role="status"
          className="my-10 py-12 px-6 bg-white border border-[#E4E2DD] rounded-xl text-center max-w-xl mx-auto space-y-5"
        >
          <div>
            <SearchX
              className="w-10 h-10 text-[#1B5E3A] mx-auto mb-3"
              aria-hidden="true"
            />
            <h2 className="font-editorial text-2xl font-semibold text-[#141517] mb-1.5">
              {isMultiVerticalEmptyCategory
                ? `Off-Market ${categoryHeadingMap[filters.category]}`
                : 'No matching residences'}
            </h2>
            <p className="text-sm text-[#54575F] leading-relaxed">
              {isMultiVerticalEmptyCategory
                ? `No active spaces listed in this category today — request off-market commercial/industrial stock or list your property with Pamaker on ${localPhone}.`
                : 'Try adjusting your bedroom count, switching Nairobi neighborhoods, or clearing active filters.'}
            </p>
          </div>

          {isMultiVerticalEmptyCategory && (
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <a
                href={`https://wa.me/${sanitizeWhatsappNumber(
                  localWhatsapp
                )}?text=${encodeURIComponent(
                  `Hello Pamaker Homes, I am looking for off-market stock in "${categoryHeadingMap[filters.category]}" or would like to list a property.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#D9B45B]" />
                <span>Request Off-Market Stock · {localPhone}</span>
              </a>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#54575F]">
              Explore active Nairobi neighborhoods
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {(enabledNodes && enabledNodes.length > 0
                ? RECOVERY_NODES.filter((node) => enabledNodes.includes(node)).length > 0
                  ? RECOVERY_NODES.filter((node) => enabledNodes.includes(node))
                  : enabledNodes.slice(0, 4)
                : RECOVERY_NODES
              ).map((node) => (
                <button
                  key={node}
                  type="button"
                  onClick={() => {
                    onClearMapBounds();
                    onUpdateFilters({
                      ...DEFAULT_FILTERS,
                      locationNodes: [node],
                    });
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#141517] bg-[#FAF9F6] border border-[#E4E2DD] hover:border-[#1B5E3A] hover:text-[#1B5E3A] rounded-lg transition-colors"
                >
                  <MapPin className="w-3 h-3 text-[#1B5E3A]" aria-hidden="true" />
                  <span>{node}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => {
                onResetFilters();
                onClearMapBounds();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#14452B] bg-[#F3F8F5] border border-[#1B5E3A]/30 hover:bg-[#EAF3EE] rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>View All Active Properties</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
