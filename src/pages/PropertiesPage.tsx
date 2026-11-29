import React from 'react';
import {
  CurrencyCode,
  MapBounds,
  Property,
  SearchFilters,
  SortOption,
  ViewMode,
} from '../types/property';
import { HeroBanner, HeroQuickIntent } from '../components/HeroBanner';
import { WorkspaceToolbar } from '../components/SearchHeader';
import { SplitSearchLayout } from '../components/SplitSearchLayout';
import { FaqSection } from '../components/FaqSection';

interface PropertiesPageProps {
  properties: Property[];
  filters: SearchFilters;
  onUpdateFilters: (next: SearchFilters) => void;
  onResetFilters: () => void;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  viewMode: ViewMode;
  onViewModeChange: (viewMode: ViewMode) => void;
  shortlistIds: string[];
  shortlistCount: number;
  onToggleShortlist: (id: string) => void;
  onOpenShortlist: () => void;
  showDesktopSidebar: boolean;
  isMobileFilterOpen: boolean;
  onToggleSidebar: () => void;
  onCloseMobileFilter: () => void;
  activeFilterCount: number;
  onSelectProperty: (property: Property) => void;
  onHeroQuickSearch: (params: {
    intent: HeroQuickIntent;
    locationNode: string;
    minBedrooms?: number | null;
    minSqft?: number | null;
    minAcres?: number | null;
    scrollToResults?: boolean;
  }) => void;
  onExploreAll: () => void;
  searchAsMapMoves: boolean;
  onToggleSearchAsMapMoves: (enabled: boolean) => void;
  mapBounds: MapBounds | null;
  onBoundsChange: (bounds: MapBounds | null) => void;
}

export const PropertiesPage: React.FC<PropertiesPageProps> = ({
  properties,
  filters,
  onUpdateFilters,
  onResetFilters,
  sort,
  onSortChange,
  currency,
  onCurrencyChange,
  viewMode,
  onViewModeChange,
  shortlistIds,
  shortlistCount,
  onToggleShortlist,
  onOpenShortlist,
  showDesktopSidebar,
  isMobileFilterOpen,
  onToggleSidebar,
  onCloseMobileFilter,
  activeFilterCount,
  onSelectProperty,
  onHeroQuickSearch,
  onExploreAll,
  searchAsMapMoves,
  onToggleSearchAsMapMoves,
  mapBounds,
  onBoundsChange,
}) => {
  return (
    <>
      <HeroBanner
        filters={filters}
        resultCount={properties.length}
        currency={currency}
        onQuickSearch={onHeroQuickSearch}
        onExploreAll={onExploreAll}
        onSelectFeaturedProperty={onSelectProperty}
      />

      <div id="search-workspace" className="scroll-mt-16 flex flex-col">
        <WorkspaceToolbar
          query={filters.query}
          onQueryChange={(query) => onUpdateFilters({ ...filters, query })}
          currency={currency}
          onCurrencyChange={onCurrencyChange}
          viewMode={viewMode}
          onViewModeChange={onViewModeChange}
          shortlistCount={shortlistCount}
          onOpenShortlist={onOpenShortlist}
          showSidebar={showDesktopSidebar}
          onToggleSidebar={onToggleSidebar}
          activeFilterCount={activeFilterCount}
        />

        <SplitSearchLayout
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
          showDesktopSidebar={showDesktopSidebar}
          isMobileFilterOpen={isMobileFilterOpen}
          onCloseMobileFilter={onCloseMobileFilter}
          onSelectProperty={onSelectProperty}
          searchAsMapMoves={searchAsMapMoves}
          onToggleSearchAsMapMoves={onToggleSearchAsMapMoves}
          mapBoundsActive={searchAsMapMoves && mapBounds !== null}
          onBoundsChange={onBoundsChange}
        />
      </div>

      <FaqSection pageContext="properties" />
    </>
  );
};
