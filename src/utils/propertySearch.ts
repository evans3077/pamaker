import {
  CurrencyCode,
  MapBounds,
  Property,
  SearchFilters,
  SortOption,
} from '../types/property';

export const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  purpose: 'all',
  category: 'all',
  locationNodes: [],
  minPriceKes: null,
  maxPriceKes: null,
  minBedrooms: null,
  minSqft: null,
  minAcres: null,
  hasDsq: false,
  threePhasePower: false,
  truckAccess40ft: false,
  borehole: false,
  backupGenerator: false,
  readyTitleOnly: false,
  offPlanOnly: false,
};

export function filterProperties(
  properties: Property[],
  filters: SearchFilters,
  bounds?: MapBounds | null
): Property[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  return properties.filter((item) => {
    if (filters.purpose !== 'all' && item.purpose !== filters.purpose) {
      return false;
    }

    if (filters.category !== 'all' && item.category !== filters.category) {
      return false;
    }

    if (
      filters.locationNodes.length > 0 &&
      !filters.locationNodes.includes(item.locationNode)
    ) {
      return false;
    }

    if (normalizedQuery) {
      const searchable = [
        item.title,
        item.refCode,
        item.locationNode,
        item.county,
        item.landmarkSummary,
        item.category,
        ...item.nearbyLandmarks.map((l) => l.name),
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    if (filters.minPriceKes !== null && item.priceKes < filters.minPriceKes) {
      return false;
    }
    if (filters.maxPriceKes !== null && item.priceKes > filters.maxPriceKes) {
      return false;
    }

    if (
      filters.minBedrooms !== null &&
      (item.bedrooms === undefined || item.bedrooms < filters.minBedrooms)
    ) {
      return false;
    }

    if (
      filters.minSqft !== null &&
      (item.floorAreaSqft === undefined || item.floorAreaSqft < filters.minSqft)
    ) {
      return false;
    }

    if (
      filters.minAcres !== null &&
      (item.landAcres === undefined || item.landAcres < filters.minAcres)
    ) {
      return false;
    }

    if (filters.hasDsq && !item.hasDsq) {
      return false;
    }
    if (filters.threePhasePower && !item.threePhasePower) {
      return false;
    }
    if (filters.truckAccess40ft && !item.truckAccess40ft) {
      return false;
    }
    if (filters.borehole && !item.borehole) {
      return false;
    }
    if (filters.backupGenerator && !item.backupGenerator) {
      return false;
    }
    if (filters.readyTitleOnly && !item.verifiedTitle) {
      return false;
    }
    if (filters.offPlanOnly && !item.offPlan) {
      return false;
    }

    if (bounds) {
      const inLat = item.lat <= bounds.north && item.lat >= bounds.south;
      const inLng = item.lng <= bounds.east && item.lng >= bounds.west;
      if (!inLat || !inLng) {
        return false;
      }
    }

    return true;
  });
}

export function sortProperties(
  properties: Property[],
  sort: SortOption
): Property[] {
  const copy = [...properties];
  switch (sort) {
    case 'price_asc':
      return copy.sort((a, b) => a.priceKes - b.priceKes);
    case 'price_desc':
      return copy.sort((a, b) => b.priceKes - a.priceKes);
    case 'size_desc':
      return copy.sort(
        (a, b) => (b.floorAreaSqft ?? 0) - (a.floorAreaSqft ?? 0)
      );
    case 'newest':
    default:
      return copy.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }
}

export function formatPropertyPrice(
  property: Property,
  currency: CurrencyCode,
  compactPin = false
): string {
  const amount = currency === 'KES' ? property.priceKes : property.priceUsd;
  const prefix = currency === 'KES' ? 'KES' : '$';

  if (property.pricingBasis === 'per_sqft_month') {
    const formatted =
      currency === 'KES' ? `${amount}` : `${amount.toFixed(2)}`;
    return compactPin
      ? `${prefix} ${formatted}/psf`
      : `${prefix} ${formatted} / sq. ft.`;
  }

  if (compactPin) {
    if (amount >= 1_000_000) {
      return `${prefix} ${(amount / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    }
    if (amount >= 1_000) {
      return `${prefix} ${Math.round(amount / 1_000)}K`;
    }
    return `${prefix} ${amount}`;
  }

  const formattedNum = new Intl.NumberFormat('en-KE', {
    maximumFractionDigits: 0,
  }).format(amount);

  if (property.pricingBasis === 'per_month') {
    return `${prefix} ${formattedNum} / mo`;
  }
  if (property.pricingBasis === 'per_acre') {
    return `${prefix} ${formattedNum} / acre`;
  }
  return `${prefix} ${formattedNum}`;
}

export function calculateCommercialMonthlyTotalKes(property: Property): {
  baseRent: number;
  serviceCharge: number;
  vat: number;
  totalMonthly: number;
} | null {
  if (
    property.pricingBasis !== 'per_sqft_month' ||
    !property.floorAreaSqft
  ) {
    return null;
  }
  const baseRent = property.priceKes * property.floorAreaSqft;
  const serviceCharge =
    (property.serviceChargeKes ?? 0) * property.floorAreaSqft;
  const subtotal = baseRent + serviceCharge;
  const vat = property.vatApplicable ? Math.round(subtotal * 0.16) : 0;
  return {
    baseRent,
    serviceCharge,
    vat,
    totalMonthly: subtotal + vat,
  };
}

export function formatSpecSummary(property: Property): string[] {
  switch (property.category) {
    case 'warehouse':
      return [
        property.floorAreaSqft
          ? `${property.floorAreaSqft.toLocaleString()} Sq. Ft.`
          : '',
        property.eaveHeightM ? `${property.eaveHeightM}m Eave` : '',
        property.threePhasePower ? '3-Phase' : '',
        property.truckAccess40ft ? '40ft Truck Yard' : '',
      ].filter(Boolean);
    case 'office':
      return [
        property.floorAreaSqft
          ? `${property.floorAreaSqft.toLocaleString()} Sq. Ft.`
          : '',
        property.grade ? `Grade ${property.grade}` : '',
        property.parkingBays ? `${property.parkingBays} Parking` : '',
        property.backupGenerator ? 'Full Backup' : '',
      ].filter(Boolean);
    case 'land':
      return [
        property.landAcres ? `${property.landAcres} Acre` : '',
        property.plotDimensions ?? '',
        property.tenure ?? '',
        property.verifiedTitle ? 'Ready Title' : '',
      ].filter(Boolean);
    case 'house':
    case 'apartment':
    default:
      return [
        property.bedrooms ? `${property.bedrooms} Bed` : '',
        property.bathrooms ? `${property.bathrooms} Bath` : '',
        property.hasDsq ? 'DSQ' : '',
        property.landAcres
          ? `${property.landAcres} Acre`
          : property.floorAreaSqft
          ? `${property.floorAreaSqft.toLocaleString()} Sq. Ft.`
          : '',
      ].filter(Boolean);
  }
}

export function buildWhatsAppInquiryUrl(
  property: Property,
  currency: CurrencyCode
): string {
  const priceText = formatPropertyPrice(property, currency);
  const message = `Hello ${property.agentName}, I'm interested in ${property.title} (Ref: ${property.refCode}) in ${property.locationNode} listed at ${priceText}. Is it available for viewing?`;
  return `https://wa.me/${property.agentWhatsapp}?text=${encodeURIComponent(
    message
  )}`;
}

export function buildGoogleMapsDirectionsUrl(property: Property): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${property.lat},${property.lng}&travelmode=driving`;
}

export function applyHeroQuickSearch(
  base: SearchFilters,
  params: {
    intent: 'all' | 'sale' | 'rent' | 'office' | 'warehouse' | 'land';
    query: string;
    locationNode: string;
  }
): SearchFilters {
  const next: SearchFilters = {
    ...DEFAULT_FILTERS,
    query: params.query.trim(),
    locationNodes: params.locationNode ? [params.locationNode] : [],
  };

  switch (params.intent) {
    case 'sale':
      next.purpose = 'sale';
      break;
    case 'rent':
      next.purpose = 'rent';
      break;
    case 'office':
      next.category = 'office';
      break;
    case 'warehouse':
      next.category = 'warehouse';
      break;
    case 'land':
      next.category = 'land';
      break;
    case 'all':
    default:
      next.purpose = base.purpose === 'all' ? 'all' : 'all';
      break;
  }

  return next;
}
