export type ListingPurpose = 'all' | 'sale' | 'rent' | 'lease';

export type PropertyCategory =
  | 'all'
  | 'house'
  | 'apartment'
  | 'office'
  | 'warehouse'
  | 'land';

export type CurrencyCode = 'KES' | 'USD';

export type ViewMode = 'split' | 'grid' | 'map';

export type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'size_desc';

export type PricingBasis = 'total' | 'per_month' | 'per_sqft_month' | 'per_acre';

export type LocationPrecision = 'exact' | 'approximate_radius';

export interface NearbyLandmark {
  name: string;
  driveMinutes: number;
  distanceKm: number;
}

export interface PropertyGalleryImage {
  url: string;
  caption: string;
}

export interface Property {
  id: string;
  refCode: string;
  slug: string;
  title: string;
  description: string;
  purpose: Exclude<ListingPurpose, 'all'>;
  category: Exclude<PropertyCategory, 'all'>;
  statusLabel?: string;
  verifiedTitle: boolean;
  priceKes: number;
  priceUsd: number;
  pricingBasis: PricingBasis;
  serviceChargeKes?: number;
  serviceChargeNote?: string;
  vatApplicable?: boolean;
  depositMonths?: number;
  leaseTermYears?: number;
  locationNode: string;
  county: string;
  landmarkSummary: string;
  lastMileDirections: string;
  lat: number;
  lng: number;
  locationPrecision: LocationPrecision;
  roadAccess: string;
  imageUrl: string;
  images: PropertyGalleryImage[];
  photoCount: number;
  // Adaptive category specs
  bedrooms?: number;
  bathrooms?: number;
  hasDsq?: boolean;
  furnished?: boolean;
  offPlan?: boolean;
  paymentPlan?: string;
  floorAreaSqft?: number;
  landAcres?: number;
  plotDimensions?: string;
  tenure?: 'Freehold' | '99-yr Leasehold';
  zoning?: string;
  eaveHeightM?: number;
  threePhasePower?: boolean;
  powerKva?: number;
  truckAccess40ft?: boolean;
  mezzanineOffice?: boolean;
  loadingBays?: number;
  parkingBays?: number;
  grade?: 'A' | 'B' | 'C';
  borehole?: boolean;
  backupGenerator?: boolean;
  amenities: string[];
  agentName: string;
  agentTitle: string;
  agentEarbNo: string;
  agentWhatsapp: string;
  nearbyLandmarks: NearbyLandmark[];
  publishedAt: string;
}

export interface LandmarkAnchor {
  id: string;
  name: string;
  kind: 'airport' | 'logistics' | 'mall' | 'hospital' | 'expressway';
  lat: number;
  lng: number;
}

export interface SearchFilters {
  query: string;
  purpose: ListingPurpose;
  category: PropertyCategory;
  locationNodes: string[];
  minPriceKes: number | null;
  maxPriceKes: number | null;
  minBedrooms: number | null;
  minSqft: number | null;
  minAcres: number | null;
  hasDsq: boolean;
  threePhasePower: boolean;
  truckAccess40ft: boolean;
  borehole: boolean;
  backupGenerator: boolean;
  readyTitleOnly: boolean;
  offPlanOnly: boolean;
}

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface ViewingBookingPayload {
  propertyId: string | null;
  fullName: string;
  phone: string;
  email: string;
  tourMode: 'in_person' | 'live_video';
  preferredDate: string;
  notes: string;
}

export interface LocationHub {
  id: string;
  name: string;
  slug: string;
  county: string;
  nodeType: string;
  benchmarkRate: string;
  bestFor: string;
  arterialRoad: string;
  anchorLandmark: string;
  pinPercentX: number;
  pinPercentY: number;
  editorialOverview: string;
  highlights: string[];
}

export interface GoogleReviewItem {
  id: string;
  authorName: string;
  authorRole: string;
  locationOrOrigin: string;
  rating: number;
  transactionTag: string;
  dealAttribution: string;
  vertical: 'residential' | 'commercial' | 'diaspora';
  relativeTime: string;
  text: string;
}

export interface MarketGuide {
  id: string;
  slug: string;
  category: string;
  readTime: string;
  publishedAt: string;
  lastUpdated: string;
  methodologyNote: string;
  deepLinkPath: string;
  deepLinkLabel: string;
  title: string;
  summary: string;
  directAnswer: string;
  keyTakeaways: string[];
  tableTitle: string;
  tableHeaders: string[];
  tableRows: string[][];
}

export type AppPage = 'properties' | 'locations' | 'services' | 'reviews' | 'guides';

export interface FaqItem {
  id: string;
  category: 'buying' | 'renting' | 'commercial' | 'diaspora';
  pages: AppPage[];
  question: string;
  answer: string;
}

export interface AgencyServiceItem {
  number: string;
  title: string;
  summary: string;
  deliverables: string[];
  outcomeStat: string;
  ctaLabel: string;
  ctaKind: 'list' | 'booking';
}
