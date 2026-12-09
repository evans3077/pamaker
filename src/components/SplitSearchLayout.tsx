import React, { Suspense, useEffect, useState } from 'react';
import { List, Map as MapIcon, X } from 'lucide-react';
import { getCanonicalCurrentUrl } from '../config/siteConfig';
import {
  CurrencyCode,
  FilterControlConfig,
  MapBounds,
  Property,
  SearchFilters,
  SortOption,
  ViewMode,
} from '../types/property';
import { FilterSidebar } from './FilterSidebar';
import { PropertyGrid } from './PropertyGrid';
import { AGENCY_PROFILE } from '../data/agencyContent';
import {
  formatPropertyPrice,
  sanitizeWhatsappNumber,
} from '../utils/propertySearch';
import { OptimizedImage } from './OptimizedImage';
import { WhatsAppIcon } from './WhatsAppIcon';

const LazyInteractiveMapPane = React.lazy(() =>
  import('./InteractiveMapPane').then((m) => ({
    default: m.InteractiveMapPane,
  }))
);

const MapPaneSkeleton: React.FC = () => (
  <div
    role="status"
    aria-label="Preparing Nairobi corridor map"
    className="w-full h-full min-h-[440px] bg-[#ECE9DF] relative overflow-hidden flex flex-col justify-between p-4 sm:p-5 border-l border-[#E4E2DD]"
  >
    <div
      aria-hidden="true"
      className="flex items-center justify-between gap-2 animate-pulse"
    >
      <div className="h-8 w-44 rounded-lg bg-white/75 border border-[#D8D4C9]" />
      <div className="flex items-center gap-1.5">
        <div className="h-8 w-8 rounded-lg bg-white/75 border border-[#D8D4C9]" />
        <div className="h-8 w-8 rounded-lg bg-white/75 border border-[#D8D4C9]" />
      </div>
    </div>

    <div
      aria-hidden="true"
      className="flex-1 my-4 relative flex items-center justify-center"
    >
      <div className="grid grid-cols-3 gap-6 opacity-70 animate-pulse">
        <div className="h-7 w-20 rounded-full bg-[#1B5E3A]/20 border border-[#1B5E3A]/30" />
        <div className="h-7 w-24 rounded-full bg-white/80 border border-[#D8D4C9] translate-y-4" />
        <div className="h-7 w-20 rounded-full bg-[#1B5E3A]/20 border border-[#1B5E3A]/30 -translate-y-2" />
        <div className="h-7 w-24 rounded-full bg-white/80 border border-[#D8D4C9]" />
        <div className="h-7 w-20 rounded-full bg-[#C89B3C]/30 border border-[#C89B3C]/40 translate-y-2" />
        <div className="h-7 w-20 rounded-full bg-white/80 border border-[#D8D4C9]" />
      </div>
      <div className="absolute inset-x-0 flex justify-center">
        <span className="px-3 py-1.5 rounded-full bg-white/95 border border-[#E4E2DD] shadow-xs text-[11px] font-medium text-[#14452B]">
          Preparing map pins…
        </span>
      </div>
    </div>

    <div
      aria-hidden="true"
      className="h-12 w-full rounded-xl bg-white/65 border border-[#D8D4C9] animate-pulse"
    />
  </div>
);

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
  onCollapseDesktopSidebar?: () => void;
  isMobileFilterOpen: boolean;
  onCloseMobileFilter: () => void;
  onSelectProperty: (property: Property) => void;
  searchAsMapMoves: boolean;
  onToggleSearchAsMapMoves: (enabled: boolean) => void;
  mapBoundsActive: boolean;
  onBoundsChange: (bounds: MapBounds | null) => void;
  currentPageUrl?: string;
  onMobileViewChange?: (view: 'list' | 'map') => void;
  filterConfig?: FilterControlConfig;
  kesPerUsd?: number;
  localWhatsapp?: string;
  localPhone?: string;
  siteOrigin?: string;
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
  onCollapseDesktopSidebar,
  isMobileFilterOpen,
  onCloseMobileFilter,
  onSelectProperty,
  searchAsMapMoves,
  onToggleSearchAsMapMoves,
  mapBoundsActive,
  onBoundsChange,
  currentPageUrl,
  onMobileViewChange,
  filterConfig,
  kesPerUsd,
  localWhatsapp = AGENCY_PROFILE.localWhatsapp,
  localPhone = AGENCY_PROFILE.localPhone,
  siteOrigin,
}) => {
  const [highlightedPropertyId, setHighlightedPropertyId] = useState<
    string | null
  >(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    setIsDesktopViewport(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsDesktopViewport(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    onMobileViewChange?.(!isDesktopViewport ? mobileView : 'list');
    return () => {
      onMobileViewChange?.('list');
    };
  }, [isDesktopViewport, mobileView, onMobileViewChange]);

  const showGridDesktop = viewMode !== 'map';
  const showMapDesktop = viewMode !== 'grid';
  const shouldMountMap =
    (isDesktopViewport && showMapDesktop) ||
    (!isDesktopViewport && mobileView === 'map');

  const handleReturnToList = () => {
    if (!isDesktopViewport) {
      setMobileView('list');
    }
    requestAnimationFrame(() => {
      document.getElementById('property-results-heading')?.focus();
    });
  };

  const currentUrl = currentPageUrl ?? getCanonicalCurrentUrl();
  const mobileWhatsappHref = `https://wa.me/${sanitizeWhatsappNumber(
    localWhatsapp
  )}?text=${encodeURIComponent(
    `Hello Pamaker Homes & Properties Kenya, I would like assistance finding a property in Nairobi. Page: ${currentUrl}`
  )}`;

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="max-w-[1600px] mx-auto w-full flex flex-col lg:flex-row lg:items-start relative border-b border-[#E4E2DD] focus:outline-none"
    >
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
        onCollapseDesktop={onCollapseDesktopSidebar}
        filterConfig={filterConfig}
        kesPerUsd={kesPerUsd}
      />

      {/* Tablet View Switcher Bar (768px - 1023px) */}
      <div className="hidden md:flex lg:hidden items-center justify-between gap-3 px-4 py-2.5 bg-[#FAF9F6] border-b border-[#E4E2DD] shrink-0">
        <p className="text-xs font-medium text-[#54575F] tabular-nums">
          <span className="font-semibold text-[#141517]">{properties.length}</span>{' '}
          verified Kenyan properties
        </p>
        <div
          role="group"
          aria-label="Tablet list and map switcher"
          className="inline-flex items-center p-0.5 bg-white border border-[#E4E2DD] rounded-lg"
        >
          <button
            type="button"
            onClick={() => setMobileView('list')}
            aria-pressed={mobileView === 'list'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              mobileView === 'list'
                ? 'bg-[#14452B] text-white'
                : 'text-[#54575F] hover:text-[#14452B]'
            }`}
          >
            <List className="w-3.5 h-3.5" aria-hidden="true" />
            <span>List View</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView('map')}
            aria-pressed={mobileView === 'map'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              mobileView === 'map'
                ? 'bg-[#14452B] text-white'
                : 'text-[#54575F] hover:text-[#14452B]'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Map View</span>
          </button>
        </div>
      </div>

      {/* Zone B: Grid-Based Property Listing Cards */}
      <div
        className={`${
          mobileView === 'list' ? 'flex' : 'hidden'
        } ${
          showGridDesktop ? 'lg:flex' : 'lg:hidden'
        } flex-1 min-w-0 flex-col`}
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
          showDesktopSidebar={showDesktopSidebar}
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
          siteOrigin={siteOrigin}
          localPhone={localPhone}
          localWhatsapp={localWhatsapp}
          enabledNodes={filterConfig?.enabledNodes}
        />
      </div>

      {/* Zone C: Lazy-Loaded Interactive Map Container (Full-Screen Overlay on < lg, Split/Map Pane on Desktop) */}
      <aside
        aria-label="Interactive property map"
        className={`${
          mobileView === 'map'
            ? 'fixed inset-0 z-50 flex flex-col bg-[#FAF9F6] lg:static lg:inset-auto lg:z-auto'
            : 'hidden'
        } ${
          showMapDesktop ? 'lg:flex lg:flex-col' : 'lg:hidden'
        } ${
          viewMode === 'map'
            ? 'lg:flex-1 lg:h-[calc(100vh-8rem)] lg:min-h-[560px]'
            : 'lg:w-[36%] xl:w-[38%] lg:sticky lg:top-32 lg:h-[calc(100vh-8rem)] lg:min-h-[540px]'
        } shrink-0 border-l border-[#E4E2DD] relative`}
      >
        {/* Mobile & Tablet Full-Screen Map Header */}
        {mobileView === 'map' && (
          <div className="lg:hidden shrink-0 bg-white border-b border-[#E4E2DD] px-4 py-2.5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#141517]">
                Nairobi Property Corridor Map
              </p>
              <p className="text-[11px] text-[#54575F] tabular-nums">
                {properties.length}{' '}
                {properties.length === 1 ? 'verified listing' : 'verified listings'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleReturnToList}
              aria-label={`Back to List View (${properties.length})`}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 text-xs font-semibold text-white bg-[#14452B] hover:bg-[#1B5E3A] rounded-lg transition-colors"
            >
              <List className="w-4 h-4" aria-hidden="true" />
              <span>Back to List View ({properties.length})</span>
              <X className="w-3.5 h-3.5 ml-0.5 opacity-80" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="flex-1 min-h-0 h-full">
          {shouldMountMap ? (
            <Suspense fallback={<MapPaneSkeleton />}>
              <LazyInteractiveMapPane
                properties={properties}
                currency={currency}
                highlightedPropertyId={highlightedPropertyId}
                onHoverProperty={setHighlightedPropertyId}
                onSelectProperty={onSelectProperty}
                searchAsMapMoves={searchAsMapMoves}
                onToggleSearchAsMapMoves={onToggleSearchAsMapMoves}
                onBoundsChange={onBoundsChange}
                onReturnToList={handleReturnToList}
              />
            </Suspense>
          ) : (
            <MapPaneSkeleton />
          )}
        </div>

        {/* Mobile Map Horizontal Swipeable Card Deck */}
        {mobileView === 'map' && properties.length > 0 && (
          <div className="lg:hidden bg-[#FAF9F6] border-t border-[#E4E2DD] px-3 py-2.5 flex gap-2.5 overflow-x-auto snap-x shrink-0">
            {properties.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectProperty(p)}
                className="snap-start shrink-0 w-64 bg-white border border-[#E4E2DD] rounded-lg p-2 flex items-center gap-2.5 text-left"
              >
                <OptimizedImage
                  src={p.imageUrl}
                  sizes="64px"
                  alt={p.title}
                  width={128}
                  height={112}
                  loading="lazy"
                  decoding="async"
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
                  <p className="text-xs font-bold text-[#1B5E3A] tabular-nums">
                    {formatPropertyPrice(p, currency)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </aside>

      {/* Mobile Sticky Bottom Switcher (phones only, hidden when full-screen map overlay is open) */}
      {mobileView === 'list' && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-sm border-t border-[#E4E2DD] px-4 py-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileView('map')}
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] text-xs font-semibold text-white bg-[#14452B] hover:bg-[#1B5E3A] rounded-lg transition-colors"
          >
            <MapIcon className="w-4 h-4" aria-hidden="true" />
            <span>Map View</span>
          </button>

          <a
            href={mobileWhatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 text-xs font-semibold text-white bg-[#1B5E3A] rounded-lg"
          >
            <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
            <span>WhatsApp</span>
          </a>
        </div>
      )}
    </main>
  );
};
