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
import {
  sanitizeCorridorPath,
  sanitizeSiteOrigin,
  stripDangerousKeys,
} from './urlSecurity';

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

const VALID_PURPOSES = new Set<'sale' | 'rent' | 'short-stay'>([
  'sale',
  'rent',
  'short-stay',
]);
const VALID_CATEGORIES = new Set(ALL_PROPERTY_CATEGORIES);
const VALID_NODES = new Set<string>(KENYAN_NODES);

export function mergeWithDefaultSiteControlConfig(
  raw?: Partial<SiteControlConfig> | null
): SiteControlConfig {
  const defaults = createDefaultSiteControlConfig();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return defaults;

  const clean = stripDangerousKeys(raw);
  const rawHero =
    clean.hero && typeof clean.hero === 'object' ? clean.hero : undefined;
  const rawFilters =
    clean.filters && typeof clean.filters === 'object' ? clean.filters : undefined;
  const rawCurrency =
    clean.currency && typeof clean.currency === 'object'
      ? clean.currency
      : undefined;
  const rawDesks =
    clean.desks && typeof clean.desks === 'object' ? clean.desks : undefined;

  const cleanCorridors =
    Array.isArray(clean.corridors) && clean.corridors.length > 0
      ? clean.corridors
          .map((item) => {
            if (!item || typeof item !== 'object') return null;
            const safePath = sanitizeCorridorPath(item.path);
            if (!safePath) return null;
            return {
              path: safePath,
              enabled:
                typeof item.enabled === 'boolean' ? item.enabled : true,
              category: VALID_CATEGORIES.has(item.category)
                ? item.category
                : 'apartments',
              locationNode:
                typeof item.locationNode === 'string' && item.locationNode.trim()
                  ? item.locationNode.trim().slice(0, 80)
                  : 'Westlands',
              seoTitle:
                typeof item.seoTitle === 'string'
                  ? item.seoTitle.slice(0, 140)
                  : '',
              seoDescription:
                typeof item.seoDescription === 'string'
                  ? item.seoDescription.slice(0, 320)
                  : '',
              eyebrow:
                typeof item.eyebrow === 'string'
                  ? item.eyebrow.slice(0, 80)
                  : '',
              heading:
                typeof item.heading === 'string'
                  ? item.heading.slice(0, 140)
                  : '',
              summary:
                typeof item.summary === 'string'
                  ? item.summary.slice(0, 500)
                  : '',
              benchmarkNote:
                typeof item.benchmarkNote === 'string'
                  ? item.benchmarkNote.slice(0, 200)
                  : '',
            } as CorridorConfigItem;
          })
          .filter((item): item is CorridorConfigItem => item !== null)
      : defaults.corridors;

  return {
    hero: {
      eyebrowLabel:
        typeof rawHero?.eyebrowLabel === 'string'
          ? rawHero.eyebrowLabel.slice(0, 60)
          : defaults.hero.eyebrowLabel,
      headline:
        typeof rawHero?.headline === 'string'
          ? rawHero.headline.slice(0, 160)
          : defaults.hero.headline,
      summary:
        typeof rawHero?.summary === 'string'
          ? rawHero.summary.slice(0, 400)
          : defaults.hero.summary,
      collapsedPillLabel:
        typeof rawHero?.collapsedPillLabel === 'string'
          ? rawHero.collapsedPillLabel.slice(0, 80)
          : defaults.hero.collapsedPillLabel,
      slidePropertyIds: Array.isArray(rawHero?.slidePropertyIds)
        ? rawHero.slidePropertyIds
            .filter((id): id is string => typeof id === 'string')
            .map((id) => id.trim().slice(0, 64))
            .filter(Boolean)
            .slice(0, 20)
        : defaults.hero.slidePropertyIds,
      autoCollapseMs:
        typeof rawHero?.autoCollapseMs === 'number' &&
        Number.isFinite(rawHero.autoCollapseMs) &&
        rawHero.autoCollapseMs >= 0
          ? Math.min(30_000, Math.round(rawHero.autoCollapseMs))
          : defaults.hero.autoCollapseMs,
      defaultCollapsed:
        typeof rawHero?.defaultCollapsed === 'boolean'
          ? rawHero.defaultCollapsed
          : defaults.hero.defaultCollapsed,
    },
    filters: {
      enabledPurposes: Array.isArray(rawFilters?.enabledPurposes)
        ? rawFilters.enabledPurposes.filter(
            (p): p is 'sale' | 'rent' | 'short-stay' => VALID_PURPOSES.has(p)
          )
        : defaults.filters.enabledPurposes,
      enabledCategories: Array.isArray(rawFilters?.enabledCategories)
        ? rawFilters.enabledCategories.filter((c) => VALID_CATEGORIES.has(c))
        : defaults.filters.enabledCategories,
      enabledNodes: Array.isArray(rawFilters?.enabledNodes)
        ? rawFilters.enabledNodes.filter(
            (n): n is string => typeof n === 'string' && VALID_NODES.has(n)
          )
        : defaults.filters.enabledNodes,
      showHeroQuickFilter:
        typeof rawFilters?.showHeroQuickFilter === 'boolean'
          ? rawFilters.showHeroQuickFilter
          : defaults.filters.showHeroQuickFilter,
    },
    corridors: cleanCorridors.length > 0 ? cleanCorridors : defaults.corridors,
    currency: {
      defaultCurrency:
        rawCurrency?.defaultCurrency === 'USD' ||
        rawCurrency?.defaultCurrency === 'KES'
          ? rawCurrency.defaultCurrency
          : defaults.currency.defaultCurrency,
      kesPerUsd:
        typeof rawCurrency?.kesPerUsd === 'number' &&
        Number.isFinite(rawCurrency.kesPerUsd) &&
        rawCurrency.kesPerUsd >= 50 &&
        rawCurrency.kesPerUsd <= 500
          ? rawCurrency.kesPerUsd
          : defaults.currency.kesPerUsd,
      autoConvertFromKes:
        typeof rawCurrency?.autoConvertFromKes === 'boolean'
          ? rawCurrency.autoConvertFromKes
          : defaults.currency.autoConvertFromKes,
    },
    desks: {
      localPhone:
        typeof rawDesks?.localPhone === 'string' && rawDesks.localPhone.trim()
          ? rawDesks.localPhone.trim().slice(0, 32)
          : defaults.desks.localPhone,
      localWhatsapp:
        typeof rawDesks?.localWhatsapp === 'string' &&
        rawDesks.localWhatsapp.trim()
          ? rawDesks.localWhatsapp.trim().slice(0, 24)
          : defaults.desks.localWhatsapp,
      diasporaPhone:
        typeof rawDesks?.diasporaPhone === 'string' &&
        rawDesks.diasporaPhone.trim()
          ? rawDesks.diasporaPhone.trim().slice(0, 32)
          : defaults.desks.diasporaPhone,
      diasporaWhatsapp:
        typeof rawDesks?.diasporaWhatsapp === 'string' &&
        rawDesks.diasporaWhatsapp.trim()
          ? rawDesks.diasporaWhatsapp.trim().slice(0, 24)
          : defaults.desks.diasporaWhatsapp,
      responseSlaMinutes:
        typeof rawDesks?.responseSlaMinutes === 'number' &&
        Number.isFinite(rawDesks.responseSlaMinutes) &&
        rawDesks.responseSlaMinutes > 0
          ? Math.min(1440, Math.max(1, Math.round(rawDesks.responseSlaMinutes)))
          : defaults.desks.responseSlaMinutes,
      siteOrigin: sanitizeSiteOrigin(
        typeof rawDesks?.siteOrigin === 'string' ? rawDesks.siteOrigin : undefined,
        defaults.desks.siteOrigin
      ),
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
): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const safeNext = mergeWithDefaultSiteControlConfig(next);
    if (previous) {
      window.localStorage.setItem(
        STORAGE_CONTROL_PREV_KEY,
        JSON.stringify(mergeWithDefaultSiteControlConfig(previous))
      );
    }
    window.localStorage.setItem(STORAGE_CONTROL_KEY, JSON.stringify(safeNext));
    return true;
  } catch {
    return false;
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
