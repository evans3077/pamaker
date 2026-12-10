import { CurrencyCode } from '../types/property';
import { sanitizeSiteOrigin } from '../utils/urlSecurity';

export type SiteThemePresetId =
  | 'pamaker-forest'
  | 'nairobi-corporate'
  | 'lavington-ivory';

export interface SiteThemePreset {
  id: SiteThemePresetId;
  label: string;
  canvasBg: string;
  brandHex: string;
  brandHoverHex: string;
  accentHex: string;
  inkHex: string;
}

export interface AdvisoryDesk {
  title: string;
  phone: string;
  whatsapp: string;
  focus: string;
}

export interface SocialLinks {
  instagram: string;
  threads: string;
  facebook: string;
  tiktok: string;
}

export interface SiteConfig {
  brandName: string;
  legalName: string;
  socialHandle: string;
  tagline: string;
  credentialsBadge: string;
  policyBadge: string;
  defaultCurrency: CurrencyCode;
  kesPerUsd: number;
  responseSlaMinutes: number;
  responseSlaText: string;
  officeAddress: string;
  officeLat: number;
  officeLng: number;
  localPhone: string;
  localWhatsapp: string;
  diasporaPhone: string;
  diasporaWhatsapp: string;
  socialLinks: SocialLinks;
  activeThemePreset: SiteThemePresetId;
  siteOrigin: string;
  advisoryDesks: AdvisoryDesk[];
}

export const SITE_THEME_PRESETS: Record<SiteThemePresetId, SiteThemePreset> = {
  'pamaker-forest': {
    id: 'pamaker-forest',
    label: 'Pamaker Forest & Gold (Deep Forest Green & Metallic Gold)',
    canvasBg: '#FAF9F6',
    brandHex: '#1B5E3A',
    brandHoverHex: '#14452B',
    accentHex: '#C89B3C',
    inkHex: '#141517',
  },
  'nairobi-corporate': {
    id: 'nairobi-corporate',
    label: 'Nairobi Corporate (Slate Stone & Deep Forest)',
    canvasBg: '#F7F8FA',
    brandHex: '#14452B',
    brandHoverHex: '#0E311E',
    accentHex: '#C89B3C',
    inkHex: '#111827',
  },
  'lavington-ivory': {
    id: 'lavington-ivory',
    label: 'Lavington Ivory (Warm Sand & Deep Pine)',
    canvasBg: '#FBF9F5',
    brandHex: '#134E4A',
    brandHoverHex: '#0F3D3A',
    accentHex: '#C89B3C',
    inkHex: '#1C1917',
  },
};

export const SITE_CONFIG: SiteConfig = {
  brandName: 'Pamaker Homes',
  legalName: 'Pamaker Homes & Properties Kenya',
  socialHandle: '@pamaker_ke',
  tagline:
    "Guiding clients with strategic insights in property investment opportunities across Nairobi's premier residential neighborhoods.",
  credentialsBadge:
    'Trusted Nairobi Real Estate & Property Investment Advisory · 19.5K+ Community · 18,700+ Properties Marketed',
  policyBadge: 'No Viewing Fees · Nairobi, Kenya',
  defaultCurrency: 'KES',
  kesPerUsd: 129,
  responseSlaMinutes: 14,
  responseSlaText: 'within 14 minutes during business hours (EAT)',
  officeAddress: 'Westside Residency, Muringa Rd, Kilimani, Nairobi',
  officeLat: -1.2921,
  officeLng: 36.7834,
  localPhone: '+254 712 942 742',
  localWhatsapp: '254712942742',
  diasporaPhone: '+254 785 396 824',
  diasporaWhatsapp: '254785396824',
  socialLinks: {
    instagram: 'https://www.instagram.com/pamaker_ke/',
    threads: 'https://www.threads.net/@pamaker_ke',
    facebook: 'https://web.facebook.com/pamakerke',
    tiktok: 'https://www.tiktok.com/@pamaker_ke',
  },
  activeThemePreset: 'pamaker-forest',
  siteOrigin: 'https://pamakerhomes.co.ke',
  advisoryDesks: [
    {
      title: 'Primary Viewing & WhatsApp Desk',
      phone: '+254 712 942 742',
      whatsapp: '254712942742',
      focus: 'Nairobi Residential Sales, Rentals & Private Viewings',
    },
    {
      title: 'Secondary Investment & Diaspora Desk',
      phone: '+254 785 396 824',
      whatsapp: '254785396824',
      focus: 'Strategic Property Investment & Diaspora Advisory',
    },
  ],
};

export function getActiveThemeTokens(
  presetId: SiteThemePresetId = SITE_CONFIG.activeThemePreset
): SiteThemePreset {
  return SITE_THEME_PRESETS[presetId] ?? SITE_THEME_PRESETS['pamaker-forest'];
}

export function getPublicSiteOrigin(): string {
  const envOrigin = (
    import.meta as unknown as { env?: Record<string, string | undefined> }
  )?.env?.VITE_PUBLIC_SITE_ORIGIN?.trim();
  return sanitizeSiteOrigin(envOrigin, SITE_CONFIG.siteOrigin);
}

export function buildPublicPageUrl(
  pathname = '/',
  search = '',
  origin = getPublicSiteOrigin()
): string {
  const cleanOrigin = sanitizeSiteOrigin(origin, getPublicSiteOrigin());
  const cleanPath = pathname
    ? pathname.startsWith('/')
      ? pathname
      : `/${pathname}`
    : '/';
  const normalizedSearch = search
    ? search.startsWith('?')
      ? search
      : `?${search}`
    : '';
  return `${cleanOrigin}${cleanPath}${normalizedSearch}`;
}

export function getCanonicalCurrentUrl(
  fallbackPath = '/',
  fallbackSearch = ''
): string {
  if (typeof window !== 'undefined' && window.location) {
    return buildPublicPageUrl(
      window.location.pathname || fallbackPath,
      window.location.search || fallbackSearch
    );
  }
  return buildPublicPageUrl(fallbackPath, fallbackSearch);
}
