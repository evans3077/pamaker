import { SITE_CONFIG } from '../config/siteConfig';
import { KENYAN_NODES } from '../data/properties';
import {
  AppPage,
  CurrencyCode,
  ListingPurpose,
  PropertyCategory,
  SearchFilters,
  SortOption,
  ViewMode,
} from '../types/property';
import { matchCorridorLandingRoute, parseAppPage } from './navigation';
import { DEFAULT_FILTERS } from './propertySearch';

export interface UrlWorkspaceState {
  filters: SearchFilters;
  sort: SortOption;
  currency: CurrencyCode;
  viewMode: ViewMode;
}

const VALID_PURPOSES: ReadonlySet<ListingPurpose> = new Set([
  'all',
  'sale',
  'rent',
  'short-stay',
]);

const VALID_CATEGORIES: ReadonlySet<PropertyCategory> = new Set([
  'all',
  'apartments',
  'penthouses',
  'villas',
  'short-stay',
  'land',
  'offices',
  'warehouses',
]);

const VALID_SORTS: ReadonlySet<SortOption> = new Set([
  'newest',
  'price_asc',
  'price_desc',
  'size_desc',
]);

const VALID_VIEWS: ReadonlySet<ViewMode> = new Set(['split', 'grid', 'map']);
const VALID_NODES: ReadonlySet<string> = new Set(KENYAN_NODES);

const STORAGE_CURRENCY_KEY = 'pamaker_homes_currency_v1';
const STORAGE_SHORTLIST_KEY = 'pamaker_homes_shortlist_v1';

const MAX_QUERY_LENGTH = 120;
const MAX_PRICE_KES = 10_000_000_000;
const MAX_BEDROOMS = 30;
const MAX_SHORTLIST_IDS = 50;

function parsePositiveNumber(
  raw: string | null,
  max = MAX_PRICE_KES
): number | null {
  if (!raw) return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > max) return null;
  return parsed;
}

export function searchParamsFromState(state: UrlWorkspaceState): URLSearchParams {
  const params = new URLSearchParams();
  const { filters, sort, currency, viewMode } = state;

  const trimmedQuery = filters.query.trim();
  if (trimmedQuery) params.set('q', trimmedQuery);
  if (filters.purpose !== 'all') params.set('purpose', filters.purpose);
  if (filters.category !== 'all') params.set('category', filters.category);
  if (filters.locationNodes.length > 0) {
    params.set('nodes', filters.locationNodes.join(','));
  }
  if (filters.minPriceKes !== null) {
    params.set('minPrice', String(filters.minPriceKes));
  }
  if (filters.maxPriceKes !== null) {
    params.set('maxPrice', String(filters.maxPriceKes));
  }
  if (filters.minBedrooms !== null) {
    params.set('beds', String(filters.minBedrooms));
  }
  if (filters.allEnsuite) params.set('ensuite', '1');
  if (filters.dsq) params.set('dsq', '1');
  if (filters.backupGenerator) params.set('gen', '1');
  if (filters.borehole) params.set('borehole', '1');
  if (filters.swimmingPool) params.set('pool', '1');
  if (filters.gym) params.set('gym', '1');
  if (filters.lift) params.set('lift', '1');
  if (filters.gatedCommunity) params.set('gated', '1');
  if (filters.readyTitleOnly) params.set('title', '1');
  if (filters.offPlanOnly) params.set('offplan', '1');

  if (sort !== 'newest') params.set('sort', sort);
  if (currency !== 'KES') params.set('currency', currency);
  if (viewMode !== 'split') params.set('view', viewMode);

  return params;
}

export function stateFromSearchParams(
  search: string | URLSearchParams,
  fallbackCurrency: CurrencyCode = SITE_CONFIG.defaultCurrency
): UrlWorkspaceState {
  const params =
    typeof search === 'string' ? new URLSearchParams(search) : search;

  const rawPurpose = params.get('purpose') as ListingPurpose | null;
  const purpose: ListingPurpose =
    rawPurpose && VALID_PURPOSES.has(rawPurpose) ? rawPurpose : 'all';

  const rawCategory = params.get('category') as PropertyCategory | null;
  const category: PropertyCategory =
    rawCategory && VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'all';

  const rawNodes = params.get('nodes');
  const locationNodes = rawNodes
    ? rawNodes
        .split(',')
        .map((s) => s.trim())
        .filter((s) => VALID_NODES.has(s))
    : [];

  const rawSort = params.get('sort') as SortOption | null;
  const sort: SortOption =
    rawSort && VALID_SORTS.has(rawSort) ? rawSort : 'newest';

  const rawCurrency = params.get('currency')?.toUpperCase();
  const currency: CurrencyCode =
    rawCurrency === 'USD' || rawCurrency === 'KES'
      ? (rawCurrency as CurrencyCode)
      : fallbackCurrency;

  const rawView = params.get('view') as ViewMode | null;
  const viewMode: ViewMode =
    rawView && VALID_VIEWS.has(rawView) ? rawView : 'split';

  const filters: SearchFilters = {
    ...DEFAULT_FILTERS,
    query: (params.get('q') ?? '').trim().slice(0, MAX_QUERY_LENGTH),
    purpose,
    category,
    locationNodes,
    minPriceKes: parsePositiveNumber(params.get('minPrice'), MAX_PRICE_KES),
    maxPriceKes: parsePositiveNumber(params.get('maxPrice'), MAX_PRICE_KES),
    minBedrooms: parsePositiveNumber(params.get('beds'), MAX_BEDROOMS),
    allEnsuite: params.get('ensuite') === '1',
    dsq: params.get('dsq') === '1',
    backupGenerator: params.get('gen') === '1',
    borehole: params.get('borehole') === '1',
    swimmingPool: params.get('pool') === '1',
    gym: params.get('gym') === '1',
    lift: params.get('lift') === '1',
    gatedCommunity: params.get('gated') === '1',
    readyTitleOnly: params.get('title') === '1',
    offPlanOnly: params.get('offplan') === '1',
  };

  return { filters, sort, currency, viewMode };
}

export function parseHashPropertyRef(hash: string): string | null {
  const cleaned = hash.trim().replace(/^#/, '');
  if (!cleaned) return null;
  const match = cleaned.match(/^ref=([a-z0-9-]+)$/i);
  return match ? match[1].toUpperCase() : null;
}

export function parseSavedShortlistFromParams(
  search: string | URLSearchParams,
  validIds?: ReadonlySet<string>
): string[] {
  const params =
    typeof search === 'string' ? new URLSearchParams(search) : search;
  const raw = params.get('saved');
  if (!raw) return [];
  const items = raw
    .split(',')
    .map((s) => s.trim())
    .filter((id) => Boolean(id) && (!validIds || validIds.has(id)));
  return Array.from(new Set(items)).slice(0, MAX_SHORTLIST_IDS);
}

export function loadPersistedCurrency(): CurrencyCode | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const val = window.localStorage.getItem(STORAGE_CURRENCY_KEY);
    return val === 'USD' || val === 'KES' ? val : null;
  } catch {
    return null;
  }
}

export function savePersistedCurrency(currency: CurrencyCode): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_CURRENCY_KEY, currency);
  } catch {
    // Ignore storage quota/security errors in restricted environments
  }
}

export function loadPersistedShortlist(validIds?: ReadonlySet<string>): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(STORAGE_SHORTLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const filtered = parsed.filter(
      (id): id is string =>
        typeof id === 'string' && (!validIds || validIds.has(id))
    );
    return Array.from(new Set(filtered)).slice(0, MAX_SHORTLIST_IDS);
  } catch {
    return [];
  }
}

export function savePersistedShortlist(ids: string[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      STORAGE_SHORTLIST_KEY,
      JSON.stringify(Array.from(new Set(ids)).slice(0, MAX_SHORTLIST_IDS))
    );
  } catch {
    // Ignore storage errors
  }
}

export const ROUTE_META: Record<
  AppPage,
  { title: string; description: string }
> = {
  properties: {
    title:
      'Pamaker Homes & Properties Kenya | Luxury Homes, Apartments & Villas in Nairobi',
    description:
      "Pamaker Homes & Properties Kenya (@pamaker_ke) — Guiding clients with strategic insights in property investment opportunities across Nairobi's premier residential neighborhoods.",
  },
  locations: {
    title:
      'Prime Nairobi Neighborhoods & Locations — Pamaker Homes & Properties Kenya',
    description:
      'Compare Nairobi residential neighborhood benchmarks across Kilimani, Kileleshwa, Lavington, Westlands, General Mathenge, Runda, Ridgeways, Loresho, Riverside, Lower Kabete, Karen, and Kiambu Road & Kitengela.',
  },
  services: {
    title:
      'Property Advisory & Diaspora Services — Pamaker Homes & Properties Kenya',
    description:
      'Strategic Nairobi residential sales, rentals, Ardhisasa due diligence, and diaspora property investment advisory in Kenya.',
  },
  reviews: {
    title:
      'Client Reviews & Verified Kenyan Transactions — Pamaker Homes & Properties Kenya',
    description:
      'Verified residential, luxury investment, and diaspora buyer feedback rated 4.9/5 across Nairobi and Kenya.',
  },
  guides: {
    title:
      '2026 Nairobi Real Estate Guides & Yield Benchmarks — Pamaker Homes & Properties Kenya',
    description:
      'Nairobi apartment & Airbnb yield tables, Karen & Runda villa pricing guides, Stamp Duty (4% vs 2%), and Ardhisasa verification.',
  },
  admin: {
    title:
      'Agent Listing Studio (/admin) — Pamaker Homes & Properties Kenya',
    description:
      'Internal Pamaker Homes listing studio for parsing Instagram captions, curating property galleries, and exporting live inventory.',
  },
};

export function getRouteMeta(pathname: string): {
  title: string;
  description: string;
} {
  const corridor = matchCorridorLandingRoute(pathname);
  if (corridor) {
    return {
      title: corridor.seoTitle,
      description: corridor.seoDescription,
    };
  }
  const page = parseAppPage(pathname);
  return ROUTE_META[page];
}

export function syncDocumentMeta(
  pathname: string,
  override?: { title: string; description: string }
): void {
  if (typeof document === 'undefined') return;
  const meta = override ?? getRouteMeta(pathname);
  document.title = meta.title;
  const descEl = document.querySelector('meta[name="description"]');
  if (descEl) {
    descEl.setAttribute('content', meta.description);
  }
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) {
    ogTitle.setAttribute('content', meta.title);
  }
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) {
    ogDesc.setAttribute('content', meta.description);
  }
}
