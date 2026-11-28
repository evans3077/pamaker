import React, { useState } from 'react';
import {
  Bookmark,
  Columns2,
  LayoutGrid,
  Map as MapIcon,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  CurrencyCode,
  PropertyCategory,
  ViewMode,
} from '../types/property';
import { KENYAN_NODES, LANDMARK_ANCHORS } from '../data/properties';

interface SearchHeaderProps {
  query: string;
  onQueryChange: (q: string) => void;
  activeCategory: PropertyCategory;
  onSelectNavVertical: (cat: PropertyCategory) => void;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  viewMode: ViewMode;
  onViewModeChange: (v: ViewMode) => void;
  shortlistCount: number;
  onOpenShortlist: () => void;
  showSidebar: boolean;
  onToggleSidebar: () => void;
  activeFilterCount: number;
  onOpenBooking: () => void;
}

export const SearchHeader: React.FC<SearchHeaderProps> = ({
  query,
  onQueryChange,
  activeCategory,
  onSelectNavVertical,
  currency,
  onCurrencyChange,
  viewMode,
  onViewModeChange,
  shortlistCount,
  onOpenShortlist,
  showSidebar,
  onToggleSidebar,
  activeFilterCount,
  onOpenBooking,
}) => {
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filteredNodes = KENYAN_NODES.filter((node) =>
    node.toLowerCase().includes(query.trim().toLowerCase())
  );
  const filteredLandmarks = LANDMARK_ANCHORS.filter((lm) =>
    lm.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E4E2DD]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="max-w-[1600px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-8 border-b border-[#E4E2DD]">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectNavVertical('all');
          }}
          className="font-editorial text-2xl font-semibold tracking-tight text-[#141517] whitespace-nowrap shrink-0"
        >
          Savanna Estates
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#54575F]"
        >
          <button
            type="button"
            onClick={() => onSelectNavVertical('all')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#141517] ${
              activeCategory === 'all'
                ? 'text-[#141517] underline underline-offset-8 decoration-[#0F4C3A] decoration-2'
                : ''
            }`}
          >
            All Properties
          </button>
          <button
            type="button"
            onClick={() => onSelectNavVertical('house')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#141517] ${
              activeCategory === 'house'
                ? 'text-[#141517] underline underline-offset-8 decoration-[#0F4C3A] decoration-2'
                : ''
            }`}
          >
            Residential
          </button>
          <button
            type="button"
            onClick={() => onSelectNavVertical('office')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#141517] ${
              activeCategory === 'office'
                ? 'text-[#141517] underline underline-offset-8 decoration-[#0F4C3A] decoration-2'
                : ''
            }`}
          >
            Offices
          </button>
          <button
            type="button"
            onClick={() => onSelectNavVertical('warehouse')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#141517] ${
              activeCategory === 'warehouse'
                ? 'text-[#141517] underline underline-offset-8 decoration-[#0F4C3A] decoration-2'
                : ''
            }`}
          >
            Warehouses
          </button>
          <button
            type="button"
            onClick={() => onSelectNavVertical('land')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#141517] ${
              activeCategory === 'land'
                ? 'text-[#141517] underline underline-offset-8 decoration-[#0F4C3A] decoration-2'
                : ''
            }`}
          >
            Land &amp; Plots
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBooking}
            className="px-4 py-2 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C3A]"
          >
            Book Viewing
          </button>
        </div>
      </header>

      {/* Workspace Search & View Controls Bar */}
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-3 bg-white">
        <div className="flex items-center gap-2.5 flex-1 min-w-[240px] max-w-xl relative">
          {/* Sidebar Filter Toggle */}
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

          {/* Location & Landmark Search Input */}
          <div className="relative flex-1">
            <label htmlFor="kenya-location-search" className="sr-only">
              Search Kenyan neighborhoods, landmarks, or Ref code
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
              placeholder="Search Westlands, Karen, Mombasa Rd, JKIA, or Ref..."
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

            {/* Hybrid Kenya Node + Landmark Suggestions */}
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

        {/* Right Controls: KES/USD + Shortlist + View Switcher */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* KES / USD Currency Switcher */}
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

          {/* Shortlist Drawer Trigger */}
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

          {/* Desktop Split / Grid / Map View Switcher */}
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
