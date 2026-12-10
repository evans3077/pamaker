import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Heart, X } from 'lucide-react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { buildPublicPageUrl } from './config/siteConfig';
import { PROPERTIES } from './data/properties';
import {
  AppPage,
  CurrencyCode,
  MapBounds,
  Property,
  PropertyCategory,
  SearchFilters,
  SiteControlConfig,
  SortOption,
  ViewMode,
} from './types/property';
import {
  applyHeroQuickSearch,
  DEFAULT_FILTERS,
  HeroQuickIntent,
} from './utils/propertySearch';
import {
  applyCurrencyRateToProperties,
  clearStudioInventoryState,
  loadStudioInventoryState,
  mergeLiveInventory,
  saveStudioInventoryState,
  StudioInventoryState,
} from './utils/propertyStorage';
import {
  selectActiveCorridors,
  selectFilteredListings,
  selectPublicListings,
} from './utils/selectors';
import {
  loadPreviousSiteControlConfig,
  loadSiteControlConfig,
  matchCorridorFromConfig,
  resetSiteControlConfig,
  rollbackSiteControlConfig,
  saveSiteControlConfig,
} from './utils/siteControlStorage';
import {
  pageToPath,
  parseAppPage,
} from './utils/navigation';
import {
  loadPersistedCurrency,
  loadPersistedShortlist,
  parseHashPropertyRef,
  parseSavedShortlistFromParams,
  savePersistedCurrency,
  savePersistedShortlist,
  searchParamsFromState,
  stateFromSearchParams,
} from './utils/urlState';
import { TopNavHeader } from './components/SearchHeader';
import { PropertiesPage } from './pages/PropertiesPage';
import { ConversionFooter } from './components/ConversionFooter';
import { ContextualConversionBand } from './components/ContextualConversionBand';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { SeoHead } from './components/SeoHead';
import { registerPamakerWebMcpTools } from './utils/webMcp';

const PropertyDetailPage = React.lazy(() =>
  import('./pages/PropertyDetailPage').then((m) => ({
    default: m.PropertyDetailPage,
  }))
);
const LocationsPage = React.lazy(() =>
  import('./pages/LocationsPage').then((m) => ({
    default: m.LocationsPage,
  }))
);
const ServicesPage = React.lazy(() =>
  import('./pages/ServicesPage').then((m) => ({
    default: m.ServicesPage,
  }))
);
const ReviewsPage = React.lazy(() =>
  import('./pages/ReviewsPage').then((m) => ({
    default: m.ReviewsPage,
  }))
);
const GuidesPage = React.lazy(() =>
  import('./pages/GuidesPage').then((m) => ({
    default: m.GuidesPage,
  }))
);
const AdminStudioPage = React.lazy(() =>
  import('./pages/AdminStudioPage').then((m) => ({
    default: m.AdminStudioPage,
  }))
);
const ShortlistDrawer = React.lazy(() =>
  import('./components/ShortlistDrawer').then((m) => ({
    default: m.ShortlistDrawer,
  }))
);
const ViewingBookingModal = React.lazy(() =>
  import('./components/ViewingBookingModal').then((m) => ({
    default: m.ViewingBookingModal,
  }))
);
const PropertyDetailModal = React.lazy(() =>
  import('./components/PropertyDetailModal').then((m) => ({
    default: m.PropertyDetailModal,
  }))
);
const ListPropertyModal = React.lazy(() =>
  import('./components/ListPropertyModal').then((m) => ({
    default: m.ListPropertyModal,
  }))
);

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [studioState, setStudioState] = useState<StudioInventoryState>(() =>
    loadStudioInventoryState()
  );
  const [siteControlConfig, setSiteControlConfig] = useState<SiteControlConfig>(
    () => loadSiteControlConfig()
  );
  const [hasRollback, setHasRollback] = useState<boolean>(() =>
    Boolean(loadPreviousSiteControlConfig())
  );
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(false);

  const rawLiveProperties = useMemo(
    () => mergeLiveInventory(PROPERTIES, studioState),
    [studioState]
  );

  const rateAdjustedProperties = useMemo(
    () =>
      applyCurrencyRateToProperties(
        rawLiveProperties,
        siteControlConfig.currency
      ),
    [rawLiveProperties, siteControlConfig.currency]
  );

  const publicProperties = useMemo(
    () =>
      selectPublicListings(
        rateAdjustedProperties,
        siteControlConfig.visibilityRules
      ),
    [rateAdjustedProperties, siteControlConfig.visibilityRules]
  );

  const activeCorridors = useMemo(
    () => selectActiveCorridors(siteControlConfig.corridors),
    [siteControlConfig.corridors]
  );

  const validPropertyIds = useMemo(
    () => new Set(publicProperties.map((p) => p.id)),
    [publicProperties]
  );

  const webMcpStateRef = useRef({
    rateAdjustedProperties,
    corridors: siteControlConfig.corridors,
    visibilityRules: siteControlConfig.visibilityRules,
    kesPerUsd: siteControlConfig.currency.kesPerUsd,
    siteOrigin: siteControlConfig.desks.siteOrigin,
  });
  webMcpStateRef.current = {
    rateAdjustedProperties,
    corridors: siteControlConfig.corridors,
    visibilityRules: siteControlConfig.visibilityRules,
    kesPerUsd: siteControlConfig.currency.kesPerUsd,
    siteOrigin: siteControlConfig.desks.siteOrigin,
  };

  useEffect(() => {
    return registerPamakerWebMcpTools({
      getListings: () => webMcpStateRef.current.rateAdjustedProperties,
      getCorridors: () => webMcpStateRef.current.corridors,
      getVisibilityRules: () => webMcpStateRef.current.visibilityRules,
      getKesPerUsd: () => webMcpStateRef.current.kesPerUsd,
      getSiteOrigin: () => webMcpStateRef.current.siteOrigin,
    });
  }, []);

  const handleSaveStudioState = useCallback((next: StudioInventoryState) => {
    setStudioState(next);
    return saveStudioInventoryState(next);
  }, []);

  const handleResetStudioState = useCallback(() => {
    const empty: StudioInventoryState = {
      customListings: [],
      overrides: {},
      deletedIds: [],
    };
    setStudioState(empty);
    clearStudioInventoryState();
  }, []);

  const isPropertyDetailRoute = location.pathname.startsWith('/property/');
  const activeDetailProperty = useMemo(() => {
    if (!isPropertyDetailRoute) return null;
    const slug = location.pathname.replace(/^\/property\//, '').split('/')[0];
    return publicProperties.find((p) => p.slug === slug) ?? null;
  }, [isPropertyDetailRoute, location.pathname, publicProperties]);

  const activePage: AppPage = useMemo(
    () => parseAppPage(location.pathname),
    [location.pathname]
  );

  const corridorPreset = useMemo(
    () =>
      matchCorridorFromConfig(location.pathname, siteControlConfig.corridors),
    [location.pathname, siteControlConfig.corridors]
  );

  // Hydrate initial workspace state from URL query string + corridor preset + persisted currency fallback
  const initialWorkspace = useMemo(() => {
    const persistedCurrency =
      loadPersistedCurrency() ?? siteControlConfig.currency.defaultCurrency;
    const parsed = stateFromSearchParams(searchParams, persistedCurrency);
    if (
      corridorPreset &&
      !searchParams.get('category') &&
      !searchParams.get('nodes')
    ) {
      return { ...parsed, filters: corridorPreset.filters };
    }
    return parsed;
    // Only compute on initial mount; subsequent URL syncs happen via setters/listeners
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initialSavedFromUrl = useMemo(
    () => parseSavedShortlistFromParams(searchParams, validPropertyIds),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [filters, setFilters] = useState<SearchFilters>(
    initialWorkspace.filters
  );
  const [sort, setSort] = useState<SortOption>(initialWorkspace.sort);
  const [currency, setCurrency] = useState<CurrencyCode>(
    initialWorkspace.currency
  );
  const [viewMode, setViewMode] = useState<ViewMode>(initialWorkspace.viewMode);
  const [showDesktopSidebar, setShowDesktopSidebar] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const handleSaveSiteControlConfig = useCallback(
    (next: SiteControlConfig) => {
      const saved = saveSiteControlConfig(next, siteControlConfig);
      setSiteControlConfig(next);
      setHasRollback(true);
      if (
        next.currency.defaultCurrency !==
        siteControlConfig.currency.defaultCurrency
      ) {
        setCurrency(next.currency.defaultCurrency);
      }
      return saved;
    },
    [siteControlConfig]
  );

  const handleRollbackSiteControlConfig = useCallback(() => {
    const prev = rollbackSiteControlConfig();
    if (!prev) return;
    setSiteControlConfig(prev);
    setHasRollback(false);
    setCurrency(prev.currency.defaultCurrency);
  }, []);

  const handleResetAllControlPlane = useCallback(() => {
    handleResetStudioState();
    const fresh = resetSiteControlConfig();
    setSiteControlConfig(fresh);
    setHasRollback(false);
    setCurrency(fresh.currency.defaultCurrency);
  }, [handleResetStudioState]);

  const [shortlistIds, setShortlistIds] = useState<string[]>(() =>
    Array.from(
      new Set([
        ...loadPersistedShortlist(validPropertyIds),
        ...initialSavedFromUrl,
      ])
    )
  );
  const [isShortlistOpen, setIsShortlistOpen] = useState(
    () => initialSavedFromUrl.length > 0
  );

  const [selectedProperty, setSelectedProperty] = useState<Property | null>(
    null
  );
  const [bookingProperty, setBookingProperty] = useState<Property | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isListPropertyOpen, setIsListPropertyOpen] = useState(false);
  const [isMobileMapOpen, setIsMobileMapOpen] = useState(false);
  const [shortlistToast, setShortlistToast] = useState<{
    action: 'saved' | 'removed';
    title: string;
    count: number;
  } | null>(null);
  const shortlistToastTimerRef = useRef<number | null>(null);

  const [searchAsMapMoves, setSearchAsMapMoves] = useState(false);
  const [mapBounds, setMapBounds] = useState<MapBounds | null>(null);

  useEffect(() => {
    return () => {
      if (shortlistToastTimerRef.current !== null) {
        window.clearTimeout(shortlistToastTimerRef.current);
      }
    };
  }, []);

  const handleMobileViewChange = useCallback((view: 'list' | 'map') => {
    setIsMobileMapOpen(view === 'map');
  }, []);

  const canonicalCurrentUrl = useMemo(
    () =>
      buildPublicPageUrl(
        location.pathname,
        location.search,
        siteControlConfig.desks.siteOrigin
      ),
    [location.pathname, location.search, siteControlConfig.desks.siteOrigin]
  );

  // Sync workspace state to URL search params on property search routes
  useEffect(() => {
    if (isPropertyDetailRoute || activePage !== 'properties') return;
    const nextParams = searchParamsFromState({
      filters,
      sort,
      currency,
      viewMode,
    });
    const nextStr = nextParams.toString();
    const currStr = searchParams.toString();
    if (nextStr !== currStr) {
      setSearchParams(nextParams, { replace: true });
    }
  }, [
    activePage,
    isPropertyDetailRoute,
    filters,
    sort,
    currency,
    viewMode,
    searchParams,
    setSearchParams,
  ]);

  // Persist currency & shortlist across sessions
  useEffect(() => {
    savePersistedCurrency(currency);
  }, [currency]);

  useEffect(() => {
    savePersistedShortlist(shortlistIds);
  }, [shortlistIds]);

  // Handle legacy hash routes (#/locations) AND deep-link property refs (#ref=KE-WH-104)
  useEffect(() => {
    if (location.hash.startsWith('#/')) {
      const targetPage = parseAppPage(location.hash);
      navigate(pageToPath(targetPage), { replace: true });
      return;
    }

    const refCode = parseHashPropertyRef(location.hash);
    if (refCode) {
      const matched = publicProperties.find(
        (p) => p.refCode.toUpperCase() === refCode
      );
      if (matched) {
        setSelectedProperty(matched);
      }
    }
  }, [location.hash, navigate, publicProperties]);

  const prevCorridorPathRef = useRef<string | null>(
    corridorPreset?.path ?? null
  );

  useEffect(() => {
    const nextPath = corridorPreset?.path ?? null;
    if (nextPath !== prevCorridorPathRef.current) {
      if (corridorPreset) {
        setFilters(corridorPreset.filters);
        setMapBounds(null);
      } else if (
        prevCorridorPathRef.current &&
        location.pathname === '/' &&
        !location.search
      ) {
        setFilters(DEFAULT_FILTERS);
        setMapBounds(null);
      }
      prevCorridorPathRef.current = nextPath;
    }
  }, [corridorPreset, location.pathname, location.search]);

  // Reset mobile drawers and scroll top on route transitions
  useEffect(() => {
    setIsMobileFilterOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  const filteredAndSorted = useMemo(
    () =>
      selectFilteredListings(
        rateAdjustedProperties,
        filters,
        sort,
        searchAsMapMoves ? mapBounds : null,
        siteControlConfig.visibilityRules
      ),
    [
      rateAdjustedProperties,
      filters,
      sort,
      searchAsMapMoves,
      mapBounds,
      siteControlConfig.visibilityRules,
    ]
  );

  const shortlistedProperties = useMemo(
    () => publicProperties.filter((p) => shortlistIds.includes(p.id)),
    [publicProperties, shortlistIds]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.purpose !== 'all') count++;
    if (filters.category !== 'all') count++;
    count += filters.locationNodes.length;
    if (filters.minPriceKes !== null || filters.maxPriceKes !== null) count++;
    if (filters.minBedrooms !== null) count++;
    if (filters.allEnsuite) count++;
    if (filters.dsq) count++;
    if (filters.backupGenerator) count++;
    if (filters.borehole) count++;
    if (filters.swimmingPool) count++;
    if (filters.gym) count++;
    if (filters.lift) count++;
    if (filters.gatedCommunity) count++;
    if (filters.readyTitleOnly) count++;
    if (filters.offPlanOnly) count++;
    return count;
  }, [filters]);

  const navigateToPage = useCallback(
    (
      page: AppPage,
      scrollTargetId?: string,
      explicitFilters?: SearchFilters
    ) => {
      const targetPath = pageToPath(page);
      setIsMobileFilterOpen(false);
      if (page === 'properties' && explicitFilters) {
        const nextParams = searchParamsFromState({
          filters: explicitFilters,
          sort,
          currency,
          viewMode,
        });
        const qs = nextParams.toString();
        navigate(qs ? `${targetPath}?${qs}` : targetPath);
      } else if (location.pathname !== targetPath) {
        navigate(targetPath);
      }
      if (scrollTargetId) {
        setTimeout(() => {
          const el = document.getElementById(scrollTargetId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [currency, location.pathname, navigate, sort, viewMode]
  );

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
    const nextFilters = { ...DEFAULT_FILTERS, category };
    setFilters(nextFilters);
    setMapBounds(null);
    navigateToPage('properties', 'search-workspace', nextFilters);
  };

  const handleSelectLocationNode = (nodeName: string) => {
    const nextFilters = { ...DEFAULT_FILTERS, locationNodes: [nodeName] };
    setFilters(nextFilters);
    setMapBounds(null);
    navigateToPage('properties', 'search-workspace', nextFilters);
  };

  const handleHeroQuickSearch = (params: {
    intent: HeroQuickIntent;
    locationNode: string;
    minBedrooms?: number | null;
    scrollToResults?: boolean;
  }) => {
    setFilters((prev) => applyHeroQuickSearch(prev, params));
    setMapBounds(null);
    if (params.scrollToResults) {
      scrollToWorkspace();
    }
  };

  const handleToggleShortlist = (id: string) => {
    const isAlreadySaved = shortlistIds.includes(id);
    const nextIds = isAlreadySaved
      ? shortlistIds.filter((item) => item !== id)
      : [...shortlistIds, id];
    setShortlistIds(nextIds);

    const matched = publicProperties.find((p) => p.id === id);
    if (shortlistToastTimerRef.current !== null) {
      window.clearTimeout(shortlistToastTimerRef.current);
    }
    setShortlistToast({
      action: isAlreadySaved ? 'removed' : 'saved',
      title: matched?.title ?? 'Property',
      count: nextIds.length,
    });
    shortlistToastTimerRef.current = window.setTimeout(() => {
      setShortlistToast(null);
      shortlistToastTimerRef.current = null;
    }, 3200);
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setMapBounds(null);
  };

  const propertiesPageElement = (
    <PropertiesPage
      properties={filteredAndSorted}
      allProperties={publicProperties}
      filters={filters}
      onUpdateFilters={setFilters}
      onResetFilters={handleResetFilters}
      sort={sort}
      onSortChange={setSort}
      currency={currency}
      onCurrencyChange={setCurrency}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      shortlistIds={shortlistIds}
      shortlistCount={shortlistedProperties.length}
      onToggleShortlist={handleToggleShortlist}
      onOpenShortlist={() => setIsShortlistOpen(true)}
      showDesktopSidebar={showDesktopSidebar}
      isMobileFilterOpen={isMobileFilterOpen}
      onToggleSidebar={handleToggleSidebar}
      onCloseMobileFilter={() => setIsMobileFilterOpen(false)}
      activeFilterCount={activeFilterCount}
      onSelectProperty={setSelectedProperty}
      onHeroQuickSearch={handleHeroQuickSearch}
      onExploreAll={scrollToWorkspace}
      searchAsMapMoves={searchAsMapMoves}
      onToggleSearchAsMapMoves={setSearchAsMapMoves}
      mapBounds={mapBounds}
      onBoundsChange={setMapBounds}
      corridorLanding={corridorPreset}
      currentPageUrl={canonicalCurrentUrl}
      onMobileViewChange={handleMobileViewChange}
      siteControlConfig={siteControlConfig}
      activeCorridors={siteControlConfig.corridors}
    />
  );

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAF9F6]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:bg-[#14452B] focus:text-white focus:text-sm focus:font-semibold focus:rounded-lg focus:shadow-lg focus:outline-2 focus:outline-[#C89B3C]"
      >
        Skip to main content
      </a>
      {!isPropertyDetailRoute && activePage !== 'admin' && (
        <SeoHead
          currency={currency}
          siteOrigin={siteControlConfig.desks.siteOrigin}
          phone={siteControlConfig.desks.localPhone}
          corridors={siteControlConfig.corridors}
        />
      )}
      <TopNavHeader
        activePage={activePage}
        onOpenBooking={() => {
          setBookingProperty(null);
          setIsBookingOpen(true);
        }}
        onOpenListProperty={() => setIsListPropertyOpen(true)}
        desks={siteControlConfig.desks}
      />

      <div className="flex-1 flex flex-col">
        <Suspense
          fallback={
            <div
              className="flex-1 min-h-[60vh] bg-[#FAF9F6]"
              aria-busy="true"
            />
          }
        >
          <Routes>
            <Route path="/" element={propertiesPageElement} />
            <Route path="/properties" element={propertiesPageElement} />
            {activeCorridors.map((preset) => (
              <Route
                key={preset.path}
                path={preset.path}
                element={propertiesPageElement}
              />
            ))}
            <Route
              path="/property/:slug"
              element={
                <PropertyDetailPage
                  properties={rateAdjustedProperties}
                  currency={currency}
                  shortlistIds={shortlistIds}
                  onToggleShortlist={handleToggleShortlist}
                  onBookViewing={(prop) => {
                    setBookingProperty(prop);
                    setIsBookingOpen(true);
                  }}
                  onSelectProperty={setSelectedProperty}
                  desks={siteControlConfig.desks}
                />
              }
            />
            <Route
              path="/locations"
              element={
                <LocationsPage
                  properties={publicProperties}
                  activeNodes={filters.locationNodes}
                  currency={currency}
                  onSelectLocationNode={handleSelectLocationNode}
                  onSelectVertical={handleSelectVertical}
                  onBackToProperties={() => navigateToPage('properties')}
                  corridors={siteControlConfig.corridors}
                />
              }
            />
            <Route
              path="/services"
              element={
                <ServicesPage
                  onOpenListProperty={() => setIsListPropertyOpen(true)}
                  onOpenBooking={() => {
                    setBookingProperty(null);
                    setIsBookingOpen(true);
                  }}
                  onBackToProperties={() => navigateToPage('properties')}
                />
              }
            />
            <Route
              path="/reviews"
              element={
                <ReviewsPage
                  onBackToProperties={() => navigateToPage('properties')}
                />
              }
            />
            <Route
              path="/guides"
              element={
                <GuidesPage
                  onSelectVertical={handleSelectVertical}
                  onBackToProperties={() => navigateToPage('properties')}
                />
              }
            />
            <Route
              path="/admin"
              element={
                <AdminStudioPage
                  isUnlocked={isAdminUnlocked}
                  onUnlockChange={setIsAdminUnlocked}
                  liveProperties={rateAdjustedProperties}
                  studioState={studioState}
                  siteControlConfig={siteControlConfig}
                  hasRollback={hasRollback}
                  currency={currency}
                  onSaveStudioState={handleSaveStudioState}
                  onSaveSiteControlConfig={handleSaveSiteControlConfig}
                  onRollbackSiteControlConfig={handleRollbackSiteControlConfig}
                  onResetAllControlPlane={handleResetAllControlPlane}
                  onBackToProperties={() => navigateToPage('properties')}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>

      <ContextualConversionBand
        pageContext={isPropertyDetailRoute ? 'property_detail' : activePage}
        activeProperty={activeDetailProperty}
        filters={filters}
        currentPageUrl={canonicalCurrentUrl}
        desks={siteControlConfig.desks}
      />

      <ConversionFooter
        onSelectVertical={handleSelectVertical}
        onSelectLocationNode={handleSelectLocationNode}
        onNavigatePage={(page) => navigateToPage(page)}
        onOpenListProperty={() => setIsListPropertyOpen(true)}
        currentPageUrl={canonicalCurrentUrl}
        desks={siteControlConfig.desks}
        enabledNodes={siteControlConfig.filters.enabledNodes}
      />

      <FloatingWhatsAppButton
        activeProperty={activeDetailProperty}
        currentPageUrl={canonicalCurrentUrl}
        hideOnMobile={
          isMobileMapOpen ||
          isMobileFilterOpen ||
          Boolean(selectedProperty) ||
          isBookingOpen ||
          isListPropertyOpen ||
          isShortlistOpen
        }
        hasBottomBar={activePage === 'properties' && !isPropertyDetailRoute}
        desks={siteControlConfig.desks}
      />

      {shortlistToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-3 right-3 sm:left-5 sm:right-auto sm:max-w-sm z-40 bg-[#141517] text-white border border-[#C89B3C]/60 rounded-xl px-3.5 py-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.28)] flex items-center justify-between gap-3 no-print"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Heart
              className={`w-4 h-4 shrink-0 ${
                shortlistToast.action === 'saved'
                  ? 'fill-[#7FD1B9] text-[#7FD1B9]'
                  : 'text-[#C89B3C]'
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white">
                {shortlistToast.action === 'saved'
                  ? 'Saved to your shortlist'
                  : 'Removed from shortlist'}
              </p>
              <p className="text-[11px] text-[#E7E3D8] truncate">
                {shortlistToast.title}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsShortlistOpen(true);
                setShortlistToast(null);
              }}
              className="px-2.5 py-1 text-[11px] font-semibold bg-[#1B5E3A] hover:bg-[#237449] text-white rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              Saved ({shortlistToast.count})
            </button>
            <button
              type="button"
              onClick={() => setShortlistToast(null)}
              aria-label="Dismiss save notification"
              className="p-1 text-white/75 hover:text-white rounded-md hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <Suspense fallback={null}>
        {isShortlistOpen && (
          <ShortlistDrawer
            isOpen={isShortlistOpen}
            onClose={() => setIsShortlistOpen(false)}
            properties={shortlistedProperties}
            currency={currency}
            onRemove={handleToggleShortlist}
            onClearAll={() => setShortlistIds([])}
            onSelectProperty={setSelectedProperty}
            desks={siteControlConfig.desks}
          />
        )}

        {selectedProperty && (
          <PropertyDetailModal
            property={selectedProperty}
            currency={currency}
            onClose={() => setSelectedProperty(null)}
            onBookViewing={(prop) => {
              setBookingProperty(prop);
              setIsBookingOpen(true);
            }}
            siteOrigin={siteControlConfig.desks.siteOrigin}
          />
        )}

        {isBookingOpen && (
          <ViewingBookingModal
            isOpen={isBookingOpen}
            onClose={() => setIsBookingOpen(false)}
            property={bookingProperty}
            currency={currency}
            desks={siteControlConfig.desks}
          />
        )}

        {isListPropertyOpen && (
          <ListPropertyModal
            isOpen={isListPropertyOpen}
            onClose={() => setIsListPropertyOpen(false)}
            desks={siteControlConfig.desks}
            enabledNodes={siteControlConfig.filters.enabledNodes}
          />
        )}
      </Suspense>
    </div>
  );
}
