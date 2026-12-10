import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import {
  buildPublicPageUrl,
  getActiveThemeTokens,
  getCanonicalCurrentUrl,
  getPublicSiteOrigin,
  SITE_CONFIG,
  SITE_THEME_PRESETS,
} from './siteConfig';
import { PROPERTIES } from '../data/properties';
import { formatPropertyPrice } from '../utils/propertySearch';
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
    const villasKaren = matchCorridorLandingRoute('/villas/karen');
    expect(villasKaren?.category).toBe('villas');
    expect(villasKaren?.locationNode).toBe('Karen');

    const meta = getRouteMeta('/apartments/westlands');
    expect(meta.title).toMatch(/Westlands/i);
    expect(meta.title).toMatch(/Pamaker Homes/i);
    expect(meta.description).toMatch(/apartments/i);
  });

  test('canonical public URL helpers always resolve to production pamakerhomes.co.ke origin', () => {
    expect(getPublicSiteOrigin()).toBe('https://pamakerhomes.co.ke');
    expect(buildPublicPageUrl('/locations', '?nodes=Karen')).toBe(
      'https://pamakerhomes.co.ke/locations?nodes=Karen'
    );
    expect(buildPublicPageUrl('/', 'saved=prop-1,prop-2')).toBe(
      'https://pamakerhomes.co.ke/?saved=prop-1,prop-2'
    );
    window.history.pushState({}, '', '/services?focus=advisory');
    expect(getCanonicalCurrentUrl()).toBe(
      'https://pamakerhomes.co.ke/services?focus=advisory'
    );
    window.history.pushState({}, '', '/');
  });

  test('every URL in public/sitemap.xml maps to a unique title and meta description', () => {
    const sitemapXml = fs.readFileSync(
      path.resolve(process.cwd(), 'public/sitemap.xml'),
      'utf8'
    );
    const locs = Array.from(sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)).map(
      (m) => m[1]
    );
    expect(locs.length).toBeGreaterThanOrEqual(30);

    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const loc of locs) {
      expect(loc.startsWith('https://pamakerhomes.co.ke')).toBe(true);
      const pathname = new URL(loc).pathname;
      if (pathname.startsWith('/property/')) {
        const slug = pathname.replace(/^\/property\//, '');
        const property = PROPERTIES.find((p) => p.slug === slug);
        expect(property).toBeDefined();
        if (!property) continue;
        const title = `${property.title} · ${property.locationNode} — ${SITE_CONFIG.brandName}`;
        const rawDesc = `${property.title} in ${property.locationNode} (${formatPropertyPrice(
          property,
          property.primaryCurrency ?? 'KES'
        )}). ${property.description}`;
        const description =
          rawDesc.length > 160
            ? `${rawDesc.slice(0, 157).trimEnd()}...`
            : rawDesc;
        titles.add(title);
        descriptions.add(description);
      } else {
        const meta = getRouteMeta(pathname);
        titles.add(meta.title);
        descriptions.add(meta.description);
      }
    }

    expect(titles.size).toBe(locs.length);
    expect(descriptions.size).toBe(locs.length);
  });
});
