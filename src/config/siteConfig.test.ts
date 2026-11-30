import { describe, expect, test } from 'vitest';
import {
  getActiveThemeTokens,
  SITE_CONFIG,
  SITE_THEME_PRESETS,
} from './siteConfig';
import { getRouteMeta } from '../utils/urlState';
import { matchCorridorLandingRoute } from '../utils/navigation';

describe('Phase C Config Layer & Semantic Landing Metadata', () => {
  test('SITE_CONFIG exposes editable brand identity, SLA, and licensed EARB principals', () => {
    expect(SITE_CONFIG.brandName).toBe('Savanna Estates');
    expect(SITE_CONFIG.earbRegistrationNo).toMatch(/EARB/i);
    expect(SITE_CONFIG.responseSlaMinutes).toBe(14);
    expect(SITE_CONFIG.licensedAdvisors.length).toBeGreaterThanOrEqual(3);
    expect(SITE_CONFIG.licensedAdvisors.every((a) => /^EARB /i.test(a.earbNo))).toBe(true);
  });

  test('getActiveThemeTokens returns valid preset tokens for all merchant presets', () => {
    expect(getActiveThemeTokens('savanna-heritage')).toEqual(
      SITE_THEME_PRESETS['savanna-heritage']
    );
    expect(getActiveThemeTokens('nairobi-corporate').brandHex).toBe('#0B3A2C');
    expect(getActiveThemeTokens('coastal-resort').brandHex).toBe('#134E4A');
  });

  test('matchCorridorLandingRoute & getRouteMeta resolve SEO landing metadata cleanly', () => {
    const wh = matchCorridorLandingRoute('/warehouses/mombasa-road');
    expect(wh?.category).toBe('warehouse');
    expect(wh?.locationNode).toBe('Mombasa Road');

    const meta = getRouteMeta('/offices/westlands');
    expect(meta.title).toMatch(/Westlands/i);
    expect(meta.description).toMatch(/Grade-A/i);
  });
});
