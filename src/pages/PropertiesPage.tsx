import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MapPin, ShieldCheck } from 'lucide-react';
import {
  CorridorConfigItem,
  CurrencyCode,
  MapBounds,
  Property,
  SearchFilters,
  SiteControlConfig,
  SortOption,
  ViewMode,
} from '../types/property';
import {
  CORRIDOR_LANDING_PRESETS,
  CorridorLandingPreset,
} from '../utils/navigation';
import { selectActiveCorridors } from '../utils/selectors';
import { HeroBanner, HeroQuickIntent } from '../components/HeroBanner';
import { WorkspaceToolbar } from '../components/SearchHeader';
import { SplitSearchLayout } from '../components/SplitSearchLayout';
import { FaqSection } from '../components/FaqSection';

interface PropertiesPageProps {
  properties: Property[];
  allProperties?: Property[];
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
    scrollToResults?: boolean;
  }) => void;
  onExploreAll: () => void;
  searchAsMapMoves: boolean;
  onToggleSearchAsMapMoves: (enabled: boolean) => void;
  mapBounds: MapBounds | null;
  onBoundsChange: (bounds: MapBounds | null) => void;
  corridorLanding?: CorridorLandingPreset | null;
  currentPageUrl?: string;
  onMobileViewChange?: (view: 'list' | 'map') => void;
  siteControlConfig?: SiteControlConfig;
  activeCorridors?: CorridorConfigItem[];
}

export const PropertiesPage: React.FC<PropertiesPageProps> = ({
  properties,
  allProperties,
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
  corridorLanding = null,
  currentPageUrl,
  onMobileViewChange,
  siteControlConfig,
  activeCorridors,
}) => {
  const corridorHubLinks = activeCorridors
    ? selectActiveCorridors(activeCorridors)
    : CORRIDOR_LANDING_PRESETS;
  return (
    <>
      {corridorLanding ? (
        <section
          aria-label={corridorLanding.heading}
          className="bg-[#141517] text-white border-b border-[#E4E2DD] py-5 sm:py-10 lg:py-12"
        >
          <div className="max-w-[1600px] mx-auto px-4 lg:px-6 space-y-3 sm:space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7FD1B9] hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>All Kenyan Properties</span>
              </Link>
              <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-mono text-[#E7E3D8]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C89B3C]" aria-hidden="true" />
                <span>
                  Pamaker Homes
                  <span className="hidden sm:inline"> (@pamaker_ke)</span>
                  {' · Title Screened'}
                </span>
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-end">
              <div className="lg:col-span-8 space-y-1.5 sm:space-y-2.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7FD1B9]">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{corridorLanding.eyebrow}</span>
                </p>
                <h1 className="font-editorial text-2xl sm:text-4xl lg:text-5xl font-semibold text-white leading-tight text-balance">
                  {corridorLanding.heading}
                </h1>
                <p className="text-xs sm:text-base text-[#E7E3D8] leading-snug sm:leading-relaxed max-w-3xl line-clamp-2 sm:line-clamp-none">
                  {corridorLanding.summary}
                </p>
              </div>

              <div className="lg:col-span-4 bg-white/5 border border-white/15 rounded-xl p-3 sm:p-4 space-y-1">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#9BB0A3]">
                  Corridor Benchmark &amp; Live Match
                </p>
                <p className="text-xs sm:text-sm font-semibold text-white tabular-nums">
                  {properties.length} verified{' '}
                  {properties.length === 1 ? 'listing' : 'listings'} in{' '}
                  {corridorLanding.locationNode}
                </p>
                <p className="text-xs text-[#E7E3D8] font-mono tabular-nums">
                  {corridorLanding.benchmarkNote}
                </p>
              </div>
            </div>

            <nav
              aria-label="Curated Kenyan corridor landing pages"
              className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto sm:flex-wrap pt-2 border-t border-white/10"
            >
              <span className="text-[11px] text-[#9BB0A3] mr-1 whitespace-nowrap shrink-0">
                Corridor Hubs:
              </span>
              {corridorHubLinks.map((preset) => {
                const isCurrent = preset.path === corridorLanding.path;
                return (
                  <Link
                    key={preset.path}
                    to={preset.path}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      isCurrent
                        ? 'bg-[#1B5E3A] text-white border-[#7FD1B9]/50'
                        : 'bg-white/5 text-[#E7E3D8] border-white/15 hover:bg-white/15'
                    }`}
                  >
                    {preset.locationNode}
                  </Link>
                );
              })}
            </nav>
          </div>
        </section>
      ) : (
        <HeroBanner
          filters={filters}
          resultCount={properties.length}
          currency={currency}
          allProperties={allProperties}
          onQuickSearch={onHeroQuickSearch}
          onExploreAll={onExploreAll}
          onSelectFeaturedProperty={onSelectProperty}
          heroConfig={siteControlConfig?.hero}
          filterConfig={siteControlConfig?.filters}
          visibilityRules={siteControlConfig?.visibilityRules}
        />
      )}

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
          onCollapseDesktopSidebar={onToggleSidebar}
          isMobileFilterOpen={isMobileFilterOpen}
          onCloseMobileFilter={onCloseMobileFilter}
          onSelectProperty={onSelectProperty}
          searchAsMapMoves={searchAsMapMoves}
          onToggleSearchAsMapMoves={onToggleSearchAsMapMoves}
          mapBoundsActive={searchAsMapMoves && mapBounds !== null}
          onBoundsChange={onBoundsChange}
          currentPageUrl={currentPageUrl}
          onMobileViewChange={onMobileViewChange}
          filterConfig={siteControlConfig?.filters}
          kesPerUsd={siteControlConfig?.currency.kesPerUsd}
          localWhatsapp={siteControlConfig?.desks.localWhatsapp}
          localPhone={siteControlConfig?.desks.localPhone}
          siteOrigin={siteControlConfig?.desks.siteOrigin}
        />
      </div>

      <FaqSection pageContext="properties" />
    </>
  );
};
