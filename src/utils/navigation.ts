import { AppPage, FaqItem, LocationHub } from '../types/property';

export const APP_PAGES: { id: AppPage; label: string; path: string }[] = [
  { id: 'properties', label: 'Properties', path: '/' },
  { id: 'locations', label: 'Locations', path: '/locations' },
  { id: 'services', label: 'Services', path: '/services' },
  { id: 'reviews', label: 'Reviews', path: '/reviews' },
  { id: 'guides', label: 'Guides', path: '/guides' },
];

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
