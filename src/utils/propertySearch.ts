import {
  CurrencyCode,
  FaqItem,
  MapBounds,
  Property,
  PropertyCategory,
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
  return calculateCommercialSpaceEstimate({
    sqft: property.floorAreaSqft,
    rateKesPerSqft: property.priceKes,
    serviceChargePerSqft: property.serviceChargeKes ?? 0,
    vatApplicable: Boolean(property.vatApplicable),
    depositMonths: property.depositMonths ?? 3,
  });
}

export function calculateCommercialSpaceEstimate(params: {
  sqft: number;
  rateKesPerSqft: number;
  serviceChargePerSqft: number;
  vatApplicable: boolean;
  depositMonths?: number;
  annualEscalationPct?: number;
}): {
  baseRent: number;
  serviceCharge: number;
  vat: number;
  totalMonthly: number;
  depositRequired: number;
  totalMoveInOutlay: number;
  year2Monthly: number;
} {
  const safeSqft = Math.max(0, params.sqft);
  const baseRent = Math.round(params.rateKesPerSqft * safeSqft);
  const serviceCharge = Math.round(params.serviceChargePerSqft * safeSqft);
  const subtotal = baseRent + serviceCharge;
  const vat = params.vatApplicable ? Math.round(subtotal * 0.16) : 0;
  const totalMonthly = subtotal + vat;
  const depositMonths = params.depositMonths ?? 3;
  const depositRequired = totalMonthly * depositMonths;
  const totalMoveInOutlay = totalMonthly + depositRequired;
  const escalation = Math.max(0, params.annualEscalationPct ?? 7.5);
  const year2Monthly = Math.round(totalMonthly * (1 + escalation / 100));

  return {
    baseRent,
    serviceCharge,
    vat,
    totalMonthly,
    depositRequired,
    totalMoveInOutlay,
    year2Monthly,
  };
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

export function sanitizeWhatsappNumber(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (/^0[17]\d{8}$/.test(digits)) {
    return `254${digits.slice(1)}`;
  }
  return digits;
}

export function buildPropertyCanonicalUrl(
  property: Property,
  siteOrigin?: string
): string {
  const origin =
    siteOrigin ??
    (typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://savannaestates.co.ke');
  return `${origin.replace(/\/$/, '')}/property/${property.slug}`;
}

export function buildWhatsAppInquiryUrl(
  property: Property,
  currency: CurrencyCode,
  siteOrigin?: string
): string {
  const priceText = formatPropertyPrice(property, currency);
  const listingUrl = buildPropertyCanonicalUrl(property, siteOrigin);
  const message = `Hello ${property.agentName}, I'm interested in ${property.title} (Ref: ${property.refCode}) in ${property.locationNode} listed at ${priceText}. Link: ${listingUrl} — Is it available for viewing?`;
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
  const message = `Hello Savanna Estates, I saved these properties and would like to arrange viewings:\n${lines.join(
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
    : 'a curated Kenyan property tour';
  const modeLabel =
    params.tourMode === 'live_video' ? 'Live Video Tour' : 'In-Person Viewing';
  const message = `Hello${
    params.property ? ` ${params.property.agentName}` : ' Savanna Estates'
  }, I just logged viewing booking ${params.bookingRef} (${modeLabel}) for ${params.preferredDate} on ${targetText}. Name: ${params.fullName}.`;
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
    ? `Savanna Estates Viewing: ${params.property.refCode} (${params.property.locationNode})`
    : `Savanna Estates Curated Property Viewing (${params.bookingRef})`;
  const modeText =
    params.tourMode === 'live_video' ? 'Live Video Tour' : 'In-Person Viewing';
  const details = params.property
    ? `${modeText} — ${params.property.title} (${params.property.refCode}). Booking Ref: ${params.bookingRef}. Advisor: ${params.property.agentName} (${params.property.agentEarbNo}). Link: ${buildPropertyCanonicalUrl(params.property)}`
    : `${modeText} coordinated by Savanna Estates (Booking Ref: ${params.bookingRef}). Zero viewing fees.`;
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
  return `https://www.google.com/maps/dir/?api=1&destination=${property.lat},${property.lng}&travelmode=driving`;
}

export type HeroQuickIntent =
  | 'all'
  | 'sale'
  | 'rent'
  | 'office'
  | 'warehouse'
  | 'land';

export function deriveHeroIntentFromFilters(
  filters: SearchFilters
): HeroQuickIntent {
  if (filters.category === 'office') return 'office';
  if (filters.category === 'warehouse') return 'warehouse';
  if (filters.category === 'land') return 'land';
  if (filters.purpose === 'sale') return 'sale';
  if (filters.purpose === 'rent' || filters.purpose === 'lease') return 'rent';
  return 'all';
}

export function applyHeroQuickSearch(
  base: SearchFilters,
  params: {
    intent: HeroQuickIntent;
    query?: string;
    locationNode: string;
    minBedrooms?: number | null;
    minSqft?: number | null;
    minAcres?: number | null;
  }
): SearchFilters {
  const next: SearchFilters = {
    ...DEFAULT_FILTERS,
    query: params.query !== undefined ? params.query.trim() : base.query,
    locationNodes: params.locationNode ? [params.locationNode] : [],
    minBedrooms: params.minBedrooms ?? null,
    minSqft: params.minSqft ?? null,
    minAcres: params.minAcres ?? null,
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
      next.purpose = 'all';
      break;
  }

  return next;
}

export function computeVerticalCounts(
  properties: Property[]
): Record<Exclude<PropertyCategory, 'all'>, number> {
  return {
    house: properties.filter((p) => p.category === 'house').length,
    apartment: properties.filter((p) => p.category === 'apartment').length,
    office: properties.filter((p) => p.category === 'office').length,
    warehouse: properties.filter((p) => p.category === 'warehouse').length,
    land: properties.filter((p) => p.category === 'land').length,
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
        priceRange: 'KES 45,000 - KES 145,000,000',
        address: {
          '@type': 'PostalAddress',
          streetAddress: params.officeAddress,
          addressLocality: 'Nairobi',
          addressRegion: 'Nairobi County',
          postalCode: '00100',
          addressCountry: 'KE',
        },
        areaServed: ['Nairobi', 'Kiambu', 'Mombasa', 'Kwale', 'Kajiado'],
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
  return JSON.stringify(graph);
}
