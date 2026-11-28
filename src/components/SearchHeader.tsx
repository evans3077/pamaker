import React, { useState } from 'react';
import {
  Bookmark,
  Columns2,
  LayoutGrid,
  Map as MapIcon,
  MapPin,
  Menu,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AppPage, CurrencyCode, ViewMode } from '../types/property';
import { KENYAN_NODES, LANDMARK_ANCHORS } from '../data/properties';
import { APP_PAGES } from '../utils/navigation';

interface TopNavHeaderProps {
  activePage: AppPage;
  onNavigatePage: (page: AppPage) => void;
  onOpenBooking: () => void;
  onOpenListProperty: () => void;
}

export const TopNavHeader: React.FC<TopNavHeaderProps> = ({
  activePage,
  onNavigatePage,
  onOpenBooking,
  onOpenListProperty,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (page: AppPage) => {
    setMobileMenuOpen(false);
    onNavigatePage(page);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E4E2DD]">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('properties');
          }}
          className="font-editorial text-2xl font-semibold tracking-tight text-[#141517] whitespace-nowrap shrink-0"
        >
          Savanna Estates
        </a>

        {/* Zone 2: Concise single-line multi-page navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#54575F]"
        >
          {APP_PAGES.map((page) => {
            const isActive = activePage === page.id;
            return (
              <a
                key={page.id}
                href={page.hash}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(page.id);
                }}
                className={`whitespace-nowrap shrink-0 transition-colors py-1 underline-offset-8 decoration-[#0F4C3A] decoration-2 ${
                  isActive
                    ? 'text-[#141517] font-semibold underline'
                    : 'hover:text-[#141517] hover:underline'
                }`}
              >
                {page.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenBooking}
            className="px-4 py-2 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C3A]"
          >
            Book Viewing
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2 text-[#141517] border border-[#E4E2DD] rounded-lg bg-white"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E4E2DD] bg-white px-4 py-3 space-y-1">
          {APP_PAGES.map((page) => {
            const isActive = activePage === page.id;
            return (
              <a
                key={page.id}
                href={page.hash}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(page.id);
                }}
                className={`block w-full text-left px-3 py-2.5 text-sm font-medium rounded-lg ${
                  isActive
                    ? 'bg-[#0F4C3A] text-white font-semibold'
                    : 'text-[#141517] hover:bg-[#F2F0EB]'
                }`}
              >
                {page.label}
              </a>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenListProperty();
            }}
            className="w-full text-left px-3 py-2.5 text-sm font-semibold text-[#0F4C3A] hover:bg-[#F2F0EB] rounded-lg"
          >
            List Your Property
          </button>
        </div>
      )}
    </header>
  );
};

interface WorkspaceToolbarProps {
  query: string;
  onQueryChange: (q: string) => void;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  viewMode: ViewMode;
  onViewModeChange: (v: ViewMode) => void;
  shortlistCount: number;
  onOpenShortlist: () => void;
  showSidebar: boolean;
  onToggleSidebar: () => void;
  activeFilterCount: number;
}

export const WorkspaceToolbar: React.FC<WorkspaceToolbarProps> = ({
  query,
  onQueryChange,
  currency,
  onCurrencyChange,
  viewMode,
  onViewModeChange,
  shortlistCount,
  onOpenShortlist,
  showSidebar,
  onToggleSidebar,
  activeFilterCount,
}) => {
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filteredNodes = KENYAN_NODES.filter((node) =>
    node.toLowerCase().includes(query.trim().toLowerCase())
  );
  const filteredLandmarks = LANDMARK_ANCHORS.filter((lm) =>
    lm.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="sticky top-16 z-30 bg-white border-y border-[#E4E2DD]">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-1 min-w-[240px] max-w-xl relative">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-expanded={showSidebar}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              showSidebar
                ? 'bg-[#141517] text-white border-[#141517]'
                : 'bg-white text-[#141517] border-[#E4E2DD] hover:bg-[#F2F0EB]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="tabular-nums text-xs opacity-90">
                ({activeFilterCount})
              </span>
            )}
          </button>

          <div className="relative flex-1">
            <label htmlFor="kenya-location-search" className="sr-only">
              Filter by Kenyan neighborhood, landmark, or Ref code
            </label>
            <Search
              className="w-4 h-4 text-[#54575F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="kenya-location-search"
              type="text"
              value={query}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 160)}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Refine by Westlands, Karen, Mombasa Rd, JKIA, or Ref..."
              className="w-full pl-9 pr-8 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-[#141517] placeholder:text-[#54575F] focus:outline-none focus:border-[#0F4C3A]"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => onQueryChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#54575F] hover:text-[#141517] p-0.5"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}

            {showSuggestions &&
              (filteredNodes.length > 0 || filteredLandmarks.length > 0) && (
                <div
                  role="listbox"
                  aria-label="Kenyan locations and landmarks"
                  className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#E4E2DD] rounded-lg shadow-lg py-2 z-40 max-h-72 overflow-y-auto"
                >
                  {filteredNodes.length > 0 && (
                    <div className="px-3 py-1">
                      <p className="text-[11px] font-medium text-[#54575F] tracking-wide mb-1">
                        Prime Kenyan Nodes
                      </p>
                      {filteredNodes.map((node) => (
                        <button
                          key={node}
                          type="button"
                          onMouseDown={() => {
                            onQueryChange(node);
                            setShowSuggestions(false);
                          }}
                          className="w-full text-left px-2 py-1.5 text-sm text-[#141517] hover:bg-[#F2F0EB] rounded flex items-center gap-2"
                        >
                          <MapPin
                            className="w-3.5 h-3.5 text-[#0F4C3A] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{node}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {filteredLandmarks.length > 0 && (
                    <div className="px-3 py-1 border-t border-[#E4E2DD] mt-1 pt-2">
                      <p className="text-[11px] font-medium text-[#54575F] tracking-wide mb-1">
                        Landmarks &amp; Transit Anchors
                      </p>
                      {filteredLandmarks.map((lm) => (
                        <button
                          key={lm.id}
                          type="button"
                          onMouseDown={() => {
                            onQueryChange(lm.name.split(',')[0]);
                            setShowSuggestions(false);
                          }}
                          className="w-full text-left px-2 py-1.5 text-sm text-[#141517] hover:bg-[#F2F0EB] rounded flex items-center gap-2"
                        >
                          <MapPin
                            className="w-3.5 h-3.5 text-[#9A6B3E] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{lm.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Currency selector"
            className="inline-flex items-center p-0.5 bg-[#F2F0EB] rounded-lg border border-[#E4E2DD]"
          >
            <button
              type="button"
              onClick={() => onCurrencyChange('KES')}
              aria-pressed={currency === 'KES'}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                currency === 'KES'
                  ? 'bg-white text-[#141517] shadow-xs'
                  : 'text-[#54575F] hover:text-[#141517]'
              }`}
            >
              KES
            </button>
            <button
              type="button"
              onClick={() => onCurrencyChange('USD')}
              aria-pressed={currency === 'USD'}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                currency === 'USD'
                  ? 'bg-white text-[#141517] shadow-xs'
                  : 'text-[#54575F] hover:text-[#141517]'
              }`}
            >
              USD
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenShortlist}
            aria-label={`Open saved shortlist (${shortlistCount} properties)`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#141517] bg-white border border-[#E4E2DD] hover:bg-[#F2F0EB] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#0F4C3A]" aria-hidden="true" />
            <span>Saved</span>
            <span className="tabular-nums font-semibold">({shortlistCount})</span>
          </button>

          <div
            role="group"
            aria-label="Workspace layout mode"
            className="hidden lg:inline-flex items-center p-0.5 bg-[#F2F0EB] rounded-lg border border-[#E4E2DD]"
          >
            <button
              type="button"
              onClick={() => onViewModeChange('split')}
              aria-pressed={viewMode === 'split'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'split'
                  ? 'bg-white text-[#141517] shadow-xs'
                  : 'text-[#54575F] hover:text-[#141517]'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Split</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'grid'
                  ? 'bg-white text-[#141517] shadow-xs'
                  : 'text-[#54575F] hover:text-[#141517]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('map')}
              aria-pressed={viewMode === 'map'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'map'
                  ? 'bg-white text-[#141517] shadow-xs'
                  : 'text-[#54575F] hover:text-[#141517]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Map</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
