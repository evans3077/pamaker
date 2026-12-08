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
    path: '/villas/runda',
    category: 'villas',
    locationNode: 'Runda',
    seoTitle: 'Runda Luxury Villas & Gated Estates for Sale — Pamaker Homes',
    seoDescription:
      'Browse verified Runda luxury villas with DSQ, indoor private lifts, fitted + dirty kitchens, and gated security with zero viewing fees.',
    eyebrow: 'Runda Diplomatic Zone · Nairobi',
    heading: 'Runda Luxury Villas & Gated Diplomatic Estates',
    summary:
      'Signature 4-bedroom luxury villas in gated Runda courts with indoor lifts, DSQs, private gardens, and quick access to UN Gigiri and Village Market.',
    benchmarkNote: 'Sale KES 150M – 165M · Gated Community · DSQ & Indoor Lift',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'villas',
      locationNodes: ['Runda'],
    },
  },
  {
    path: '/villas/westlands',
    category: 'villas',
    locationNode: 'Westlands',
    seoTitle: 'Peponi Road & Westlands Architectural Luxury Villas — Pamaker Homes',
    seoDescription:
      'Explore exclusive Peponi Road and Westlands luxury villas for sale and rent inside private gated enclaves with DSQ, private gym, and landscaped gardens.',
    eyebrow: 'Peponi Road & Westlands Enclave · Nairobi',
    heading: 'Peponi Road & Westlands Luxury Villas',
    summary:
      'Architectural 4- to 6-bedroom villas along Peponi Road featuring multi-level layouts, dual kitchens, private gyms, and 2.5-acre gated enclaves.',
    benchmarkNote: 'Sale KES 145M · Rent USD 3,500/mo · Peponi Road Enclave',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'villas',
      locationNodes: ['Westlands'],
    },
  },
  {
    path: '/penthouses/general-mathenge',
    category: 'penthouses',
    locationNode: 'General Mathenge',
    seoTitle: 'General Mathenge Forest-Facing Luxury Penthouses — Pamaker Homes',
    seoDescription:
      'Tour 5-bedroom forest-facing penthouses in General Mathenge with German kitchens, heated infinity pools, spa, sauna, and private lift access.',
    eyebrow: 'General Mathenge Skyline · Nairobi',
    heading: 'General Mathenge Forest-Facing Luxury Penthouses',
    summary:
      'Low-density 3-acre residential sanctuary featuring 5-bedroom penthouses with mahogany floors, heated infinity pools, wellness spa, and 24/7 CCTV.',
    benchmarkNote: 'Rent USD 6,500/mo · 5 Bed All En-Suite · Forest Views',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'penthouses',
      locationNodes: ['General Mathenge'],
    },
  },
  {
    path: '/apartments/kilimani',
    category: 'apartments',
    locationNode: 'Kilimani',
    seoTitle: 'Kilimani Apartments near Yaya Centre & French School — Pamaker Homes',
    seoDescription:
      'Compare verified 2-bedroom master en-suite apartments in Kilimani near Yaya Centre and the French School with lifts and full backup power.',
    eyebrow: 'Kilimani Residential Corridor · Nairobi',
    heading: 'Kilimani Apartments near Yaya Centre',
    summary:
      'Convenient modern apartments near Yaya Centre and the French School with open-plan kitchens, high-speed lifts, and full backup generators.',
    benchmarkNote: 'Rent KES 75K – 80K/mo · Near Yaya Centre & French School',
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
    seoTitle: 'Kileleshwa 3 to 5-Bedroom Apartments + DSQ — Pamaker Homes',
    seoDescription:
      'Discover spacious 3-, 4-, and 5-bedroom all-en-suite apartments with DSQ in Kileleshwa near Valley Arcade and Kasuku Centre.',
    eyebrow: 'Kileleshwa Residential Hub · Nairobi',
    heading: 'Kileleshwa All-En-Suite Apartments + DSQ',
    summary:
      'Spacious low-density residences near Valley Arcade and Kasuku Centre featuring closed fitted kitchens, swimming pools, gyms, and borehole water.',
    benchmarkNote: 'Rent KES 150K – 250K/mo · All En-Suite + DSQ',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'apartments',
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
