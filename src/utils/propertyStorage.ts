import { PROPERTIES } from '../data/properties';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  AdminSnapshot,
  CurrencyControlConfig,
  ListingStatus,
  ListingStatusTransition,
  Property,
  SiteControlConfig,
} from '../types/property';

import {
  DEFAULT_SAFE_IMAGE_URL,
  sanitizeMediaUrl,
  sanitizeSlug,
  stripDangerousKeys,
} from './urlSecurity';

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

function sanitizeFiniteNumber(
  val: unknown,
  fallback: number,
  min = 0,
  max = 10_000_000_000
): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

function sanitizeImageArray(
  images: unknown,
  title: string
): Property['images'] | undefined {
  if (!Array.isArray(images)) return undefined;
  const clean = images
    .filter((item): item is { url: string; caption?: string } =>
      Boolean(item && typeof item === 'object' && typeof (item as { url?: unknown }).url === 'string')
    )
    .map((item, idx) => ({
      url: sanitizeMediaUrl(item.url, DEFAULT_SAFE_IMAGE_URL),
      caption:
        typeof item.caption === 'string' && item.caption.trim()
          ? item.caption.trim().slice(0, 160)
          : `${title} — photo ${idx + 1}`,
    }));
  return clean.length > 0 ? clean : undefined;
}

function sanitizeStatusTransition(raw: unknown): ListingStatusTransition | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const clean = stripDangerousKeys(raw as Record<string, unknown>);
  const updatedAt =
    typeof clean.updatedAt === 'string' && clean.updatedAt.trim()
      ? clean.updatedAt.trim().slice(0, 40)
      : '';
  const reason =
    typeof clean.reason === 'string' && clean.reason.trim()
      ? clean.reason.trim().slice(0, 200)
      : undefined;
  const bookedUntil =
    typeof clean.bookedUntil === 'string' && clean.bookedUntil.trim()
      ? clean.bookedUntil.trim().slice(0, 32)
      : undefined;

  if (!updatedAt && !reason && !bookedUntil) return undefined;
  return {
    updatedAt: updatedAt || new Date().toISOString(),
    ...(reason ? { reason } : {}),
    ...(bookedUntil ? { bookedUntil } : {}),
  };
}

function sanitizePropertyPatch(raw: unknown): Partial<Property> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const clean = stripDangerousKeys(raw as Record<string, unknown>);
  const patch: Partial<Property> = {};

  if (typeof clean.refCode === 'string' && clean.refCode.trim()) {
    patch.refCode = clean.refCode.trim().slice(0, 32);
  }
  if (typeof clean.title === 'string' && clean.title.trim()) {
    patch.title = clean.title.trim().slice(0, 180);
  }
  if (typeof clean.slug === 'string' && clean.slug.trim()) {
    patch.slug = sanitizeSlug(clean.slug);
  }
  if (typeof clean.description === 'string') {
    patch.description = clean.description.trim().slice(0, 2000);
  }
  if (clean.purpose === 'sale' || clean.purpose === 'rent' || clean.purpose === 'short-stay') {
    patch.purpose = clean.purpose;
  }
  if (
    clean.category === 'apartments' ||
    clean.category === 'penthouses' ||
    clean.category === 'villas' ||
    clean.category === 'short-stay' ||
    clean.category === 'land' ||
    clean.category === 'offices' ||
    clean.category === 'warehouses'
  ) {
    patch.category = clean.category;
  }
  if (
    typeof clean.listingStatus === 'string' &&
    LISTING_STATUSES.includes(clean.listingStatus as ListingStatus)
  ) {
    patch.listingStatus = clean.listingStatus as ListingStatus;
  }
  const cleanTransition = sanitizeStatusTransition(clean.statusTransition);
  if (cleanTransition) {
    patch.statusTransition = cleanTransition;
  }
  if (typeof clean.statusLabel === 'string') {
    patch.statusLabel = clean.statusLabel.trim().slice(0, 60);
  }
  if (typeof clean.priceKes === 'number' && Number.isFinite(clean.priceKes)) {
    patch.priceKes = sanitizeFiniteNumber(clean.priceKes, 0, 0);
  }
  if (typeof clean.priceUsd === 'number' && Number.isFinite(clean.priceUsd)) {
    patch.priceUsd = sanitizeFiniteNumber(clean.priceUsd, 0, 0);
  }
  if (clean.primaryCurrency === 'KES' || clean.primaryCurrency === 'USD') {
    patch.primaryCurrency = clean.primaryCurrency;
  }
  if (
    clean.pricingBasis === 'total' ||
    clean.pricingBasis === 'per_month' ||
    clean.pricingBasis === 'per_night'
  ) {
    patch.pricingBasis = clean.pricingBasis;
  }
  if (typeof clean.locationNode === 'string' && clean.locationNode.trim()) {
    patch.locationNode = clean.locationNode.trim().slice(0, 80);
  }
  if (typeof clean.county === 'string' && clean.county.trim()) {
    patch.county = clean.county.trim().slice(0, 80);
  }
  if (typeof clean.landmarkSummary === 'string') {
    patch.landmarkSummary = clean.landmarkSummary.trim().slice(0, 160);
  }
  if (typeof clean.imageUrl === 'string') {
    patch.imageUrl = sanitizeMediaUrl(clean.imageUrl);
  }
  const cleanImages = sanitizeImageArray(clean.images, patch.title ?? 'Listing');
  if (cleanImages) {
    patch.images = cleanImages;
    patch.photoCount = cleanImages.length;
    if (!patch.imageUrl) {
      patch.imageUrl = cleanImages[0].url;
    }
  }
  if (typeof clean.bedrooms === 'number' && Number.isFinite(clean.bedrooms)) {
    patch.bedrooms = sanitizeFiniteNumber(clean.bedrooms, 0, 0, 50);
  }
  if (typeof clean.bathrooms === 'number' && Number.isFinite(clean.bathrooms)) {
    patch.bathrooms = sanitizeFiniteNumber(clean.bathrooms, 0, 0, 50);
  }
  if (typeof clean.floorAreaSqft === 'number' && Number.isFinite(clean.floorAreaSqft)) {
    patch.floorAreaSqft = sanitizeFiniteNumber(clean.floorAreaSqft, 0, 0, 1_000_000);
  }
  if (typeof clean.landAcres === 'number' && Number.isFinite(clean.landAcres)) {
    patch.landAcres = sanitizeFiniteNumber(clean.landAcres, 0, 0, 100_000);
  }
  for (const boolKey of [
    'allEnsuite',
    'dsq',
    'furnished',
    'offPlan',
    'borehole',
    'backupGenerator',
    'swimmingPool',
    'gym',
    'lift',
    'gatedCommunity',
  ] as const) {
    if (typeof clean[boolKey] === 'boolean') {
      patch[boolKey] = clean[boolKey];
    }
  }
  if (typeof clean.tenure === 'string') {
    patch.tenure = clean.tenure.trim().slice(0, 80);
  }
  if (Array.isArray(clean.amenities)) {
    patch.amenities = clean.amenities
      .filter((a): a is string => typeof a === 'string')
      .map((a) => a.trim().slice(0, 80))
      .filter(Boolean)
      .slice(0, 16);
  }
  return patch;
}

function sanitizeStoredProperty(raw: unknown): Property | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const clean = stripDangerousKeys(raw as Record<string, unknown>);
  if (typeof clean.id !== 'string' || typeof clean.title !== 'string') return null;

  const title = clean.title.trim().slice(0, 180);
  if (!title) return null;
  const refCode =
    typeof clean.refCode === 'string' && clean.refCode.trim()
      ? clean.refCode.trim().slice(0, 32)
      : 'PM-CUSTOM';
  const safeImages = sanitizeImageArray(clean.images, title) ?? [
    {
      url: sanitizeMediaUrl(
        typeof clean.imageUrl === 'string' ? clean.imageUrl : undefined
      ),
      caption: title,
    },
  ];

  const lat = sanitizeFiniteNumber(clean.lat, SITE_CONFIG.officeLat, -90, 90);
  const lng = sanitizeFiniteNumber(clean.lng, SITE_CONFIG.officeLng, -180, 180);

  return {
    ...(clean as unknown as Property),
    id: clean.id.trim().slice(0, 64),
    refCode,
    slug: sanitizeSlug(
      typeof clean.slug === 'string' ? clean.slug : `${title}-${refCode}`
    ),
    title,
    description:
      typeof clean.description === 'string' && clean.description.trim()
        ? clean.description.trim().slice(0, 2000)
        : title,
    purpose:
      clean.purpose === 'rent' || clean.purpose === 'short-stay'
        ? clean.purpose
        : 'sale',
    category:
      clean.category === 'penthouses' ||
      clean.category === 'villas' ||
      clean.category === 'short-stay' ||
      clean.category === 'land' ||
      clean.category === 'offices' ||
      clean.category === 'warehouses'
        ? clean.category
        : 'apartments',
    listingStatus: resolveListingStatus({
      listingStatus: clean.listingStatus as ListingStatus | undefined,
      statusLabel:
        typeof clean.statusLabel === 'string' ? clean.statusLabel : undefined,
    }),
    statusTransition: sanitizeStatusTransition(clean.statusTransition),
    priceKes: sanitizeFiniteNumber(clean.priceKes, 0, 0),
    priceUsd: sanitizeFiniteNumber(clean.priceUsd, 0, 0),
    lat,
    lng,
    imageUrl: safeImages[0].url,
    images: safeImages,
    photoCount: safeImages.length,
    amenities: Array.isArray(clean.amenities)
      ? clean.amenities
          .filter((a): a is string => typeof a === 'string')
          .map((a) => a.trim().slice(0, 80))
          .filter(Boolean)
          .slice(0, 16)
      : [],
    nearbyLandmarks: Array.isArray(clean.nearbyLandmarks)
      ? clean.nearbyLandmarks
      : [],
  };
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

    const parsedCustom = rawCustom
      ? stripDangerousKeys(JSON.parse(rawCustom) as unknown)
      : [];
    const parsedOverrides = rawOverrides
      ? stripDangerousKeys(JSON.parse(rawOverrides) as unknown)
      : {};
    const parsedDeleted = rawDeleted
      ? stripDangerousKeys(JSON.parse(rawDeleted) as unknown)
      : [];

    const customListings = Array.isArray(parsedCustom)
      ? parsedCustom
          .map((item) => sanitizeStoredProperty(item))
          .filter((item): item is Property => item !== null)
      : [];

    const overrides: Record<string, Partial<Property>> = {};
    if (
      parsedOverrides &&
      typeof parsedOverrides === 'object' &&
      !Array.isArray(parsedOverrides)
    ) {
      for (const [id, patch] of Object.entries(
        parsedOverrides as Record<string, unknown>
      )) {
        if (id && typeof id === 'string') {
          overrides[id] = sanitizePropertyPatch(patch);
        }
      }
    }

    const deletedIds = Array.isArray(parsedDeleted)
      ? parsedDeleted.filter((id): id is string => typeof id === 'string')
      : [];

    return {
      customListings,
      overrides,
      deletedIds,
    };
  } catch {
    return { customListings: [], overrides: {}, deletedIds: [] };
  }
}

export function saveStudioInventoryState(state: StudioInventoryState): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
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
    return true;
  } catch {
    return false;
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
      return normalizeStatus(patch ? { ...p, ...sanitizePropertyPatch(patch) } : p);
    });

  const mergedCustom = state.customListings
    .filter((p) => !deletedSet.has(p.id))
    .map((p) => {
      const patch = state.overrides[p.id];
      return normalizeStatus(patch ? { ...p, ...sanitizePropertyPatch(patch) } : p);
    });

  return [...mergedCustom, ...mergedBase];
}

export function buildAdminSnapshot(
  properties: Property[],
  config: SiteControlConfig
): AdminSnapshot {
  const counts = computeListingStatusCounts(properties);
  return {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    siteControlConfig: config,
    properties,
    summary: {
      ...counts,
      publiclyVisible: filterPublicActiveListings(properties).length,
    },
  };
}

export function exportPropertiesAsJson(
  properties: Property[],
  config?: SiteControlConfig
): string {
  if (config) {
    return JSON.stringify(buildAdminSnapshot(properties, config), null, 2);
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
