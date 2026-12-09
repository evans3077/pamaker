import { SITE_CONFIG } from '../config/siteConfig';
import { KENYAN_NODES } from '../data/properties';
import {
  ControlValidationWarning,
  CorridorConfigItem,
  Property,
  PropertyCategory,
  SiteControlConfig,
} from '../types/property';
import {
  CORRIDOR_LANDING_PRESETS,
  CorridorLandingPreset,
} from './navigation';
import { DEFAULT_FILTERS, sanitizeWhatsappNumber } from './propertySearch';
import { resolveListingStatus } from './propertyStorage';

const STORAGE_CONTROL_KEY = 'pamaker_site_control_v1';
const STORAGE_CONTROL_PREV_KEY = 'pamaker_site_control_prev_v1';

export const DEFAULT_HERO_SLIDE_IDS: string[] = [
  'prop-15', // PM-115 Old Kitisuru
  'prop-2', // PM-102 Karen Hardy
  'prop-11', // PM-111 Westlands Rhapta Rd
  'prop-9c', // PM-109C Kileleshwa Penthouse
  'prop-14', // PM-114 Lavington Townhouse
];

export const ALL_PROPERTY_CATEGORIES: Exclude<PropertyCategory, 'all'>[] = [
  'apartments',
  'penthouses',
  'villas',
  'short-stay',
  'land',
  'offices',
  'warehouses',
];

export function createDefaultSiteControlConfig(): SiteControlConfig {
  return {
    hero: {
      slidePropertyIds: [...DEFAULT_HERO_SLIDE_IDS],
      eyebrowLabel: 'Pamaker Homes',
      headline: 'Curated Homes, Estates, Land & Spaces Across Kenya.',
      summary:
        'Guiding homeowners, tenants, and investors across Karen, Old Kitisuru, Nyari South, Westlands, Kileleshwa, Kilimani & Lavington.',
      collapsedPillLabel: 'Pamaker Homes · Nairobi Corridors',
      autoCollapseMs: 4000,
      defaultCollapsed: false,
    },
    filters: {
      enabledPurposes: ['sale', 'rent', 'short-stay'],
      enabledCategories: [...ALL_PROPERTY_CATEGORIES],
      enabledNodes: [...KENYAN_NODES],
      showHeroQuickFilter: true,
    },
    corridors: CORRIDOR_LANDING_PRESETS.map((preset) => ({
      path: preset.path,
      enabled: true,
      category: preset.category,
      locationNode: preset.locationNode,
      seoTitle: preset.seoTitle,
      seoDescription: preset.seoDescription,
      eyebrow: preset.eyebrow,
      heading: preset.heading,
      summary: preset.summary,
      benchmarkNote: preset.benchmarkNote,
    })),
    currency: {
      defaultCurrency: SITE_CONFIG.defaultCurrency,
      kesPerUsd: SITE_CONFIG.kesPerUsd,
      autoConvertFromKes: true,
    },
    desks: {
      localPhone: SITE_CONFIG.localPhone,
      localWhatsapp: SITE_CONFIG.localWhatsapp,
      diasporaPhone: SITE_CONFIG.diasporaPhone,
      diasporaWhatsapp: SITE_CONFIG.diasporaWhatsapp,
      responseSlaMinutes: SITE_CONFIG.responseSlaMinutes,
      siteOrigin: SITE_CONFIG.siteOrigin,
    },
  };
}

export const DEFAULT_SITE_CONTROL_CONFIG: SiteControlConfig =
  createDefaultSiteControlConfig();

export function mergeWithDefaultSiteControlConfig(
  raw?: Partial<SiteControlConfig> | null
): SiteControlConfig {
  const defaults = createDefaultSiteControlConfig();
  if (!raw || typeof raw !== 'object') return defaults;

  return {
    hero: {
      ...defaults.hero,
      ...(raw.hero ?? {}),
      slidePropertyIds: Array.isArray(raw.hero?.slidePropertyIds)
        ? raw.hero.slidePropertyIds.filter((id): id is string => typeof id === 'string')
        : defaults.hero.slidePropertyIds,
      autoCollapseMs:
        typeof raw.hero?.autoCollapseMs === 'number' &&
        Number.isFinite(raw.hero.autoCollapseMs) &&
        raw.hero.autoCollapseMs >= 0
          ? raw.hero.autoCollapseMs
          : defaults.hero.autoCollapseMs,
    },
    filters: {
      ...defaults.filters,
      ...(raw.filters ?? {}),
      enabledPurposes: Array.isArray(raw.filters?.enabledPurposes)
        ? raw.filters.enabledPurposes
        : defaults.filters.enabledPurposes,
      enabledCategories: Array.isArray(raw.filters?.enabledCategories)
        ? raw.filters.enabledCategories
        : defaults.filters.enabledCategories,
      enabledNodes: Array.isArray(raw.filters?.enabledNodes)
        ? raw.filters.enabledNodes
        : defaults.filters.enabledNodes,
    },
    corridors: Array.isArray(raw.corridors) && raw.corridors.length > 0
      ? raw.corridors
      : defaults.corridors,
    currency: {
      ...defaults.currency,
      ...(raw.currency ?? {}),
      kesPerUsd:
        typeof raw.currency?.kesPerUsd === 'number' &&
        Number.isFinite(raw.currency.kesPerUsd) &&
        raw.currency.kesPerUsd > 0
          ? raw.currency.kesPerUsd
          : defaults.currency.kesPerUsd,
    },
    desks: {
      ...defaults.desks,
      ...(raw.desks ?? {}),
      responseSlaMinutes:
        typeof raw.desks?.responseSlaMinutes === 'number' &&
        Number.isFinite(raw.desks.responseSlaMinutes) &&
        raw.desks.responseSlaMinutes > 0
          ? raw.desks.responseSlaMinutes
          : defaults.desks.responseSlaMinutes,
    },
  };
}

export function loadSiteControlConfig(): SiteControlConfig {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultSiteControlConfig();
    }
    const raw = window.localStorage.getItem(STORAGE_CONTROL_KEY);
    if (!raw) return createDefaultSiteControlConfig();
    return mergeWithDefaultSiteControlConfig(
      JSON.parse(raw) as Partial<SiteControlConfig>
    );
  } catch {
    return createDefaultSiteControlConfig();
  }
}

export function loadPreviousSiteControlConfig(): SiteControlConfig | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_CONTROL_PREV_KEY);
    if (!raw) return null;
    return mergeWithDefaultSiteControlConfig(
      JSON.parse(raw) as Partial<SiteControlConfig>
    );
  } catch {
    return null;
  }
}

export function saveSiteControlConfig(
  next: SiteControlConfig,
  previous?: SiteControlConfig | null
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (previous) {
      window.localStorage.setItem(
        STORAGE_CONTROL_PREV_KEY,
        JSON.stringify(previous)
      );
    }
    window.localStorage.setItem(STORAGE_CONTROL_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function rollbackSiteControlConfig(): SiteControlConfig | null {
  const prev = loadPreviousSiteControlConfig();
  if (!prev) return null;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_CONTROL_KEY, JSON.stringify(prev));
      window.localStorage.removeItem(STORAGE_CONTROL_PREV_KEY);
    }
  } catch {
    // Ignore
  }
  return prev;
}

export function resetSiteControlConfig(): SiteControlConfig {
  const fresh = createDefaultSiteControlConfig();
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_CONTROL_KEY);
      window.localStorage.removeItem(STORAGE_CONTROL_PREV_KEY);
    }
  } catch {
    // Ignore
  }
  return fresh;
}

export function corridorItemToPreset(
  item: CorridorConfigItem
): CorridorLandingPreset {
  return {
    path: item.path,
    category: item.category,
    locationNode: item.locationNode,
    seoTitle: item.seoTitle,
    seoDescription: item.seoDescription,
    eyebrow: item.eyebrow,
    heading: item.heading,
    summary: item.summary,
    benchmarkNote: item.benchmarkNote,
    filters: {
      ...DEFAULT_FILTERS,
      category: item.category,
      locationNodes: [item.locationNode],
    },
  };
}

export function matchCorridorFromConfig(
  pathname: string,
  corridors: CorridorConfigItem[]
): CorridorLandingPreset | null {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const found = corridors.find((c) => c.enabled && c.path === clean);
  return found ? corridorItemToPreset(found) : null;
}

export function validateSiteControlConfig(
  config: SiteControlConfig,
  allProperties: Property[]
): ControlValidationWarning[] {
  const warnings: ControlValidationWarning[] = [];
  const propMap = new Map<string, Property>();
  for (const p of allProperties) {
    propMap.set(p.id, p);
    propMap.set(p.refCode, p);
  }

  // Hero validation
  const inactiveHeroRefs: string[] = [];
  let activeHeroCount = 0;
  for (const idOrRef of config.hero.slidePropertyIds) {
    const matched = propMap.get(idOrRef);
    if (!matched) {
      inactiveHeroRefs.push(`${idOrRef} (missing)`);
    } else if (resolveListingStatus(matched) !== 'active') {
      inactiveHeroRefs.push(
        `${matched.refCode} (${resolveListingStatus(matched)})`
      );
    } else {
      activeHeroCount += 1;
    }
  }

  if (inactiveHeroRefs.length > 0) {
    warnings.push({
      id: 'hero-inactive-ref',
      severity: 'warning',
      section: 'hero',
      message: `Hero slide list includes non-active or missing properties (${inactiveHeroRefs.join(
        ', '
      )}). They are automatically hidden on the public hero until reactivated.`,
    });
  }

  if (activeHeroCount === 0) {
    warnings.push({
      id: 'hero-no-active',
      severity: 'error',
      section: 'hero',
      message:
        'No active listings selected for the Hero Showcase. Public hero falls back to top active properties.',
    });
  }

  if (!config.hero.headline.trim()) {
    warnings.push({
      id: 'hero-empty-headline',
      severity: 'warning',
      section: 'hero',
      message: 'Hero headline is empty.',
    });
  }

  // Filters validation
  if (config.filters.enabledPurposes.length === 0) {
    warnings.push({
      id: 'filters-no-purpose',
      severity: 'warning',
      section: 'filters',
      message: 'All transaction intents (Buy/Rent/Short-Stay) are disabled.',
    });
  }
  if (config.filters.enabledCategories.length === 0) {
    warnings.push({
      id: 'filters-no-category',
      severity: 'warning',
      section: 'filters',
      message: 'All property categories are disabled in search filters.',
    });
  }
  if (config.filters.enabledNodes.length === 0) {
    warnings.push({
      id: 'filters-no-nodes',
      severity: 'warning',
      section: 'filters',
      message: 'No Nairobi neighborhood nodes enabled for filtering.',
    });
  }

  // Currency FX validation
  if (
    !Number.isFinite(config.currency.kesPerUsd) ||
    config.currency.kesPerUsd < 50 ||
    config.currency.kesPerUsd > 500
  ) {
    warnings.push({
      id: 'currency-invalid-fx',
      severity: 'error',
      section: 'currency',
      message: `KES/USD rate (${config.currency.kesPerUsd}) looks outside valid bounds (50 – 500 KES/USD).`,
    });
  }

  // WhatsApp & Domain validation
  const cleanLocalWa = sanitizeWhatsappNumber(config.desks.localWhatsapp);
  if (!/^254[17]\d{8}$/.test(cleanLocalWa)) {
    warnings.push({
      id: 'desk-local-wa',
      severity: 'warning',
      section: 'desks',
      message:
        'Primary Viewing WhatsApp number should follow Kenyan 2547XXXXXXXX or 2541XXXXXXXX format.',
    });
  }
  const cleanDiasporaWa = sanitizeWhatsappNumber(config.desks.diasporaWhatsapp);
  if (!/^254[17]\d{8}$/.test(cleanDiasporaWa)) {
    warnings.push({
      id: 'desk-diaspora-wa',
      severity: 'warning',
      section: 'desks',
      message:
        'Diaspora Desk WhatsApp number should follow Kenyan 2547XXXXXXXX or 2541XXXXXXXX format.',
    });
  }
  if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}/i.test(config.desks.siteOrigin.trim())) {
    warnings.push({
      id: 'desk-origin',
      severity: 'warning',
      section: 'desks',
      message:
        'Production canonical domain should start with https:// (e.g. https://pamakerhomes.co.ke).',
    });
  }

  return warnings;
}
