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
  'lease',
]);

const VALID_CATEGORIES: ReadonlySet<PropertyCategory> = new Set([
  'all',
  'house',
  'apartment',
  'office',
  'warehouse',
  'land',
]);

const VALID_SORTS: ReadonlySet<SortOption> = new Set([
  'newest',
  'price_asc',
  'price_desc',
  'size_desc',
]);

const VALID_VIEWS: ReadonlySet<ViewMode> = new Set(['split', 'grid', 'map']);
const VALID_NODES: ReadonlySet<string> = new Set(KENYAN_NODES);

const STORAGE_CURRENCY_KEY = 'savanna_estates_currency_v1';
const STORAGE_SHORTLIST_KEY = 'savanna_estates_shortlist_v1';

function parsePositiveNumber(raw: string | null): number | null {
  if (!raw) return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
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
  if (filters.minSqft !== null) {
    params.set('sqft', String(filters.minSqft));
  }
  if (filters.minAcres !== null) {
    params.set('acres', String(filters.minAcres));
  }
  if (filters.hasDsq) params.set('dsq', '1');
  if (filters.threePhasePower) params.set('power', '1');
  if (filters.truckAccess40ft) params.set('truck', '1');
  if (filters.borehole) params.set('borehole', '1');
  if (filters.backupGenerator) params.set('gen', '1');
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
    query: (params.get('q') ?? '').trim(),
    purpose,
    category,
    locationNodes,
    minPriceKes: parsePositiveNumber(params.get('minPrice')),
    maxPriceKes: parsePositiveNumber(params.get('maxPrice')),
    minBedrooms: parsePositiveNumber(params.get('beds')),
    minSqft: parsePositiveNumber(params.get('sqft')),
    minAcres: parsePositiveNumber(params.get('acres')),
    hasDsq: params.get('dsq') === '1',
    threePhasePower: params.get('power') === '1',
    truckAccess40ft: params.get('truck') === '1',
    borehole: params.get('borehole') === '1',
    backupGenerator: params.get('gen') === '1',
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
  return Array.from(new Set(items));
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
    return Array.from(new Set(filtered));
  } catch {
    return [];
  }
}

export function savePersistedShortlist(ids: string[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      STORAGE_SHORTLIST_KEY,
      JSON.stringify(Array.from(new Set(ids)))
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
      'Prime Nairobi & Kenyan Locations — Pamaker Homes & Properties Kenya',
    description:
      'Compare Nairobi, Kiambu, and Kenyan Coast submarket rate benchmarks, zoning rules, and verified residential and investment inventory.',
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
      'Verified residential, corporate lease, and diaspora buyer feedback rated 4.9/5 across Nairobi and Kenya.',
  },
  guides: {
    title:
      '2026 Kenya Real Estate Guides & Rate Benchmarks — Pamaker Homes & Properties Kenya',
    description:
      'Kenyan Stamp Duty (4% vs 2%), 16% commercial VAT, service charge benchmarks, and land title verification guides.',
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
