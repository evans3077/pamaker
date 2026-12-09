export type CurrencyCode = 'KES' | 'USD';

export type ListingStatus = 'active' | 'sold' | 'rented' | 'booked' | 'draft';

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

export interface ListingStatusTransition {
  updatedAt: string;
  reason?: string;
  bookedUntil?: string;
}

export interface Property {
  id: string;
  refCode: string;
  slug: string;
  title: string;
  description: string;
  purpose: Exclude<ListingPurpose, 'all'>;
  category: Exclude<PropertyCategory, 'all'>;
  listingStatus?: ListingStatus;
  statusTransition?: ListingStatusTransition;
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

export type PropertyListing = Property;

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

export interface CorridorConfigItem {
  path: string;
  enabled: boolean;
  category: Exclude<PropertyCategory, 'all'>;
  locationNode: string;
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  heading: string;
  summary: string;
  benchmarkNote: string;
}

export type CorridorConfig = CorridorConfigItem;

export interface HeroStripBehaviorConfig {
  autoCollapseMs: number;
  hoverGraceMs: number;
  defaultCollapsed: boolean;
  collapsedPillLabel: string;
}

export interface HeroControlConfig {
  slidePropertyIds: string[];
  eyebrowLabel: string;
  headline: string;
  summary: string;
  collapsedPillLabel: string;
  autoCollapseMs: number;
  defaultCollapsed: boolean;
  stripBehavior?: HeroStripBehaviorConfig;
}

export type HeroSectionConfig = HeroControlConfig;

export interface PriceBracketOption {
  id: string;
  label: string;
  purpose: ListingPurpose;
  minPriceKes: number | null;
  maxPriceKes: number | null;
}

export interface FilterControlConfig {
  enabledPurposes: Exclude<ListingPurpose, 'all'>[];
  enabledCategories: Exclude<PropertyCategory, 'all'>[];
  enabledNodes: string[];
  showHeroQuickFilter: boolean;
  priceBrackets?: PriceBracketOption[];
}

export type FilterSystemConfig = FilterControlConfig;

export interface CurrencyControlConfig {
  defaultCurrency: CurrencyCode;
  kesPerUsd: number;
  autoConvertFromKes: boolean;
}

export type CurrencyConfig = CurrencyControlConfig;

export interface DeskControlConfig {
  localPhone: string;
  localWhatsapp: string;
  diasporaPhone: string;
  diasporaWhatsapp: string;
  responseSlaMinutes: number;
  siteOrigin: string;
}

export type DeskContactConfig = DeskControlConfig;

export interface VisibilityRulesConfig {
  excludedStatuses: ListingStatus[];
  hideNonActiveFromHero: boolean;
  hideNonActiveFromCorridors: boolean;
  hideNonActiveFromShortlist: boolean;
  showOffMarketNoticeOnDirectSlug: boolean;
}

export interface SiteControlConfig {
  hero: HeroControlConfig;
  filters: FilterControlConfig;
  corridors: CorridorConfigItem[];
  currency: CurrencyControlConfig;
  desks: DeskControlConfig;
  visibilityRules?: VisibilityRulesConfig;
}

export type PamakerSiteConfig = SiteControlConfig;

export interface AdminStatusSummary {
  total: number;
  publiclyVisible: number;
  active: number;
  sold: number;
  rented: number;
  booked: number;
  draft: number;
}

export interface AdminSnapshot {
  version: string;
  exportedAt: string;
  siteControlConfig: PamakerSiteConfig;
  properties: PropertyListing[];
  summary: AdminStatusSummary;
}

export interface ControlValidationWarning {
  id: string;
  severity: 'warning' | 'error';
  section: 'listings' | 'hero' | 'filters' | 'currency' | 'desks';
  message: string;
}

