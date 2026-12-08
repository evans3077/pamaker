import {
  AppPage,
  FaqItem,
  LocationHub,
  PropertyCategory,
  SearchFilters,
} from '../types/property';
import { DEFAULT_FILTERS } from './propertySearch';

export const APP_PAGES: { id: AppPage; label: string; path: string }[] = [
  { id: 'properties', label: 'Properties', path: '/' },
  { id: 'locations', label: 'Locations', path: '/locations' },
  { id: 'services', label: 'Services', path: '/services' },
  { id: 'reviews', label: 'Reviews', path: '/reviews' },
  { id: 'guides', label: 'Guides', path: '/guides' },
];

export interface CorridorLandingPreset {
  path: string;
  eyebrow: string;
  heading: string;
  summary: string;
  seoTitle: string;
  seoDescription: string;
  benchmarkNote: string;
  category: Exclude<PropertyCategory, 'all'>;
  locationNode: string;
  filters: SearchFilters;
}

export const CORRIDOR_LANDING_PRESETS: CorridorLandingPreset[] = [
  {
    path: '/warehouses/mombasa-road',
    eyebrow: 'Primary Logistics Corridor · JKIA & ICD Proximity',
    heading: 'Mombasa Road Warehouses & 40ft Logistics Godowns',
    summary:
      'Compare Ardhisasa-screened godowns along A109 Mombasa Road and Cabanas with 3-phase power, container turning aprons, and transparent KES/psf + SC + 16% VAT quotes.',
    seoTitle:
      'Mombasa Road Warehouses & Godowns for Lease — Pamaker Homes & Properties Kenya',
    seoDescription:
      'Verified Grade-A logistics godowns along Mombasa Road near JKIA and ICD Embakasi with 40ft container access and transparent KES/psf pricing.',
    benchmarkNote: 'KES 42 – 52 / sq. ft. · + SC & 16% VAT · 3-Phase Power',
    category: 'warehouse',
    locationNode: 'Mombasa Road',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'warehouse',
      locationNodes: ['Mombasa Road'],
    },
  },
  {
    path: '/offices/westlands',
    eyebrow: 'Corporate & Expat Hub · Ring Rd & Expressway',
    heading: 'Westlands Grade-A Commercial Offices & Fitted Suites',
    summary:
      'Fitted and shell-and-core corporate office floors in Westlands with full backup generators, dual fibre trunks, and dedicated Nairobi Expressway ramp access.',
    seoTitle:
      'Westlands Grade-A Offices for Lease in Nairobi — Pamaker Homes & Properties Kenya',
    seoDescription:
      'Browse fitted Grade-A office floors in Westlands near Sarit Centre and Ring Road with transparent service charge, parking ratios, and 16% VAT modeling.',
    benchmarkNote: 'KES 105 – 130 / sq. ft. · + SC & 16% VAT · Dual Fibre',
    category: 'office',
    locationNode: 'Westlands',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'office',
      locationNodes: ['Westlands'],
    },
  },
  {
    path: '/villas/karen',
    eyebrow: 'Low-Density Luxury Suburb · Half-Acre+ Freehold',
    heading: 'Karen Freehold Villas & Contemporary Family Estates',
    summary:
      'Half-acre and one-acre Ardhisasa-verified residences across Bogani, Hardy, and Karen Plains with boreholes, solar backup, and 400m privacy-zone pin protection.',
    seoTitle:
      'Karen Villas & Houses for Sale in Nairobi — Pamaker Homes & Properties Kenya',
    seoDescription:
      'Explore Ardhisasa-verified 4- and 5-bedroom villas in Karen on half-acre freehold plots with zero viewing fees and KES/USD pricing.',
    benchmarkNote: 'KES 75M – 145M · Freehold Half-Acre · 400m Privacy Zone',
    category: 'house',
    locationNode: 'Karen',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'house',
      locationNodes: ['Karen'],
    },
  },
  {
    path: '/land/tatu-city',
    eyebrow: 'Kiambu Special Economic Zone · Serviced Parcels',
    heading: 'Tatu City SEZ Serviced Land, Industrial & Mixed-Use Plots',
    summary:
      'Ready-title SEZ industrial, logistics, and residential plots inside Tatu City with underground 3-phase power, tarmac spine roads, and Northern Bypass links.',
    seoTitle:
      'Tatu City SEZ Serviced Land & Plots for Sale — Pamaker Homes & Properties Kenya',
    seoDescription:
      'Buy Ardhisasa-screened commercial, SEZ industrial, and residential plots in Tatu City with tarmac access and corporate tax benefits.',
    benchmarkNote: 'SEZ Tax Benefits · Underground 3-Phase · Ready Title',
    category: 'land',
    locationNode: 'Tatu City',
    filters: {
      ...DEFAULT_FILTERS,
      category: 'land',
      locationNodes: ['Tatu City'],
    },
  },
];

export function matchCorridorLandingRoute(
  pathname: string
): CorridorLandingPreset | null {
  const normalized = pathname.trim().toLowerCase().replace(/\/+$/, '') || '/';
  return (
    CORRIDOR_LANDING_PRESETS.find((preset) => preset.path === normalized) ??
    null
  );
}

export function parseAppPage(pathnameOrHash: string): AppPage {
  const cleaned = pathnameOrHash
    .trim()
    .toLowerCase()
    .replace(/^#/, '')
    .split('?')[0]
    .replace(/^\/+/, '')
    .split('/')[0];

  if (cleaned === 'locations') return 'locations';
  if (cleaned === 'services') return 'services';
  if (cleaned === 'reviews') return 'reviews';
  if (cleaned === 'guides') return 'guides';
  return 'properties';
}

export function pageToPath(page: AppPage): string {
  const found = APP_PAGES.find((p) => p.id === page);
  return found ? found.path : '/';
}

export function getFaqsForPage(faqs: FaqItem[], page: AppPage): FaqItem[] {
  const matched = faqs.filter((item) => item.pages.includes(page));
  return matched.length > 0 ? matched : faqs;
}

export const FAQ_PAGE_META: Record<
  AppPage,
  { eyebrow: string; heading: string; description: string }
> = {
  properties: {
    eyebrow: 'Listing & Viewing Questions',
    heading: 'Questions About Searching & Viewing Properties',
    description:
      'Answers on zero-fee inspections, Ardhisasa verification, deposits, and commercial lease quotes.',
  },
  locations: {
    eyebrow: 'Kenyan Corridor & Zoning Answers',
    heading: 'Locations, Tenure & Infrastructure FAQs',
    description:
      'Guidance on Freehold vs. 99-year Leasehold corridors, coastal titles, and Nairobi logistics hubs.',
  },
  services: {
    eyebrow: 'Advisory & Management FAQs',
    heading: 'Agency Mandate & Diaspora Management Questions',
    description:
      'How EARB Cap 533 compliance, tenant screening, and remote video inspections work.',
  },
  reviews: {
    eyebrow: 'Verification & Escrow Standards',
    heading: 'Client Protection & Transaction Transparency FAQs',
    description:
      'How we protect buyer deposits, document utility capacity, and maintain verified transaction standards.',
  },
  guides: {
    eyebrow: 'Tax, Stamp Duty & Rate Benchmarks',
    heading: 'Legal, Tax & Commercial Cost Questions',
    description:
      'Clarifications on 4% vs 2% Stamp Duty, 16% commercial VAT, service charges, and closing budgets.',
  },
};

export type LocationSectorFilter =
  | 'all'
  | 'residential'
  | 'commercial'
  | 'land_coastal';

export function classifyLocationSector(
  hub: LocationHub
): Exclude<LocationSectorFilter, 'all'> {
  const normalized = `${hub.nodeType} ${hub.name}`.toLowerCase();
  if (/\b(coast|coastal|diani|nyali|growth|plots)\b/.test(normalized)) {
    return 'land_coastal';
  }
  if (
    /\b(office|financial|logistics|industrial|commercial|manufacturing|sez)\b/.test(
      normalized
    )
  ) {
    return 'commercial';
  }
  return 'residential';
}
