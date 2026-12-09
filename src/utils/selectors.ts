import { SITE_CONFIG } from '../config/siteConfig';
import {
  AdminStatusSummary,
  CorridorConfig,
  CurrencyCode,
  MapBounds,
  PropertyListing,
  SearchFilters,
  SortOption,
  VisibilityRulesConfig,
} from '../types/property';
import {
  filterProperties,
  formatPropertyPrice,
  sortProperties,
} from './propertySearch';
import { resolveListingStatus } from './propertyStorage';

export const DEFAULT_EXCLUDED_STATUSES: VisibilityRulesConfig['excludedStatuses'] = [
  'sold',
  'rented',
  'booked',
  'draft',
];

/**
 * Determines whether a property listing is eligible for public display across
 * grids, maps, hero carousels, shortlists, and corridor pages.
 */
export function isPubliclyAvailable(
  listing: Pick<PropertyListing, 'listingStatus' | 'statusLabel'>,
  visibilityRules?: Partial<VisibilityRulesConfig>
): boolean {
  const status = resolveListingStatus(listing);
  const excluded =
    visibilityRules?.excludedStatuses && visibilityRules.excludedStatuses.length > 0
      ? visibilityRules.excludedStatuses
      : DEFAULT_EXCLUDED_STATUSES;

  return status === 'active' && !excluded.includes(status);
}

/**
 * Returns only publicly active listings, automatically excluding sold, rented,
 * booked, and draft records.
 */
export function selectPublicListings(
  listings: PropertyListing[],
  visibilityRules?: Partial<VisibilityRulesConfig>
): PropertyListing[] {
  return listings.filter((listing) =>
    isPubliclyAvailable(listing, visibilityRules)
  );
}

/**
 * Pure selector combining public availability enforcement, SearchFilters matching,
 * optional MapBounds filtering, and deterministic sorting.
 */
export function selectFilteredListings(
  listings: PropertyListing[],
  filters: SearchFilters,
  sort: SortOption = 'newest',
  bounds?: MapBounds | null,
  visibilityRules?: Partial<VisibilityRulesConfig>
): PropertyListing[] {
  const publicPool = selectPublicListings(listings, visibilityRules);
  const filtered = filterProperties(publicPool, filters, bounds);
  return sortProperties(filtered, sort);
}

/**
 * Strictly resolves curated Hero slide IDs/refCodes against active public listings,
 * deduplicating matches and falling back safely to the top active listings if none remain.
 */
export function selectHeroListings(
  listings: PropertyListing[],
  slideIds: string[],
  fallbackLimit = 5,
  visibilityRules?: Partial<VisibilityRulesConfig>
): PropertyListing[] {
  const publicPool = selectPublicListings(listings, visibilityRules);
  if (publicPool.length === 0) return [];

  const matched: PropertyListing[] = [];
  const seenIds = new Set<string>();

  for (const idOrRef of slideIds) {
    const candidate = publicPool.find(
      (item) => item.id === idOrRef || item.refCode === idOrRef
    );
    if (candidate && !seenIds.has(candidate.id)) {
      seenIds.add(candidate.id);
      matched.push(candidate);
    }
  }

  if (matched.length > 0) {
    return matched;
  }

  return publicPool.slice(0, Math.max(1, fallbackLimit));
}

/**
 * Returns only enabled corridor landing presets.
 */
export function selectActiveCorridors(
  corridors: CorridorConfig[]
): CorridorConfig[] {
  return corridors.filter((corridor) => corridor.enabled);
}

/**
 * Computes deterministic portfolio lifecycle counts and total public visibility
 * for the /admin KPI strip and AdminSnapshot summary.
 */
export function selectAdminStatusSummary(
  listings: PropertyListing[],
  visibilityRules?: Partial<VisibilityRulesConfig>
): AdminStatusSummary {
  const summary: AdminStatusSummary = {
    total: listings.length,
    publiclyVisible: 0,
    active: 0,
    sold: 0,
    rented: 0,
    booked: 0,
    draft: 0,
  };

  for (const listing of listings) {
    const status = resolveListingStatus(listing);
    summary[status] += 1;
    if (isPubliclyAvailable(listing, visibilityRules)) {
      summary.publiclyVisible += 1;
    }
  }

  return summary;
}

export interface FormatListingPriceOptions {
  kesPerUsd?: number;
  autoConvert?: boolean;
  compactPin?: boolean;
  roundTo?: number;
}

/**
 * Deterministic listing price formatter supporting configurable KES/USD FX conversion,
 * optional rounding precision, and compact map-pin notation.
 */
export function formatListingPrice(
  listing: PropertyListing,
  currency: CurrencyCode,
  options: FormatListingPriceOptions = {}
): string {
  const {
    kesPerUsd,
    autoConvert = true,
    compactPin = false,
    roundTo = 1,
  } = options;

  const rate =
    typeof kesPerUsd === 'number' && Number.isFinite(kesPerUsd) && kesPerUsd > 0
      ? kesPerUsd
      : SITE_CONFIG.kesPerUsd;

  let effectiveListing = listing;

  if (autoConvert && typeof kesPerUsd === 'number' && Number.isFinite(kesPerUsd) && kesPerUsd > 0) {
    const step = roundTo > 0 ? roundTo : 1;
    const roundAmount = (val: number) => Math.max(1, Math.round(val / step) * step);

    if (listing.primaryCurrency === 'USD') {
      effectiveListing = {
        ...listing,
        priceKes: roundAmount(listing.priceUsd * rate),
      };
    } else {
      effectiveListing = {
        ...listing,
        priceUsd: roundAmount(listing.priceKes / rate),
      };
    }
  }

  return formatPropertyPrice(effectiveListing, currency, compactPin);
}
