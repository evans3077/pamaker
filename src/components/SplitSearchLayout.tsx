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
    <main className="max-w-[1600px] mx-auto w-full lg:flex-none lg:h-[calc(100vh-128px)] flex flex-col lg:flex-row overflow-hidden relative">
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
            ? 'flex h-[calc(100vh-170px)]'
            : 'hidden'
        } ${
          showMapDesktop ? 'lg:flex' : 'lg:hidden'
        } ${
          viewMode === 'map' ? 'lg:flex-1' : 'lg:w-[39%] xl:w-[40%]'
        } lg:h-full shrink-0 border-l border-[#E4E2DD]`}
      >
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
