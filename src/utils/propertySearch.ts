import {
  CurrencyCode,
  FaqItem,
  MapBounds,
  Property,
  PropertyCategory,
  SearchFilters,
  SortOption,
} from '../types/property';
import { getPublicSiteOrigin, SITE_CONFIG } from '../config/siteConfig';
import {
  escapeJsonForHtmlScript,
  sanitizeSiteOrigin,
  sanitizeSlug,
} from './urlSecurity';

export const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  purpose: 'all',
  category: 'all',
  locationNodes: [],
  minPriceKes: null,
  maxPriceKes: null,
  minBedrooms: null,
  allEnsuite: false,
  dsq: false,
  backupGenerator: false,
  borehole: false,
  swimmingPool: false,
  gym: false,
  lift: false,
  gatedCommunity: false,
  readyTitleOnly: false,
  offPlanOnly: false,
};

export function isTitleEligibleListing(
  property: Pick<Property, 'purpose' | 'category'>
): boolean {
  return (
    property.purpose === 'sale' ||
    property.category === 'land' ||
    property.category === 'offices' ||
    property.category === 'warehouses'
  );
}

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

    if (filters.allEnsuite && !item.allEnsuite) {
      return false;
    }
    if (filters.dsq && !item.dsq) {
      return false;
    }
    if (filters.backupGenerator && !item.backupGenerator) {
      return false;
    }
    if (filters.borehole && !item.borehole) {
      return false;
    }
    if (filters.swimmingPool && !item.swimmingPool) {
      return false;
    }
    if (filters.gym && !item.gym) {
      return false;
    }
    if (filters.lift && !item.lift) {
      return false;
    }
    if (filters.gatedCommunity && !item.gatedCommunity) {
      return false;
    }
    if (
      filters.readyTitleOnly &&
      !(item.verifiedTitle && isTitleEligibleListing(item))
    ) {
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
        (a, b) =>
          (b.bedrooms ?? 0) * 1000 +
          (b.floorAreaSqft ?? (b.landAcres ?? 0) * 43560) -
          ((a.bedrooms ?? 0) * 1000 +
            (a.floorAreaSqft ?? (a.landAcres ?? 0) * 43560))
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

  if (compactPin) {
    if (property.pricingBasis === 'per_night') {
      if (amount >= 1_000) {
        return `${prefix} ${(amount / 1_000).toFixed(1).replace(/\.0$/, '')}K/nt`;
      }
      return `${prefix} ${amount}/nt`;
    }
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

  if (property.pricingBasis === 'per_night') {
    return `${prefix} ${formattedNum} / night`;
  }
  if (property.pricingBasis === 'per_month') {
    return `${prefix} ${formattedNum} / mo`;
  }
  return `${prefix} ${formattedNum}`;
}

export function formatNativeCurrencyBadge(
  property: Property,
  activeCurrency: CurrencyCode
): string | null {
  if (!property.primaryCurrency || property.primaryCurrency === activeCurrency) {
    return null;
  }
  const nativeFormatted = formatPropertyPrice(property, property.primaryCurrency);
  return `Listed natively at ${nativeFormatted}`;
}

export function calculateMortgageEstimate(params: {
  priceKes: number;
  depositPercent: number;
  annualInterestRate: number;
  years: number;
  isUrbanMunicipality?: boolean;
}): {
  depositAmount: number;
  loanPrincipal: number;
  monthlyPayment: number;
  stampDuty: number;
  estimatedLegalAndValuation: number;
  totalUpfrontCash: number;
} {
  const safePrice = Math.max(0, params.priceKes);
  const clampedDepositPct = Math.min(90, Math.max(0, params.depositPercent));
  const depositAmount = Math.round((safePrice * clampedDepositPct) / 100);
  const loanPrincipal = Math.max(0, safePrice - depositAmount);

  const months = Math.max(1, Math.round(params.years * 12));
  const monthlyRate = Math.max(0, params.annualInterestRate) / 100 / 12;

  let monthlyPayment = 0;
  if (loanPrincipal > 0) {
    if (monthlyRate === 0) {
      monthlyPayment = Math.round(loanPrincipal / months);
    } else {
      const factor = Math.pow(1 + monthlyRate, months);
      monthlyPayment = Math.round(
        (loanPrincipal * (monthlyRate * factor)) / (factor - 1)
      );
    }
  }

  const stampDutyRate = params.isUrbanMunicipality === false ? 0.02 : 0.04;
  const stampDuty = Math.round(safePrice * stampDutyRate);
  const estimatedLegalAndValuation = Math.round(safePrice * 0.015);
  const totalUpfrontCash =
    depositAmount + stampDuty + estimatedLegalAndValuation;

  return {
    depositAmount,
    loanPrincipal,
    monthlyPayment,
    stampDuty,
    estimatedLegalAndValuation,
    totalUpfrontCash,
  };
}

export function formatSpecSummary(property: Property): string[] {
  const beds = property.bedrooms ? `${property.bedrooms} Bed` : '';
  const baths = property.bathrooms ? `${property.bathrooms} Bath` : '';

  switch (property.category) {
    case 'penthouses':
      return [
        beds,
        baths,
        property.dsq ? 'DSQ' : '',
        property.lift ? 'Lift' : '',
        property.floorAreaSqft
          ? `${property.floorAreaSqft.toLocaleString()} Sq. Ft.`
          : '',
      ].filter(Boolean);
    case 'short-stay':
      return [
        beds,
        baths,
        property.furnished ? 'Furnished' : '',
        property.swimmingPool ? 'Pool' : '',
      ].filter(Boolean);
    case 'villas':
      return [
        beds,
        baths,
        property.dsq ? 'DSQ' : '',
        property.landAcres ? `${property.landAcres} Acre` : '',
      ].filter(Boolean);
    case 'land':
      return [
        property.landAcres ? `${property.landAcres} Acres` : '',
        property.plotDimensions ?? '',
        property.tenure ?? '',
        property.zoning ?? '',
      ].filter(Boolean);
    case 'offices':
      return [
        property.floorAreaSqft
          ? `${property.floorAreaSqft.toLocaleString()} Sq. Ft.`
          : '',
        property.parkingBays ? `${property.parkingBays} Parking` : '',
        property.backupGenerator ? 'Backup Gen' : '',
        property.lift ? 'High-Speed Lift' : '',
      ].filter(Boolean);
    case 'warehouses':
      return [
        property.floorAreaSqft
          ? `${property.floorAreaSqft.toLocaleString()} Sq. Ft.`
          : '',
        property.zoning ?? '3-Phase Power',
        property.parkingBays ? `${property.parkingBays} Truck Bays` : '',
        property.borehole ? 'Borehole' : '',
      ].filter(Boolean);
    case 'apartments':
    default:
      return [
        beds,
        baths,
        property.dsq ? 'DSQ' : property.allEnsuite ? 'All En-Suite' : '',
        property.floorAreaSqft
          ? `${property.floorAreaSqft.toLocaleString()} Sq. Ft.`
          : '',
      ].filter(Boolean);
  }
}

export function sanitizeWhatsappNumber(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (/^0[17]\d{8}$/.test(digits)) {
    return `254${digits.slice(1)}`;
  }
  return digits || SITE_CONFIG.localWhatsapp;
}

export function buildPropertyCanonicalUrl(
  property: Property,
  siteOrigin?: string
): string {
  const origin = sanitizeSiteOrigin(siteOrigin, getPublicSiteOrigin());
  const slug = sanitizeSlug(property.slug, property.id);
  return `${origin}/property/${slug}`;
}

export function buildWhatsAppInquiryUrl(
  property: Property,
  currency: CurrencyCode,
  siteOrigin?: string
): string {
  const priceText = formatPropertyPrice(property, currency);
  const listingUrl = buildPropertyCanonicalUrl(property, siteOrigin);
  const message = `Hello Pamaker Homes, I'm interested in ${property.title} (Ref: ${property.refCode}) in ${property.locationNode} listed at ${priceText}. Link: ${listingUrl} — Is it available for viewing?`;
  return `https://wa.me/${sanitizeWhatsappNumber(property.agentWhatsapp)}?text=${encodeURIComponent(
    message
  )}`;
}

export function buildBatchShortlistWhatsAppUrl(
  properties: Property[],
  currency: CurrencyCode,
  deskWhatsapp: string,
  siteOrigin?: string
): string {
  const lines = properties.map(
    (p) =>
      `- ${p.title} (Ref: ${p.refCode} · ${p.locationNode} · ${formatPropertyPrice(
        p,
        currency
      )} · ${buildPropertyCanonicalUrl(p, siteOrigin)})`
  );
  const message = `Hello Pamaker Homes, I saved these properties and would like to arrange viewings:\n${lines.join(
    '\n'
  )}`;
  return `https://wa.me/${sanitizeWhatsappNumber(deskWhatsapp)}?text=${encodeURIComponent(
    message
  )}`;
}

export function buildBookingWhatsAppUrl(params: {
  property: Property | null;
  currency: CurrencyCode;
  deskWhatsapp: string;
  bookingRef: string;
  fullName: string;
  preferredDate: string;
  tourMode: 'in_person' | 'live_video';
  siteOrigin?: string;
}): string {
  const recipient = sanitizeWhatsappNumber(
    params.property?.agentWhatsapp ?? params.deskWhatsapp
  );
  const targetText = params.property
    ? `${params.property.title} (Ref: ${params.property.refCode}, ${formatPropertyPrice(
        params.property,
        params.currency
      )}, ${buildPropertyCanonicalUrl(params.property, params.siteOrigin)})`
    : 'a curated Nairobi property tour';
  const modeLabel =
    params.tourMode === 'live_video' ? 'Live Video Tour' : 'In-Person Viewing';
  const message = `Hello Pamaker Homes, I just logged viewing booking ${params.bookingRef} (${modeLabel}) for ${params.preferredDate} on ${targetText}. Name: ${params.fullName}.`;
  return `https://wa.me/${recipient}?text=${encodeURIComponent(message)}`;
}

export function buildViewingCalendarUrl(params: {
  property: Property | null;
  preferredDate: string;
  tourMode: 'in_person' | 'live_video';
  bookingRef: string;
}): string {
  const compactDate = params.preferredDate.replace(/-/g, '');
  const title = params.property
    ? `Pamaker Homes Viewing: ${params.property.refCode} (${params.property.locationNode})`
    : `Pamaker Homes Curated Property Viewing (${params.bookingRef})`;
  const modeText =
    params.tourMode === 'live_video' ? 'Live Video Tour' : 'In-Person Viewing';
  const details = params.property
    ? `${modeText} — ${params.property.title} (${params.property.refCode}). Booking Ref: ${params.bookingRef}. Link: ${buildPropertyCanonicalUrl(params.property)}`
    : `${modeText} coordinated by Pamaker Homes & Properties Kenya (Booking Ref: ${params.bookingRef}). Zero viewing fees.`;
  const location = params.property
    ? `${params.property.locationNode}, ${params.property.county}, Kenya`
    : 'Nairobi, Kenya';

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    title
  )}&dates=${compactDate}T070000Z/${compactDate}T080000Z&details=${encodeURIComponent(
    details
  )}&location=${encodeURIComponent(location)}`;
}

export function buildSharePinWhatsAppUrl(
  property: Property,
  siteOrigin?: string
): string {
  const pinUrl = buildGoogleMapsDirectionsUrl(property);
  const listingUrl = buildPropertyCanonicalUrl(property, siteOrigin);
  const precisionNote =
    property.locationPrecision === 'approximate_radius'
      ? 'Meeting Zone Pin (400m privacy radius — exact gate pin shared upon booking)'
      : 'Exact Property Pin';
  const message = `${property.title} (${property.refCode}) — ${property.locationNode}\n${precisionNote}\nDirections: ${property.lastMileDirections}\nListing: ${listingUrl}\nGoogle Maps: ${pinUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function buildGoogleMapsDirectionsUrl(property: Property): string {
  const safeLat =
    Number.isFinite(property.lat) && property.lat >= -90 && property.lat <= 90
      ? property.lat
      : SITE_CONFIG.officeLat;
  const safeLng =
    Number.isFinite(property.lng) && property.lng >= -180 && property.lng <= 180
      ? property.lng
      : SITE_CONFIG.officeLng;
  return `https://www.google.com/maps/dir/?api=1&destination=${safeLat},${safeLng}&travelmode=driving`;
}

export type HeroQuickIntent =
  | 'all'
  | 'sale'
  | 'rent'
  | 'short-stay'
  | 'apartments'
  | 'penthouses'
  | 'villas'
  | 'land'
  | 'offices'
  | 'warehouses';

export function deriveHeroIntentFromFilters(
  filters: SearchFilters
): HeroQuickIntent {
  if (filters.category === 'apartments') return 'apartments';
  if (filters.category === 'penthouses') return 'penthouses';
  if (filters.category === 'villas') return 'villas';
  if (filters.category === 'land') return 'land';
  if (filters.category === 'offices') return 'offices';
  if (filters.category === 'warehouses') return 'warehouses';
  if (filters.category === 'short-stay' || filters.purpose === 'short-stay') {
    return 'short-stay';
  }
  if (filters.purpose === 'sale') return 'sale';
  if (filters.purpose === 'rent') return 'rent';
  return 'all';
}

export function applyHeroQuickSearch(
  base: SearchFilters,
  params: {
    intent: HeroQuickIntent;
    query?: string;
    locationNode: string;
    minBedrooms?: number | null;
  }
): SearchFilters {
  const next: SearchFilters = {
    ...DEFAULT_FILTERS,
    query: params.query !== undefined ? params.query.trim() : base.query,
    locationNodes: params.locationNode ? [params.locationNode] : [],
    minBedrooms: params.minBedrooms ?? null,
  };

  switch (params.intent) {
    case 'sale':
      next.purpose = 'sale';
      break;
    case 'rent':
      next.purpose = 'rent';
      break;
    case 'short-stay':
      next.purpose = 'short-stay';
      next.category = 'short-stay';
      break;
    case 'apartments':
      next.category = 'apartments';
      break;
    case 'penthouses':
      next.category = 'penthouses';
      break;
    case 'villas':
      next.category = 'villas';
      break;
    case 'land':
      next.category = 'land';
      break;
    case 'offices':
      next.category = 'offices';
      break;
    case 'warehouses':
      next.category = 'warehouses';
      break;
    case 'all':
    default:
      next.purpose = 'all';
      break;
  }

  return next;
}

export function computeVerticalCounts(
  properties: Property[]
): Record<Exclude<PropertyCategory, 'all'>, number> {
  return {
    apartments: properties.filter((p) => p.category === 'apartments').length,
    penthouses: properties.filter((p) => p.category === 'penthouses').length,
    villas: properties.filter((p) => p.category === 'villas').length,
    'short-stay': properties.filter((p) => p.category === 'short-stay').length,
    land: properties.filter((p) => p.category === 'land').length,
    offices: properties.filter((p) => p.category === 'offices').length,
    warehouses: properties.filter((p) => p.category === 'warehouses').length,
  };
}

export function computeNodeInventoryStats(
  properties: Property[],
  nodeName: string
): { count: number; categories: string[] } {
  const matching = properties.filter((p) => p.locationNode === nodeName);
  const categories = Array.from(new Set(matching.map((p) => p.category)));
  return { count: matching.length, categories };
}

export function buildAgencyJsonLd(params: {
  brandName: string;
  officeAddress: string;
  phone: string;
  ratingValue: string;
  reviewCount: number;
  faqs: FaqItem[];
}): string {
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RealEstateAgent',
        name: params.brandName,
        telephone: params.phone,
        priceRange: 'KES 80,000 - KES 150,000,000',
        address: {
          '@type': 'PostalAddress',
          streetAddress: params.officeAddress,
          addressLocality: 'Nairobi',
          addressRegion: 'Nairobi County',
          postalCode: '00100',
          addressCountry: 'KE',
        },
        areaServed: ['Nairobi', 'Kiambu', 'Kajiado'],
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: params.ratingValue,
          reviewCount: String(params.reviewCount),
          bestRating: '5',
          worstRating: '1',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: params.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      },
    ],
  };
  return escapeJsonForHtmlScript(JSON.stringify(graph));
}
