import React, { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { PROPERTIES } from './data/properties';
import {
  AGENCY_PROFILE,
  FAQ_ITEMS,
  GOOGLE_REVIEW_SUMMARY,
} from './data/agencyContent';
import {
  AppPage,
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
  buildAgencyJsonLd,
  DEFAULT_FILTERS,
  filterProperties,
  sortProperties,
} from './utils/propertySearch';
import { pageToHash, parseAppPage } from './utils/navigation';
import { TopNavHeader, WorkspaceToolbar } from './components/SearchHeader';
import { HeroBanner, HeroQuickIntent } from './components/HeroBanner';
import { SplitSearchLayout } from './components/SplitSearchLayout';
import { LocationsPage } from './components/LocationsPage';
import { ServicesTrustSection } from './components/ServicesTrustSection';
import { ReviewsSection } from './components/ReviewsSection';
import { GuidesPage } from './components/GuidesPage';
import { FaqSection } from './components/FaqSection';
import { ConversionFooter } from './components/ConversionFooter';
import { ShortlistDrawer } from './components/ShortlistDrawer';
import { ViewingBookingModal } from './components/ViewingBookingModal';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { ListPropertyModal } from './components/ListPropertyModal';

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>(() =>
    typeof window !== 'undefined'
      ? parseAppPage(window.location.hash)
      : 'properties'
  );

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
  const [isListPropertyOpen, setIsListPropertyOpen] = useState(false);

  const [searchAsMapMoves, setSearchAsMapMoves] = useState(false);
  const [mapBounds, setMapBounds] = useState<MapBounds | null>(null);

  // Sync URL hash <-> activePage cleanly (supports Back/Forward navigation)
  useEffect(() => {
    const onHashChange = () => {
      setActivePage(parseAppPage(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Inject Schema.org RealEstateAgent + AggregateRating + FAQPage JSON-LD
  useEffect(() => {
    const scriptId = 'savanna-jsonld-graph';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = buildAgencyJsonLd({
      brandName: AGENCY_PROFILE.brandName,
      officeAddress: AGENCY_PROFILE.officeAddress,
      phone: AGENCY_PROFILE.localPhone,
      ratingValue: GOOGLE_REVIEW_SUMMARY.rating,
      reviewCount: GOOGLE_REVIEW_SUMMARY.reviewCount,
      faqs: FAQ_ITEMS,
    });
  }, []);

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

  const navigateToPage = (page: AppPage, scrollTargetId?: string) => {
    setActivePage(page);
    setIsMobileFilterOpen(false);
    const targetHash = pageToHash(page);
    if (typeof window !== 'undefined' && window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    if (scrollTargetId) {
      setTimeout(() => {
        const el = document.getElementById(scrollTargetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const scrollToWorkspace = () => {
    if (activePage !== 'properties') {
      navigateToPage('properties', 'search-workspace');
      return;
    }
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

  const handleSelectVertical = (category: PropertyCategory) => {
    setFilters({ ...DEFAULT_FILTERS, category });
    setMapBounds(null);
    navigateToPage('properties', 'search-workspace');
  };

  const handleSelectLocationNode = (nodeName: string) => {
    setFilters({ ...DEFAULT_FILTERS, locationNodes: [nodeName] });
    setMapBounds(null);
    navigateToPage('properties', 'search-workspace');
  };

  const handleHeroQuickSearch = (params: {
    intent: HeroQuickIntent;
    query: string;
    locationNode: string;
    minBedrooms?: number | null;
    minSqft?: number | null;
    minAcres?: number | null;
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
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen flex flex-col bg-[#FAF9F6]">
        <TopNavHeader
          activePage={activePage}
          onNavigatePage={(page) => navigateToPage(page)}
          onOpenBooking={() => {
            setBookingProperty(null);
            setIsBookingOpen(true);
          }}
          onOpenListProperty={() => setIsListPropertyOpen(true)}
        />

        {activePage === 'properties' && (
          <>
            <HeroBanner
              currency={currency}
              onCurrencyChange={setCurrency}
              onQuickSearch={handleHeroQuickSearch}
              onExploreAll={scrollToWorkspace}
              onSelectFeaturedProperty={setSelectedProperty}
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
          </>
        )}

        {activePage === 'locations' && (
          <LocationsPage
            properties={PROPERTIES}
            activeNodes={filters.locationNodes}
            currency={currency}
            onSelectLocationNode={handleSelectLocationNode}
            onSelectVertical={handleSelectVertical}
            onBackToProperties={() => navigateToPage('properties')}
          />
        )}

        {activePage === 'services' && (
          <ServicesTrustSection
            onOpenListProperty={() => setIsListPropertyOpen(true)}
            onOpenBooking={() => {
              setBookingProperty(null);
              setIsBookingOpen(true);
            }}
            onBackToProperties={() => navigateToPage('properties')}
          />
        )}

        {activePage === 'reviews' && (
          <ReviewsSection
            onBackToProperties={() => navigateToPage('properties')}
          />
        )}

        {activePage === 'guides' && (
          <GuidesPage
            onSelectVertical={handleSelectVertical}
            onBackToProperties={() => navigateToPage('properties')}
          />
        )}

        <FaqSection pageContext={activePage} />

        <ConversionFooter
          onSelectVertical={handleSelectVertical}
          onSelectLocationNode={handleSelectLocationNode}
          onNavigatePage={(page) => navigateToPage(page)}
          onOpenListProperty={() => setIsListPropertyOpen(true)}
        />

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

        <ListPropertyModal
          isOpen={isListPropertyOpen}
          onClose={() => setIsListPropertyOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
