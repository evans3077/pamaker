import React, { useState } from 'react';
import { List, Map as MapIcon, MessageCircle } from 'lucide-react';
import {
  CurrencyCode,
  MapBounds,
  Property,
  SearchFilters,
  SortOption,
  ViewMode,
} from '../types/property';
import { FilterSidebar } from './FilterSidebar';
import { PropertyGrid } from './PropertyGrid';
import { InteractiveMapPane } from './InteractiveMapPane';
import { formatPropertyPrice } from '../utils/propertySearch';

interface SplitSearchLayoutProps {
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
  showDesktopSidebar: boolean;
  isMobileFilterOpen: boolean;
  onCloseMobileFilter: () => void;
  onSelectProperty: (property: Property) => void;
  searchAsMapMoves: boolean;
  onToggleSearchAsMapMoves: (enabled: boolean) => void;
  mapBoundsActive: boolean;
  onBoundsChange: (bounds: MapBounds | null) => void;
}

export const SplitSearchLayout: React.FC<SplitSearchLayoutProps> = ({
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
  showDesktopSidebar,
  isMobileFilterOpen,
  onCloseMobileFilter,
  onSelectProperty,
  searchAsMapMoves,
  onToggleSearchAsMapMoves,
  mapBoundsActive,
  onBoundsChange,
}) => {
  const [highlightedPropertyId, setHighlightedPropertyId] = useState<
    string | null
  >(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');

  const showGridDesktop = viewMode !== 'map';
  const showMapDesktop = viewMode !== 'grid';

  return (
    <main className="max-w-[1600px] mx-auto w-full lg:flex-none lg:h-[calc(100vh-128px)] flex flex-col lg:flex-row overflow-hidden relative border-b border-[#E4E2DD]">
      {/* Zone A: Advanced Filtering Sidebar */}
      <FilterSidebar
        filters={filters}
        onChange={onUpdateFilters}
        onReset={onResetFilters}
        currency={currency}
        resultCount={properties.length}
        isMobileDrawerOpen={isMobileFilterOpen}
        onCloseMobileDrawer={onCloseMobileFilter}
        isDesktopVisible={showDesktopSidebar}
      />

      {/* Zone B: Grid-Based Property Listing Cards */}
      <div
        className={`${
          mobileView === 'list' ? 'flex' : 'hidden'
        } ${
          showGridDesktop ? 'lg:flex' : 'lg:hidden'
        } flex-1 min-w-0 min-h-0 flex-col overflow-hidden`}
      >
        <PropertyGrid
          properties={properties}
          filters={filters}
          onUpdateFilters={onUpdateFilters}
          onResetFilters={onResetFilters}
          sort={sort}
          onSortChange={onSortChange}
          currency={currency}
          viewMode={viewMode}
          shortlistIds={shortlistIds}
          onToggleShortlist={onToggleShortlist}
          highlightedPropertyId={highlightedPropertyId}
          onHoverProperty={setHighlightedPropertyId}
          onSelectProperty={onSelectProperty}
          mapBoundsActive={mapBoundsActive}
          onClearMapBounds={() => {
            onToggleSearchAsMapMoves(false);
            onBoundsChange(null);
          }}
        />
      </div>

      {/* Zone C: Sticky Interactive Map Container */}
      <aside
        aria-label="Interactive property map"
        className={`${
          mobileView === 'map'
            ? 'flex flex-col h-[calc(100vh-185px)]'
            : 'hidden'
        } ${
          showMapDesktop ? 'lg:flex' : 'lg:hidden'
        } ${
          viewMode === 'map' ? 'lg:flex-1' : 'lg:w-[39%] xl:w-[40%]'
        } lg:h-full shrink-0 border-l border-[#E4E2DD] relative`}
      >
        <div className="flex-1 min-h-0">
          <InteractiveMapPane
            properties={properties}
            currency={currency}
            highlightedPropertyId={highlightedPropertyId}
            onHoverProperty={setHighlightedPropertyId}
            onSelectProperty={onSelectProperty}
            searchAsMapMoves={searchAsMapMoves}
            onToggleSearchAsMapMoves={onToggleSearchAsMapMoves}
            onBoundsChange={onBoundsChange}
          />
        </div>

        {/* Mobile Map Horizontal Swipeable Card Deck (per Doc 04 Wireframe) */}
        {mobileView === 'map' && properties.length > 0 && (
          <div className="lg:hidden bg-[#FAF9F6] border-t border-[#E4E2DD] px-3 py-2.5 flex gap-2.5 overflow-x-auto snap-x">
            {properties.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectProperty(p)}
                className="snap-start shrink-0 w-64 bg-white border border-[#E4E2DD] rounded-lg p-2 flex items-center gap-2.5 text-left"
              >
                <img
                  src={p.imageUrl}
                  alt={p.title}
                  referrerPolicy="no-referrer"
                  className="w-16 h-14 object-cover rounded shrink-0 bg-[#F2F0EB]"
                />
                <div className="min-w-0">
                  <p className="text-[11px] text-[#54575F] truncate">
                    {p.locationNode} · {p.refCode}
                  </p>
                  <p className="text-xs font-semibold text-[#141517] line-clamp-1">
                    {p.title}
                  </p>
                  <p className="text-xs font-bold text-[#0F4C3A] tabular-nums">
                    {formatPropertyPrice(p, currency)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </aside>

      {/* Mobile Sticky Bottom Switcher (<= 12% viewport height) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-sm border-t border-[#E4E2DD] px-4 py-2.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() =>
            setMobileView((prev) => (prev === 'list' ? 'map' : 'list'))
          }
          className="flex-1 inline-flex items-center justify-center gap-2 py-2 text-xs font-semibold text-white bg-[#141517] rounded-lg"
        >
          {mobileView === 'list' ? (
            <>
              <MapIcon className="w-4 h-4" aria-hidden="true" />
              <span>Map View</span>
            </>
          ) : (
            <>
              <List className="w-4 h-4" aria-hidden="true" />
              <span>List View ({properties.length})</span>
            </>
          )}
        </button>

        <a
          href="https://wa.me/254712345678?text=Hello%20Savanna%20Estates%2C%20I%20would%20like%20assistance%20finding%20a%20property%20in%20Kenya."
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F4C3A] rounded-lg"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
      </div>
    </main>
  );
};
