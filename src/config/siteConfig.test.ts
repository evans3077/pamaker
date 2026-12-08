import { describe, expect, test } from 'vitest';
import {
  getActiveThemeTokens,
  SITE_CONFIG,
  SITE_THEME_PRESETS,
} from './siteConfig';
import { getRouteMeta } from '../utils/urlState';
import { matchCorridorLandingRoute } from '../utils/navigation';

describe('Phase 1 Pamaker Homes Config Layer & Semantic Landing Metadata', () => {
  test('SITE_CONFIG exposes Pamaker Homes & Properties Kenya brand identity, contact desks, and social links', () => {
    expect(SITE_CONFIG.brandName).toBe('Pamaker Homes');
    expect(SITE_CONFIG.legalName).toBe('Pamaker Homes & Properties Kenya');
    expect(SITE_CONFIG.socialHandle).toBe('@pamaker_ke');
    expect(SITE_CONFIG.credentialsBadge).toMatch(/19\.5K\+ Community/i);
    expect(SITE_CONFIG.credentialsBadge).toMatch(/18,700\+ Properties Marketed/i);
    expect(SITE_CONFIG.localPhone).toBe('+254 712 942 742');
    expect(SITE_CONFIG.localWhatsapp).toBe('254712942742');
    expect(SITE_CONFIG.diasporaPhone).toBe('+254 785 396 824');
    expect(SITE_CONFIG.diasporaWhatsapp).toBe('254785396824');
    expect(SITE_CONFIG.socialLinks.instagram).toBe(
      'https://www.instagram.com/pamaker_ke/'
    );
    expect(SITE_CONFIG.socialLinks.threads).toBe(
      'https://www.threads.net/@pamaker_ke'
    );
    expect(SITE_CONFIG.socialLinks.facebook).toBe(
      'https://web.facebook.com/pamakerke'
    );
    expect(SITE_CONFIG.socialLinks.tiktok).toBe(
      'https://www.tiktok.com/@pamaker_ke'
    );
    expect(SITE_CONFIG.advisoryDesks.length).toBeGreaterThanOrEqual(2);
  });

  test('getActiveThemeTokens returns Pamaker deep forest green and metallic gold palette tokens', () => {
    const active = getActiveThemeTokens();
    expect(active).toEqual(SITE_THEME_PRESETS['pamaker-forest']);
    expect(active.brandHex).toBe('#1B5E3A');
    expect(active.brandHoverHex).toBe('#14452B');
    expect(active.accentHex).toBe('#C89B3C');
    expect(getActiveThemeTokens('nairobi-corporate').brandHex).toBe('#14452B');
    expect(getActiveThemeTokens('lavington-ivory').brandHex).toBe('#134E4A');
  });

  test('matchCorridorLandingRoute & getRouteMeta resolve SEO landing metadata cleanly', () => {
    const villasRunda = matchCorridorLandingRoute('/villas/runda');
    expect(villasRunda?.category).toBe('villas');
    expect(villasRunda?.locationNode).toBe('Runda');

    const meta = getRouteMeta('/penthouses/general-mathenge');
    expect(meta.title).toMatch(/General Mathenge/i);
    expect(meta.title).toMatch(/Pamaker Homes/i);
    expect(meta.description).toMatch(/penthouses/i);
  });
});
