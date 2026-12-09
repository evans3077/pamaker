import { PROPERTIES } from '../data/properties';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  CurrencyControlConfig,
  ListingStatus,
  Property,
  SiteControlConfig,
} from '../types/property';

const STORAGE_CUSTOM_KEY = 'pamaker_studio_custom_listings_v1';
const STORAGE_OVERRIDES_KEY = 'pamaker_studio_overrides_v1';
const STORAGE_DELETED_KEY = 'pamaker_studio_deleted_ids_v1';

export const LISTING_STATUSES: ListingStatus[] = [
  'active',
  'sold',
  'rented',
  'booked',
  'draft',
];

export const LISTING_STATUS_META: Record<
  ListingStatus,
  { label: string; shortLabel: string; badgeClass: string; defaultTag: string }
> = {
  active: {
    label: 'Active (Public)',
    shortLabel: 'Active',
    badgeClass: 'bg-[#F3F8F5] text-[#14452B] border-[#1B5E3A]/35',
    defaultTag: 'Verified Listing',
  },
  sold: {
    label: 'Sold (Hidden Publicly)',
    shortLabel: 'Sold',
    badgeClass: 'bg-red-50 text-red-800 border-red-200',
    defaultTag: 'Sold',
  },
  rented: {
    label: 'Rented / Leased (Hidden Publicly)',
    shortLabel: 'Rented',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    defaultTag: 'Rented / Leased',
  },
  booked: {
    label: 'Booked / Reserved (Hidden Publicly)',
    shortLabel: 'Booked',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    defaultTag: 'Booked',
  },
  draft: {
    label: 'Draft (Internal Only)',
    shortLabel: 'Draft',
    badgeClass: 'bg-stone-100 text-stone-700 border-stone-300',
    defaultTag: 'Draft',
  },
};

export interface StudioInventoryState {
  customListings: Property[];
  overrides: Record<string, Partial<Property>>;
  deletedIds: string[];
}

export function resolveListingStatus(
  property: Pick<Property, 'listingStatus' | 'statusLabel'>
): ListingStatus {
  if (
    property.listingStatus &&
    LISTING_STATUSES.includes(property.listingStatus)
  ) {
    return property.listingStatus;
  }
  const label = (property.statusLabel ?? '').toLowerCase();
  if (/\bsold\b/.test(label)) return 'sold';
  if (/\brented\b|\bleased\b/.test(label)) return 'rented';
  if (/\bbooked\b/.test(label)) return 'booked';
  if (/\bdraft\b/.test(label)) return 'draft';
  return 'active';
}

export function isPubliclyVisibleListing(
  property: Pick<Property, 'listingStatus' | 'statusLabel'>
): boolean {
  return resolveListingStatus(property) === 'active';
}

export function filterPublicActiveListings(properties: Property[]): Property[] {
  return properties.filter((p) => isPubliclyVisibleListing(p));
}

export function computeListingStatusCounts(
  properties: Property[]
): Record<ListingStatus, number> & { total: number } {
  const counts: Record<ListingStatus, number> & { total: number } = {
    total: properties.length,
    active: 0,
    sold: 0,
    rented: 0,
    booked: 0,
    draft: 0,
  };
  for (const p of properties) {
    const status = resolveListingStatus(p);
    counts[status] += 1;
  }
  return counts;
}

export function applyCurrencyRateToProperty(
  property: Property,
  currencyConfig: CurrencyControlConfig
): Property {
  const rate =
    Number.isFinite(currencyConfig.kesPerUsd) && currencyConfig.kesPerUsd > 0
      ? currencyConfig.kesPerUsd
      : SITE_CONFIG.kesPerUsd;

  if (!currencyConfig.autoConvertFromKes || rate === SITE_CONFIG.kesPerUsd) {
    return property;
  }

  if (property.primaryCurrency === 'USD') {
    return {
      ...property,
      priceKes: Math.round(property.priceUsd * rate),
    };
  }

  return {
    ...property,
    priceUsd: Math.max(1, Math.round(property.priceKes / rate)),
  };
}

export function applyCurrencyRateToProperties(
  properties: Property[],
  currencyConfig: CurrencyControlConfig
): Property[] {
  const rate =
    Number.isFinite(currencyConfig.kesPerUsd) && currencyConfig.kesPerUsd > 0
      ? currencyConfig.kesPerUsd
      : SITE_CONFIG.kesPerUsd;

  if (!currencyConfig.autoConvertFromKes || rate === SITE_CONFIG.kesPerUsd) {
    return properties;
  }
  return properties.map((p) => applyCurrencyRateToProperty(p, currencyConfig));
}

export function loadStudioInventoryState(): StudioInventoryState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { customListings: [], overrides: {}, deletedIds: [] };
    }
    const rawCustom = window.localStorage.getItem(STORAGE_CUSTOM_KEY);
    const rawOverrides = window.localStorage.getItem(STORAGE_OVERRIDES_KEY);
    const rawDeleted = window.localStorage.getItem(STORAGE_DELETED_KEY);

    const customListings = rawCustom ? (JSON.parse(rawCustom) as Property[]) : [];
    const overrides = rawOverrides
      ? (JSON.parse(rawOverrides) as Record<string, Partial<Property>>)
      : {};
    const deletedIds = rawDeleted ? (JSON.parse(rawDeleted) as string[]) : [];

    return {
      customListings: Array.isArray(customListings) ? customListings : [],
      overrides: overrides && typeof overrides === 'object' ? overrides : {},
      deletedIds: Array.isArray(deletedIds) ? deletedIds : [],
    };
  } catch {
    return { customListings: [], overrides: {}, deletedIds: [] };
  }
}

export function saveStudioInventoryState(state: StudioInventoryState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      STORAGE_CUSTOM_KEY,
      JSON.stringify(state.customListings)
    );
    window.localStorage.setItem(
      STORAGE_OVERRIDES_KEY,
      JSON.stringify(state.overrides)
    );
    window.localStorage.setItem(
      STORAGE_DELETED_KEY,
      JSON.stringify(state.deletedIds)
    );
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function clearStudioInventoryState(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(STORAGE_CUSTOM_KEY);
    window.localStorage.removeItem(STORAGE_OVERRIDES_KEY);
    window.localStorage.removeItem(STORAGE_DELETED_KEY);
  } catch {
    // Ignore
  }
}

export function mergeLiveInventory(
  baseProperties: Property[] = PROPERTIES,
  state: StudioInventoryState = loadStudioInventoryState()
): Property[] {
  const deletedSet = new Set(state.deletedIds);
  const normalizeStatus = (prop: Property): Property => ({
    ...prop,
    listingStatus: resolveListingStatus(prop),
  });

  const mergedBase = baseProperties
    .filter((p) => !deletedSet.has(p.id))
    .map((p) => {
      const patch = state.overrides[p.id];
      return normalizeStatus(patch ? { ...p, ...patch } : p);
    });

  const mergedCustom = state.customListings
    .filter((p) => !deletedSet.has(p.id))
    .map((p) => {
      const patch = state.overrides[p.id];
      return normalizeStatus(patch ? { ...p, ...patch } : p);
    });

  return [...mergedCustom, ...mergedBase];
}

export function exportPropertiesAsJson(
  properties: Property[],
  config?: SiteControlConfig
): string {
  if (config) {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        siteControlConfig: config,
        properties,
      },
      null,
      2
    );
  }
  return JSON.stringify(properties, null, 2);
}

export function exportPropertiesAsTypeScript(
  properties: Property[],
  config?: SiteControlConfig
): string {
  const header = `import { Property${config ? ', SiteControlConfig' : ''} } from '../types/property';\n\n`;
  const propsExport = `export const PROPERTIES: Property[] = ${JSON.stringify(
    properties,
    null,
    2
  )};\n`;
  if (!config) {
    return `${header}${propsExport}`;
  }
  const configExport = `\nexport const SITE_CONTROL_CONFIG: SiteControlConfig = ${JSON.stringify(
    config,
    null,
    2
  )};\n`;
  return `${header}${propsExport}${configExport}`;
}
