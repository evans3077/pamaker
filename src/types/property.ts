export type CurrencyCode = 'KES' | 'USD';

export type ListingPurpose = 'all' | 'sale' | 'rent' | 'short-stay';

export type PropertyCategory =
  | 'all'
  | 'apartments'
  | 'penthouses'
  | 'villas'
  | 'short-stay'
  | 'land'
  | 'offices'
  | 'warehouses';

export type LocationPrecision = 'exact' | 'approximate_radius';

export type PricingBasis = 'total' | 'per_month' | 'per_night';

export type AppPage =
  | 'properties'
  | 'locations'
  | 'guides'
  | 'services'
  | 'reviews'
  | 'admin';

export type ViewMode = 'split' | 'grid' | 'map';

export interface NearbyLandmark {
  name: string;
  driveMinutes: number;
  distanceKm: number;
}

export interface PropertyImageItem {
  url: string;
  caption: string;
}

export type PropertyGalleryImage = PropertyImageItem;

export interface SiblingUnitOption {
  refCode: string;
  label: string;
  slug: string;
  priceDisplay: string;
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
  primaryCurrency?: CurrencyCode;
  pricingBasis: PricingBasis;
  serviceChargeNote?: string;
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
  images: PropertyImageItem[];
  photoCount: number;
  bedrooms?: number;
  bathrooms?: number;
  allEnsuite?: boolean;
  dsq?: boolean;
  furnished?: boolean;
  offPlan?: boolean;
  paymentPlan?: string;
  floorAreaSqft?: number;
  landAcres?: number;
  plotDimensions?: string;
  tenure?: string;
  zoning?: string;
  parkingBays?: number;
  borehole?: boolean;
  backupGenerator?: boolean;
  swimmingPool?: boolean;
  gym?: boolean;
  lift?: boolean;
  gatedCommunity?: boolean;
  amenities: string[];
  siblingUnits?: SiblingUnitOption[];
  sourceFolder?: string;
  agentName: string;
  agentTitle: string;
  agentCredential: string;
  agentWhatsapp: string;
  nearbyLandmarks: NearbyLandmark[];
  publishedAt: string;
}

export interface SearchFilters {
  query: string;
  purpose: ListingPurpose;
  category: PropertyCategory;
  locationNodes: string[];
  minPriceKes: number | null;
  maxPriceKes: number | null;
  minBedrooms: number | null;
  allEnsuite: boolean;
  dsq: boolean;
  backupGenerator: boolean;
  borehole: boolean;
  swimmingPool: boolean;
  gym: boolean;
  lift: boolean;
  gatedCommunity: boolean;
  readyTitleOnly: boolean;
  offPlanOnly: boolean;
}

export type SortOption =
  | 'newest'
  | 'price_asc'
  | 'price_desc'
  | 'size_desc';

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface LandmarkAnchor {
  id: string;
  name: string;
  kind: 'mall' | 'hospital' | 'diplomatic' | 'lifestyle';
  lat: number;
  lng: number;
}

export interface LocationHub {
  id: string;
  name: string;
  county: string;
  nodeType: string;
  benchmarkRate: string;
  editorialOverview: string;
  bestFor: string;
  anchorLandmark: string;
  arterialRoad: string;
  pinPercentX: number;
  pinPercentY: number;
  highlights: string[];
}

export interface AgencyServiceItem {
  number: string;
  title: string;
  summary: string;
  deliverables: string[];
  outcomeStat: string;
  ctaLabel: string;
  ctaKind: 'booking' | 'list';
}

export interface GoogleReviewItem {
  id: string;
  authorName: string;
  authorRole: string;
  locationOrOrigin: string;
  rating: number;
  transactionTag: string;
  dealAttribution: string;
  vertical: 'residential' | 'investment' | 'diaspora';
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

export interface FaqItem {
  id: string;
  category: 'buying' | 'renting' | 'short-stay' | 'diaspora';
  pages: AppPage[];
  question: string;
  answer: string;
}
