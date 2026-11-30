import { CurrencyCode } from '../types/property';

export type SiteThemePresetId =
  | 'savanna-heritage'
  | 'nairobi-corporate'
  | 'coastal-resort';

export interface SiteThemePreset {
  id: SiteThemePresetId;
  label: string;
  canvasBg: string;
  brandHex: string;
  accentHex: string;
  inkHex: string;
}

export interface LicensedAdvisor {
  name: string;
  role: string;
  earbNo: string;
  focus: string;
}

export interface SiteConfig {
  brandName: string;
  legalName: string;
  tagline: string;
  earbRegistrationNo: string;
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
  diasporaWhatsapp: string;
  email: string;
  activeThemePreset: SiteThemePresetId;
  licensedAdvisors: LicensedAdvisor[];
}

export const SITE_THEME_PRESETS: Record<SiteThemePresetId, SiteThemePreset> = {
  'savanna-heritage': {
    id: 'savanna-heritage',
    label: 'Savanna Heritage (Warm Ivory & Forest Green)',
    canvasBg: '#FAF9F6',
    brandHex: '#0F4C3A',
    accentHex: '#9A6B3E',
    inkHex: '#141517',
  },
  'nairobi-corporate': {
    id: 'nairobi-corporate',
    label: 'Nairobi Corporate (Slate Stone & Deep Emerald)',
    canvasBg: '#F7F8FA',
    brandHex: '#0B3A2C',
    accentHex: '#7A5C38',
    inkHex: '#111827',
  },
  'coastal-resort': {
    id: 'coastal-resort',
    label: 'Coastal Resort (Limestone & Ocean Pine)',
    canvasBg: '#FBF9F5',
    brandHex: '#134E4A',
    accentHex: '#A16207',
    inkHex: '#1C1917',
  },
};

export const SITE_CONFIG: SiteConfig = {
  brandName: 'Savanna Estates',
  legalName: 'Savanna Estates Kenya Ltd.',
  tagline:
    'Verified Kenyan residential estates, Grade-A corporate offices, industrial godowns, and serviced land with transparent KES/USD pricing.',
  earbRegistrationNo: 'EARB Reg. P/2026/0419',
  policyBadge: 'No Viewing Fees · Cap 533 Licensed',
  defaultCurrency: 'KES',
  kesPerUsd: 129,
  responseSlaMinutes: 14,
  responseSlaText: 'within 14 minutes during business hours (EAT)',
  officeAddress:
    '4th Floor, Westlands Commercial Centre, Ring Rd Westlands, Nairobi',
  officeLat: -1.2647,
  officeLng: 36.8019,
  localPhone: '+254 712 345 678',
  localWhatsapp: '254712345678',
  diasporaWhatsapp: '254722908811',
  email: 'advisory@savannaestates.co.ke',
  activeThemePreset: 'savanna-heritage',
  licensedAdvisors: [
    {
      name: 'David Kamau',
      role: 'Head of Industrial & Land',
      earbNo: 'EARB A/4182',
      focus: 'Mombasa Rd, Tatu City & Ruiru',
    },
    {
      name: 'Wanjiku Njoroge',
      role: 'Principal Residential & Diaspora',
      earbNo: 'EARB A/3910',
      focus: 'Karen, Runda, Kilimani & Coast',
    },
    {
      name: 'Brian Ochieng',
      role: 'Commercial Leasing Director',
      earbNo: 'EARB A/4405',
      focus: 'Westlands & Upper Hill Grade-A',
    },
  ],
};

export function getActiveThemeTokens(
  presetId: SiteThemePresetId = SITE_CONFIG.activeThemePreset
): SiteThemePreset {
  return SITE_THEME_PRESETS[presetId] ?? SITE_THEME_PRESETS['savanna-heritage'];
}
