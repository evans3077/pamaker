import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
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
import { SITE_CONFIG } from '../config/siteConfig';
import {
  AppPage,
  CurrencyCode,
  DeskControlConfig,
  ViewMode,
} from '../types/property';
import { KENYAN_NODES, LANDMARK_ANCHORS } from '../data/properties';
import { APP_PAGES } from '../utils/navigation';
import { sanitizeWhatsappNumber } from '../utils/propertySearch';
import { PamakerLogo } from './PamakerLogo';
import { WhatsAppIcon } from './WhatsAppIcon';

interface TopNavHeaderProps {
  activePage: AppPage;
  onOpenBooking: () => void;
  onOpenListProperty: () => void;
  desks?: DeskControlConfig;
}

export const TopNavHeader: React.FC<TopNavHeaderProps> = ({
  activePage,
  onOpenBooking,
  onOpenListProperty,
  desks,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const localPhone = desks?.localPhone ?? SITE_CONFIG.localPhone;
  const localWhatsapp = desks?.localWhatsapp ?? SITE_CONFIG.localWhatsapp;
  const primaryWaHref = `https://wa.me/${sanitizeWhatsappNumber(
    localWhatsapp
  )}?text=${encodeURIComponent(
    'Hello Pamaker Homes & Properties Kenya, I would like to inquire about Nairobi property opportunities.'
  )}`;

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E4E2DD] no-print">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Custom Pamaker Emblem & Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Pamaker Homes & Properties Kenya — Home"
          className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3A] rounded-lg"
        >
          <PamakerLogo variant="light" size="md" />
        </Link>

        {/* Zone 2: Concise single-line multi-page React Router links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#54575F]"
        >
          {APP_PAGES.map((page) => {
            const isActive = activePage === page.id;
            return (
              <NavLink
                key={page.id}
                to={page.path}
                end={page.path === '/'}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 transition-colors py-1 underline-offset-8 decoration-[#C89B3C] decoration-2 ${
                  isActive
                    ? 'text-[#14452B] font-semibold underline'
                    : 'hover:text-[#14452B] hover:underline'
                }`}
              >
                {page.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Zone 3: WhatsApp Desk + Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={primaryWaHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp Pamaker Homes Viewing Desk"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 text-xs font-semibold text-[#1B5E3A] bg-white border border-[#C89B3C]/60 hover:border-[#1B5E3A] hover:bg-[#F2F0EB] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <WhatsAppIcon className="w-3.5 h-3.5 text-[#1B5E3A]" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={onOpenBooking}
            className="px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3A]"
          >
            Book Viewing
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#141517] border border-[#E4E2DD] rounded-lg bg-white"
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
              <NavLink
                key={page.id}
                to={page.path}
                end={page.path === '/'}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isActive ? 'page' : undefined}
                className={`block w-full text-left px-3 py-2.5 text-sm font-medium rounded-lg ${
                  isActive
                    ? 'bg-[#1B5E3A] text-white font-semibold'
                    : 'text-[#141517] hover:bg-[#F2F0EB]'
                }`}
              >
                {page.label}
              </NavLink>
            );
          })}
          <a
            href={primaryWaHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 w-full text-left px-3 py-2.5 text-sm font-semibold text-[#1B5E3A] hover:bg-[#F2F0EB] rounded-lg"
          >
            <WhatsAppIcon className="w-4 h-4 text-[#1B5E3A]" />
            <span>WhatsApp · {localPhone}</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenListProperty();
            }}
            className="w-full text-left px-3 py-2.5 text-sm font-semibold text-[#14452B] hover:bg-[#F2F0EB] rounded-lg"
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
    <div className="sticky top-14 sm:top-16 z-30 bg-white border-y border-[#E4E2DD]">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-4 lg:px-6 py-2 sm:py-3 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[180px] max-w-xl relative">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-expanded={showSidebar}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showSidebar
                ? 'bg-[#14452B] hover:bg-[#1B5E3A] text-white border-[#14452B]'
                : 'bg-white text-[#14452B] border-[#E4E2DD] hover:border-[#1B5E3A]/45 hover:bg-[#F3F8F5]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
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
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#54575F] absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="kenya-location-search"
              name="q"
              type="text"
              value={query}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 160)}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Kilimani, Runda, Peponi Rd, General Mathenge, or Ref..."
              className="w-full pl-8 sm:pl-9 pr-7 py-1.5 sm:py-2 text-xs sm:text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-[#141517] placeholder:text-[#54575F] focus:outline-none focus:border-[#1B5E3A]"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => onQueryChange('')}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-[#54575F] hover:text-[#141517] min-w-[44px] min-h-[44px] inline-flex items-center justify-center"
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
                            className="w-3.5 h-3.5 text-[#1B5E3A] shrink-0"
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
                            className="w-3.5 h-3.5 text-[#C89B3C] shrink-0"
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
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currency === 'KES'
                  ? 'bg-white text-[#14452B] shadow-xs ring-1 ring-[#C89B3C]/45'
                  : 'text-[#54575F] hover:text-[#14452B]'
              }`}
            >
              KES
            </button>
            <button
              type="button"
              onClick={() => onCurrencyChange('USD')}
              aria-pressed={currency === 'USD'}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currency === 'USD'
                  ? 'bg-white text-[#14452B] shadow-xs ring-1 ring-[#C89B3C]/45'
                  : 'text-[#54575F] hover:text-[#14452B]'
              }`}
            >
              USD
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenShortlist}
            aria-label={`Open saved shortlist (${shortlistCount} properties)`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#14452B] bg-white border border-[#E4E2DD] hover:border-[#C89B3C] hover:bg-[#F3F8F5] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#1B5E3A]" aria-hidden="true" />
            <span>Saved</span>
            <span className="tabular-nums font-semibold text-[#1B5E3A]">({shortlistCount})</span>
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
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'split'
                  ? 'bg-white text-[#14452B] shadow-xs ring-1 ring-[#C89B3C]/45'
                  : 'text-[#54575F] hover:text-[#14452B]'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Split</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-[#14452B] shadow-xs ring-1 ring-[#C89B3C]/45'
                  : 'text-[#54575F] hover:text-[#14452B]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('map')}
              aria-pressed={viewMode === 'map'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-white text-[#14452B] shadow-xs ring-1 ring-[#C89B3C]/45'
                  : 'text-[#54575F] hover:text-[#14452B]'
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
