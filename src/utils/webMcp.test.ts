import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { PROPERTIES } from '../data/properties';
import { createDefaultSiteControlConfig } from './siteControlStorage';
import {
  buildPamakerWebMcpTools,
  registerPamakerWebMcpTools,
} from './webMcp';
import { SITE_CONFIG } from '../config/siteConfig';

describe('Agentic Browsing Artifacts & WebMCP Tooling', () => {
  test('public/llms.txt exists, starts with top-level Markdown H1, and lists core corridors and Kilimani office address', () => {
    const llmsPath = path.resolve(process.cwd(), 'public/llms.txt');
    const content = fs.readFileSync(llmsPath, 'utf8');
    expect(content.startsWith('# Pamaker Homes & Properties Kenya')).toBe(true);
    expect(content).toContain('Westside Residency, Muringa Rd, Kilimani, Nairobi');
    expect(content).toContain('/.well-known/ard.json');
    expect(content).toContain('/sitemap.xml');
    expect(content).toContain('/villas/karen');
  });

  test('public/.well-known/ard.json is a valid ArdManifest with entries array, urn:air identifiers, Kilimani office & tool definitions', () => {
    const ardPath = path.resolve(process.cwd(), 'public/.well-known/ard.json');
    const raw = fs.readFileSync(ardPath, 'utf8');
    const parsed = JSON.parse(raw);

    expect(Array.isArray(parsed.entries)).toBe(true);
    expect(parsed.entries.length).toBeGreaterThanOrEqual(4);
    for (const entry of parsed.entries) {
      expect(typeof entry.identifier).toBe('string');
      expect(entry.identifier).toMatch(
        /^urn:air:pamakerhomes\.co\.ke:[a-z0-9-]+:[a-z0-9._-]+$/
      );
      expect(typeof entry.displayName).toBe('string');
      expect(entry.displayName.length).toBeGreaterThan(0);
      expect(typeof entry.type).toBe('string');
      const hasUrl = typeof entry.url === 'string' && entry.url.length > 0;
      const hasData =
        entry.data !== undefined &&
        entry.data !== null &&
        typeof entry.data === 'object';
      expect(hasUrl !== hasData).toBe(true);
      expect(Array.isArray(entry.representativeQueries)).toBe(true);
      expect(entry.representativeQueries.length).toBeGreaterThanOrEqual(2);
      expect(entry.trustManifest?.identity).toBe('https://pamakerhomes.co.ke');
    }

    const indexHtml = fs.readFileSync(
      path.resolve(process.cwd(), 'index.html'),
      'utf8'
    );
    expect(indexHtml).toContain('rel="ard"');
    expect(indexHtml).toContain('/.well-known/ard.json');

    expect(parsed.site.name).toBe('Pamaker Homes & Properties Kenya');
    expect(parsed.organization.address.streetAddress).toBe(
      'Westside Residency, Muringa Rd, Kilimani'
    );
    expect(parsed.discovery.llmsTxt).toBe('https://pamakerhomes.co.ke/llms.txt');
    expect(parsed.capabilities.webmcp).toBe(true);
    expect(parsed.capabilities.tools.length).toBeGreaterThanOrEqual(4);
  });

  test('vercel.json excludes /llms.txt and /.well-known/ from SPA index.html catch-all rewrite', () => {
    const vercelRaw = fs.readFileSync(
      path.resolve(process.cwd(), 'vercel.json'),
      'utf8'
    );
    const vercel = JSON.parse(vercelRaw);
    const rewriteRule = vercel.rewrites?.[0]?.source as string;
    expect(rewriteRule).toContain('llms\\.txt');
    expect(rewriteRule).toContain('\\.well-known/');

    const llmsHeader = vercel.headers?.find(
      (h: { source: string }) => h.source === '/llms.txt'
    );
    expect(llmsHeader).toBeDefined();
    const ardHeader = vercel.headers?.find(
      (h: { source: string }) => h.source === '/.well-known/ard.json'
    );
    expect(ardHeader).toBeDefined();
  });

  test('WebMCP tools query public active inventory, exclude sold/draft listings, and convert currencies deterministically', async () => {
    const control = createDefaultSiteControlConfig();
    const withSold = PROPERTIES.map((p, idx) =>
      idx === 0 ? { ...p, listingStatus: 'sold' as const } : p
    );

    const tools = buildPamakerWebMcpTools({
      getListings: () => withSold,
      getCorridors: () => control.corridors,
      getVisibilityRules: () => control.visibilityRules,
      getKesPerUsd: () => 130,
      getSiteOrigin: () => SITE_CONFIG.siteOrigin,
    });

    const searchTool = tools.find((t) => t.name === 'search_properties')!;
    const detailTool = tools.find((t) => t.name === 'get_property_details')!;
    const corridorsTool = tools.find(
      (t) => t.name === 'list_neighborhood_corridors'
    )!;
    const fxTool = tools.find((t) => t.name === 'convert_property_currency')!;

    // Sold item is excluded from search & direct lookup
    const soldLookup = (await detailTool.execute({
      refCodeOrSlug: PROPERTIES[0].refCode,
    })) as { found: boolean };
    expect(soldLookup.found).toBe(false);

    const karenSearch = (await searchTool.execute({
      locationNode: 'Karen',
      currency: 'USD',
    })) as { totalMatches: number; officeAddress: string; results: { refCode: string }[] };
    expect(karenSearch.totalMatches).toBeGreaterThanOrEqual(1);
    expect(karenSearch.officeAddress).toBe(
      'Westside Residency, Muringa Rd, Kilimani, Nairobi'
    );
    expect(
      karenSearch.results.some((r) => r.refCode === PROPERTIES[0].refCode)
    ).toBe(false);

    const corridorsRes = (await corridorsTool.execute({})) as {
      corridors: { path: string; activeListingsCount: number }[];
    };
    expect(corridorsRes.corridors.length).toBeGreaterThanOrEqual(5);

    const fxRes = (await fxTool.execute({
      amount: 13_000_000,
      from: 'KES',
      to: 'USD',
    })) as { convertedAmount: number };
    expect(fxRes.convertedAmount).toBe(100_000);
  });

  test('registerPamakerWebMcpTools wires into navigator.modelContext and cleans up on unmount', () => {
    const registered: string[] = [];
    const unregistered: string[] = [];
    const originalDesc = Object.getOwnPropertyDescriptor(
      navigator,
      'modelContext'
    );

    Object.defineProperty(navigator, 'modelContext', {
      configurable: true,
      value: {
        registerTool: (tool: { name: string }) => registered.push(tool.name),
        unregisterTool: (name: string) => unregistered.push(name),
      },
    });

    try {
      const cleanup = registerPamakerWebMcpTools({
        getListings: () => PROPERTIES,
        getCorridors: () => [],
        getVisibilityRules: () => undefined,
        getKesPerUsd: () => 129,
        getSiteOrigin: () => SITE_CONFIG.siteOrigin,
      });

      expect(registered).toEqual([
        'search_properties',
        'get_property_details',
        'list_neighborhood_corridors',
        'convert_property_currency',
      ]);

      cleanup();
      expect(unregistered).toEqual(registered);
    } finally {
      if (originalDesc) {
        Object.defineProperty(navigator, 'modelContext', originalDesc);
      } else {
        delete (navigator as unknown as Record<string, unknown>).modelContext;
      }
    }
  });
});
