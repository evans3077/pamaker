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

export interface Property {
  id: string;
  refCode: string;
  slug: string;
  title: string;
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
  locationNode: string;
  county: string;
  landmarkSummary: string;
  lat: number;
  lng: number;
  locationPrecision: LocationPrecision;
  roadAccess: string;
  imageUrl: string;
  photoCount: number;
  // Adaptive category specs
  bedrooms?: number;
  bathrooms?: number;
  hasDsq?: boolean;
  furnished?: boolean;
  offPlan?: boolean;
  floorAreaSqft?: number;
  landAcres?: number;
  plotDimensions?: string;
  tenure?: 'Freehold' | '99-yr Leasehold';
  eaveHeightM?: number;
  threePhasePower?: boolean;
  truckAccess40ft?: boolean;
  mezzanineOffice?: boolean;
  parkingBays?: number;
  grade?: 'A' | 'B' | 'C';
  borehole?: boolean;
  backupGenerator?: boolean;
  agentName: string;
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
