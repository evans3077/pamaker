import {
  AppPage,
  FaqItem,
  LocationHub,
  PropertyCategory,
  SearchFilters,
} from '../types/property';
import { DEFAULT_FILTERS } from './propertySearch';

export type LocationSectorFilter =
  | 'all'
  | 'urban_suites'
  | 'luxury_villas'
  | 'growth_corridors';

export const APP_PAGES: { id: AppPage; label: string; path: string }[] = [
  { id: 'properties', label: 'Properties', path: '/' },
  { id: 'locations', label: 'Locations', path: '/locations' },
  { id: 'guides', label: 'Guides', path: '/guides' },
  { id: 'services', label: 'Services', path: '/services' },
  { id: 'reviews', label: 'Reviews', path: '/reviews' },
];

export interface CorridorLandingPreset {
  path: string;
  category: Exclude<PropertyCategory, 'all'>;
  locationNode: string;
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  heading: string;
  summary: string;
  benchmarkNote: string;
  filters: SearchFilters;
}

export const CORRIDOR_LANDING_PRESETS: CorridorLandingPreset[] = [
  {
    path: '/villas/karen',
    category: 'villas',
    locationNode: 'Karen',
    seoTitle: 'Karen Luxury Villas & Half-Acre Homes for Sale — Pamaker Homes',
    seoDescription:
      'Browse verified Karen freehold villas, stone-and-cedar family estates, DSQ compounds, and 400m privacy-zone listings with zero viewing fees.',
    eyebrow: 'Karen Residential Submarket · Nairobi',
    heading: 'Karen Half-Acre Villas & Freehold Estates',
    summary:
      'Signature half-acre residential compounds in Karen with borehole water, solar-hybrid backup, DSQs, and direct Southern Bypass access.',
    benchmarkNote: 'Sale KES 70M – 250M+ · Freehold 0.5+ Acre',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'villas',
      locationNodes: ['Karen'],
    },
  },
  {
    path: '/apartments/kilimani',
    category: 'apartments',
    locationNode: 'Kilimani',
    seoTitle: 'Kilimani Apartments & Furnished Suites — Pamaker Homes',
    seoDescription:
      'Compare verified 2 & 3-bedroom apartments + DSQ in Kilimani near Yaya Centre with heated pools, gyms, lifts, and full backup power.',
    eyebrow: 'Kilimani Residential Corridor · Nairobi',
    heading: 'Kilimani Apartments & Diplomatic Suites',
    summary:
      'Spacious residential apartments near Yaya Centre and Argwings Kodhek Road with all-ensuite bedrooms, resident gyms, and heated pools.',
    benchmarkNote: 'Sale KES 15M – 35M · Rent KES 90K – 185K/mo',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'apartments',
      locationNodes: ['Kilimani'],
    },
  },
  {
    path: '/penthouses/westlands',
    category: 'penthouses',
    locationNode: 'Westlands',
    seoTitle: 'Westlands Luxury Sky Penthouses & Residences — Pamaker Homes',
    seoDescription:
      'Explore Westlands duplex penthouses and high-floor apartments near Sarit Centre and Westgate with private lifts, pools, and full backup power.',
    eyebrow: 'Westlands Skyline District · Nairobi',
    heading: 'Westlands Sky Penthouses & Luxury Suites',
    summary:
      'Panoramic top-floor penthouses and executive apartments around Sarit Centre, Mwanzi Road, and Peponi border.',
    benchmarkNote: 'Penthouses KES 45M – 95M · Private Lifts & Pools',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'penthouses',
      locationNodes: ['Westlands'],
    },
  },
  {
    path: '/villas/runda',
    category: 'villas',
    locationNode: 'Runda',
    seoTitle: 'Runda Diplomatic Villas & Gated Townhouses — Pamaker Homes',
    seoDescription:
      'Discover ready-title and off-plan milestone townhouses and villas in Runda five minutes from UN Gigiri and Village Market.',
    eyebrow: 'Runda Diplomatic Zone · Nairobi',
    heading: 'Runda Diplomatic Villas & Gated Townhouses',
    summary:
      'UN Gigiri diplomatic residences featuring 24-month milestone payment plans, freehold titles, DSQs, and 24/7 gated security.',
    benchmarkNote: 'Sale KES 60M – 180M+ · 5 mins to UN Gigiri',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'villas',
      locationNodes: ['Runda'],
    },
  },
];

export function matchCorridorLandingRoute(
  pathname: string
): CorridorLandingPreset | null {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return (
    CORRIDOR_LANDING_PRESETS.find((preset) => preset.path === clean) ?? null
  );
}

export function parseAppPage(
  pathname: string,
  hash = ''
): AppPage {
  const cleanPath =
    (pathname || '/').split('?')[0].toLowerCase().replace(/\/+$/, '') || '/';

  if (cleanPath === '/locations') return 'locations';
  if (cleanPath === '/guides') return 'guides';
  if (cleanPath === '/services') return 'services';
  if (cleanPath === '/reviews') return 'reviews';
  if (cleanPath === '/properties' || cleanPath === '/') return 'properties';

  // Legacy hash URL fallback support
  const cleanHash = (hash || '').toLowerCase();
  if (cleanHash.startsWith('#/locations')) return 'locations';
  if (cleanHash.startsWith('#/guides')) return 'guides';
  if (cleanHash.startsWith('#/services')) return 'services';
  if (cleanHash.startsWith('#/reviews')) return 'reviews';

  // Fallback for hash-only invocation in tests e.g. parseAppPage('#/locations')
  if (cleanPath.startsWith('#/locations')) return 'locations';
  if (cleanPath.startsWith('#/guides')) return 'guides';
  if (cleanPath.startsWith('#/services')) return 'services';
  if (cleanPath.startsWith('#/reviews')) return 'reviews';

  return 'properties';
}

export function pageToPath(page: AppPage): string {
  switch (page) {
    case 'locations':
      return '/locations';
    case 'guides':
      return '/guides';
    case 'services':
      return '/services';
    case 'reviews':
      return '/reviews';
    case 'properties':
    default:
      return '/';
  }
}

export function classifyLocationSector(hub: LocationHub): Exclude<LocationSectorFilter, 'all'> {
  if (
    hub.name === 'Karen' ||
    hub.name === 'Runda' ||
    hub.name === 'Ridgeways' ||
    hub.name === 'Loresho' ||
    hub.name === 'Lower Kabete'
  ) {
    return 'luxury_villas';
  }
  if (hub.name === 'Kiambu Road & Kitengela') {
    return 'growth_corridors';
  }
  return 'urban_suites';
}

export function getFaqsForPage(faqs: FaqItem[], page: AppPage): FaqItem[] {
  return faqs.filter((item) => item.pages.includes(page));
}

export const FAQ_PAGE_META: Record<
  AppPage,
  { eyebrow: string; heading: string; description: string }
> = {
  properties: {
    eyebrow: 'Search & Viewing Clarity',
    heading: 'Property Search & Viewing Questions',
    description:
      'Clear answers on zero viewing fees, residential deposits, service charge inclusions, and Ardhisasa title checks.',
  },
  locations: {
    eyebrow: 'Nairobi Neighborhood Intelligence',
    heading: 'Suburb, Title & Yield Questions',
    description:
      'Compare Karen/Runda freehold estates, Kilimani/Westlands sectional apartments, and high-growth gated corridors.',
  },
  guides: {
    eyebrow: 'Kenyan Law & Benchmark FAQ',
    heading: 'Closing Costs, Titles & Yield Rules',
    description:
      'Practical answers on Stamp Duty (4% vs 2%), Sectional Titles, Airbnb utilities, and Diaspora due diligence.',
  },
  services: {
    eyebrow: 'Advisory & Diaspora Desk',
    heading: 'Mandate, Diaspora & Escrow Questions',
    description:
      'How Pamaker Homes coordinates live video walkthroughs, rental portfolio advisory, and secure advocate escrow payments.',
  },
  reviews: {
    eyebrow: 'Client Protection & Transparency',
    heading: 'Verification & Escrow Standards',
    description:
      'Every listing is checked for Ardhisasa status, borehole water, backup power, and zero viewing fees.',
  },
};
