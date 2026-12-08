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
    seoTitle: 'Karen Luxury Villas & 4.5-Acre Estates — Pamaker Homes',
    seoDescription:
      'Browse verified Karen villas on Bogani Road, Warai South Road, Milima Road (Hardy), and near Light Academy with zero viewing fees.',
    eyebrow: 'Karen Freehold Sanctuary · Nairobi',
    heading: 'Karen Luxury Villas & Multi-Acre Estates',
    summary:
      'Signature half-acre to 4.5-acre freehold estates and 5-bedroom villas with private swimming pools across Bogani Road, Hardy, Warai South, and Light Academy.',
    benchmarkNote: 'Sale KES 110M – 540M · Rent KES 550K/mo · Freehold',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'villas',
      locationNodes: ['Karen'],
    },
  },
  {
    path: '/villas/old-kitisuru',
    category: 'villas',
    locationNode: 'Old Kitisuru',
    seoTitle: 'Old Kitisuru Diplomatic Villas for Rent — Pamaker Homes',
    seoDescription:
      'Explore exclusive 4-bedroom all-ensuite diplomatic villas in Old Kitisuru inside a 2-villa private compound with 2 DSQs and landscaped gardens.',
    eyebrow: 'Old Kitisuru Diplomatic Enclave · Nairobi',
    heading: 'Old Kitisuru Diplomatic Villas',
    summary:
      'Contemporary flat-roof 4-bedroom all-ensuite villas in an intimate two-villa compound featuring integrated home audio, 2 DSQs, CCTV, and manicured gardens.',
    benchmarkNote: 'Rent USD 5,500/mo · Compound of 2 Villas · 2 DSQs',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'villas',
      locationNodes: ['Old Kitisuru'],
    },
  },
  {
    path: '/apartments/westlands',
    category: 'apartments',
    locationNode: 'Westlands',
    seoTitle: 'Westlands Luxury & Off-Plan Apartments — Pamaker Homes',
    seoDescription:
      'Compare GTC Residences furnished executive suites and Rhapta Road / Verona off-plan apartments in Westlands near Sarit Centre and Westgate Mall.',
    eyebrow: 'Westlands & Rhapta Road Skyline · Nairobi',
    heading: 'Westlands Apartments & GTC Executive Suites',
    summary:
      'Curated 1- to 3-bedroom apartments along Rhapta Road, GTC Residences, and Verona Apartments near ABC Place, Sarit Centre, and Westgate Mall.',
    benchmarkNote: 'Sale KES 9.6M – 40M · GTC Furnished Rent USD 2,800/mo',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'apartments',
      locationNodes: ['Westlands'],
    },
  },
  {
    path: '/apartments/kilimani',
    category: 'apartments',
    locationNode: 'Kilimani',
    seoTitle: 'Kilimani Apartments near Yaya Centre & French School — Pamaker Homes',
    seoDescription:
      'Compare verified 1-, 2-, and 3-bedroom apartments in Kilimani near Yaya Centre and the French School for rent and sale with zero viewing fees.',
    eyebrow: 'Kilimani Residential Corridor · Nairobi',
    heading: 'Kilimani Apartments near Yaya Centre & French School',
    summary:
      'High-liquidity 1- to 3-bedroom residences near Yaya Centre and the French School with closed or open fitted kitchens, backup power, and rooftop terraces.',
    benchmarkNote: 'Rent KES 50K – 90K/mo · Sale KES 12M · Yaya & French School',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'apartments',
      locationNodes: ['Kilimani'],
    },
  },
  {
    path: '/apartments/kileleshwa',
    category: 'apartments',
    locationNode: 'Kileleshwa',
    seoTitle: 'Kileleshwa 3 & 4-Bedroom Apartments + DSQ — Pamaker Homes',
    seoDescription:
      'Discover spacious 3- and 4-bedroom apartments and 5-bedroom penthouses with DSQ in Kileleshwa featuring infinity pools, gyms, and backup generators.',
    eyebrow: 'Kileleshwa Residential Hub · Nairobi',
    heading: 'Kileleshwa Apartments & Penthouses + DSQ',
    summary:
      'Generously proportioned 3- and 4-bedroom residences plus 5-bedroom sky penthouses with DSQ, infinity pools, and modern gyms in leafy Kileleshwa.',
    benchmarkNote: 'Rent KES 120K – 150K/mo · Sale KES 29M – 57M',
    filters: {
      ...DEFAULT_FILTERS,
      locationNodes: ['Kileleshwa'],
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
  if (cleanPath === '/admin') return 'admin';
  if (cleanPath === '/properties' || cleanPath === '/') return 'properties';

  // Legacy hash URL fallback support
  const cleanHash = (hash || '').toLowerCase();
  if (cleanHash.startsWith('#/locations')) return 'locations';
  if (cleanHash.startsWith('#/guides')) return 'guides';
  if (cleanHash.startsWith('#/services')) return 'services';
  if (cleanHash.startsWith('#/reviews')) return 'reviews';
  if (cleanHash.startsWith('#/admin')) return 'admin';

  // Fallback for hash-only invocation in tests e.g. parseAppPage('#/locations')
  if (cleanPath.startsWith('#/locations')) return 'locations';
  if (cleanPath.startsWith('#/guides')) return 'guides';
  if (cleanPath.startsWith('#/services')) return 'services';
  if (cleanPath.startsWith('#/reviews')) return 'reviews';
  if (cleanPath.startsWith('#/admin')) return 'admin';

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
    case 'admin':
      return '/admin';
    case 'properties':
    default:
      return '/';
  }
}

export function classifyLocationSector(
  hub: LocationHub
): Exclude<LocationSectorFilter, 'all'> {
  if (
    hub.name === 'Karen' ||
    hub.name === 'Runda' ||
    hub.name === 'Ridgeways' ||
    hub.name === 'Loresho' ||
    hub.name === 'Lower Kabete' ||
    hub.name === 'Nyari South' ||
    hub.name === 'Old Kitisuru'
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
      'Compare Karen/Nyari/Old Kitisuru freehold estates, Kilimani/Kileleshwa/Westlands apartments, and commercial or land corridors.',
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
  admin: {
    eyebrow: 'Pamaker Agent Studio',
    heading: 'Listing Management Standards',
    description:
      'Internal listing parser, image curator, and live inventory export for Pamaker Homes & Properties Kenya.',
  },
};
