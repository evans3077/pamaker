import React, { useMemo, useState } from 'react';
import { PROPERTIES } from './data/properties';
import {
  CurrencyCode,
  MapBounds,
  Property,
  PropertyCategory,
  SearchFilters,
  SortOption,
  ViewMode,
} from './types/property';
import {
  applyHeroQuickSearch,
  DEFAULT_FILTERS,
  filterProperties,
  sortProperties,
} from './utils/propertySearch';
import { TopNavHeader, WorkspaceToolbar } from './components/SearchHeader';
import { HeroBanner, HeroQuickIntent } from './components/HeroBanner';
import { SplitSearchLayout } from './components/SplitSearchLayout';
import { ShortlistDrawer } from './components/ShortlistDrawer';
import { ViewingBookingModal } from './components/ViewingBookingModal';
import { PropertyDetailModal } from './components/PropertyDetailModal';

export default function App() {
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortOption>('newest');
  const [currency, setCurrency] = useState<CurrencyCode>('KES');
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [showDesktopSidebar, setShowDesktopSidebar] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const [shortlistIds, setShortlistIds] = useState<string[]>([]);
  const [isShortlistOpen, setIsShortlistOpen] = useState(false);

  const [selectedProperty, setSelectedProperty] = useState<Property | null>(
    null
  );
  const [bookingProperty, setBookingProperty] = useState<Property | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  const [searchAsMapMoves, setSearchAsMapMoves] = useState(false);
  const [mapBounds, setMapBounds] = useState<MapBounds | null>(null);

  const filteredAndSorted = useMemo(() => {
    const filtered = filterProperties(
      PROPERTIES,
      filters,
      searchAsMapMoves ? mapBounds : null
    );
    return sortProperties(filtered, sort);
  }, [filters, sort, searchAsMapMoves, mapBounds]);

  const shortlistedProperties = useMemo(
    () => PROPERTIES.filter((p) => shortlistIds.includes(p.id)),
    [shortlistIds]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.purpose !== 'all') count++;
    if (filters.category !== 'all') count++;
    count += filters.locationNodes.length;
    if (filters.minPriceKes !== null || filters.maxPriceKes !== null) count++;
    if (filters.minBedrooms !== null) count++;
    if (filters.minSqft !== null) count++;
    if (filters.minAcres !== null) count++;
    if (filters.hasDsq) count++;
    if (filters.threePhasePower) count++;
    if (filters.truckAccess40ft) count++;
    if (filters.borehole) count++;
    if (filters.backupGenerator) count++;
    if (filters.readyTitleOnly) count++;
    if (filters.offPlanOnly) count++;
    return count;
  }, [filters]);

  const scrollToWorkspace = () => {
    const el = document.getElementById('search-workspace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsMobileFilterOpen((v) => !v);
    } else {
      setShowDesktopSidebar((v) => !v);
    }
  };

  const handleSelectNavVertical = (category: PropertyCategory) => {
    setFilters({ ...DEFAULT_FILTERS, category });
    setMapBounds(null);
    scrollToWorkspace();
  };

  const handleHeroQuickSearch = (params: {
    intent: HeroQuickIntent;
    query: string;
    locationNode: string;
  }) => {
    setFilters((prev) => applyHeroQuickSearch(prev, params));
    setMapBounds(null);
    scrollToWorkspace();
  };

  const handleToggleShortlist = (id: string) => {
    setShortlistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setMapBounds(null);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAF9F6]">
      <TopNavHeader
        activeCategory={filters.category}
        onSelectNavVertical={handleSelectNavVertical}
        onOpenBooking={() => {
          setBookingProperty(null);
          setIsBookingOpen(true);
        }}
      />

      <HeroBanner
        currency={currency}
        onCurrencyChange={setCurrency}
        onQuickSearch={handleHeroQuickSearch}
        onExploreAll={scrollToWorkspace}
      />

      <div id="search-workspace" className="scroll-mt-16 flex flex-col">
        <WorkspaceToolbar
          query={filters.query}
          onQueryChange={(query) => setFilters({ ...filters, query })}
          currency={currency}
          onCurrencyChange={setCurrency}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          shortlistCount={shortlistIds.length}
          onOpenShortlist={() => setIsShortlistOpen(true)}
          showSidebar={showDesktopSidebar}
          onToggleSidebar={handleToggleSidebar}
          activeFilterCount={activeFilterCount}
        />

        <SplitSearchLayout
          properties={filteredAndSorted}
          filters={filters}
          onUpdateFilters={setFilters}
          onResetFilters={handleResetFilters}
          sort={sort}
          onSortChange={setSort}
          currency={currency}
          viewMode={viewMode}
          shortlistIds={shortlistIds}
          onToggleShortlist={handleToggleShortlist}
          showDesktopSidebar={showDesktopSidebar}
          isMobileFilterOpen={isMobileFilterOpen}
          onCloseMobileFilter={() => setIsMobileFilterOpen(false)}
          onSelectProperty={setSelectedProperty}
          searchAsMapMoves={searchAsMapMoves}
          onToggleSearchAsMapMoves={setSearchAsMapMoves}
          mapBoundsActive={searchAsMapMoves && mapBounds !== null}
          onBoundsChange={setMapBounds}
        />
      </div>

      <ShortlistDrawer
        isOpen={isShortlistOpen}
        onClose={() => setIsShortlistOpen(false)}
        properties={shortlistedProperties}
        currency={currency}
        onRemove={handleToggleShortlist}
        onSelectProperty={setSelectedProperty}
      />

      <PropertyDetailModal
        property={selectedProperty}
        currency={currency}
        onClose={() => setSelectedProperty(null)}
        onBookViewing={(prop) => {
          setBookingProperty(prop);
          setIsBookingOpen(true);
        }}
      />

      <ViewingBookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        property={bookingProperty}
      />
    </div>
  );
}
