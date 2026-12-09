import { describe, expect, test } from 'vitest';
import { PROPERTIES } from '../data/properties';
import { PropertyListing } from '../types/property';
import { DEFAULT_FILTERS } from './propertySearch';
import { createDefaultSiteControlConfig } from './siteControlStorage';
import {
  formatListingPrice,
  isPubliclyAvailable,
  selectActiveCorridors,
  selectAdminStatusSummary,
  selectFilteredListings,
  selectHeroListings,
  selectPublicListings,
} from './selectors';

describe('Pure Storefront & Admin Selectors', () => {
  test('isPubliclyAvailable & selectPublicListings exclude sold, rented, booked, and draft records', () => {
    const sample: PropertyListing[] = [
      { ...PROPERTIES[0], id: 'p-active', listingStatus: 'active' },
      { ...PROPERTIES[1], id: 'p-sold', listingStatus: 'sold' },
      { ...PROPERTIES[2], id: 'p-rented', listingStatus: 'rented' },
      { ...PROPERTIES[3], id: 'p-booked', listingStatus: 'booked' },
      { ...PROPERTIES[4], id: 'p-draft', listingStatus: 'draft' },
      {
        ...PROPERTIES[5],
        id: 'p-legacy-sold',
        listingStatus: undefined,
        statusLabel: 'Sold Out',
      },
    ];

    expect(isPubliclyAvailable(sample[0])).toBe(true);
    expect(isPubliclyAvailable(sample[1])).toBe(false);
    expect(isPubliclyAvailable(sample[2])).toBe(false);
    expect(isPubliclyAvailable(sample[3])).toBe(false);
    expect(isPubliclyAvailable(sample[4])).toBe(false);
    expect(isPubliclyAvailable(sample[5])).toBe(false);

    // Custom visibility rule excluding even active if configured
    expect(
      isPubliclyAvailable(sample[0], { excludedStatuses: ['active'] })
    ).toBe(false);

    const visible = selectPublicListings(sample);
    expect(visible.map((p) => p.id)).toEqual(['p-active']);
  });

  test('selectFilteredListings combines public availability, SearchFilters, MapBounds, and SortOption deterministically', () => {
    const sample: PropertyListing[] = PROPERTIES.slice(0, 6).map((p, idx) =>
      idx === 1
        ? { ...p, listingStatus: 'sold' }
        : { ...p, listingStatus: 'active' }
    );

    const filtered = selectFilteredListings(sample, DEFAULT_FILTERS, 'price_asc');
    expect(filtered.some((p) => p.id === sample[1].id)).toBe(false);
    expect(filtered).toHaveLength(5);
    for (let i = 1; i < filtered.length; i += 1) {
      expect(filtered[i].priceKes).toBeGreaterThanOrEqual(filtered[i - 1].priceKes);
    }

    // Location filter respects SearchFilters while keeping sold hidden
    const targetNode = sample[0].locationNode;
    const nodeFiltered = selectFilteredListings(
      sample,
      { ...DEFAULT_FILTERS, locationNodes: [targetNode] },
      'newest'
    );
    expect(nodeFiltered.every((p) => p.locationNode === targetNode)).toBe(true);
    expect(nodeFiltered.some((p) => p.listingStatus === 'sold')).toBe(false);

    // Map bounds filter returns empty when outside Kenya
    const outOfBounds = selectFilteredListings(
      sample,
      DEFAULT_FILTERS,
      'newest',
      { north: 10, south: 8, east: 10, west: 8 }
    );
    expect(outOfBounds).toHaveLength(0);
  });

  test('selectHeroListings resolves curated IDs/refCodes from active listings only, deduplicates, and falls back cleanly', () => {
    const sample: PropertyListing[] = PROPERTIES.slice(0, 6).map((p) => ({
      ...p,
      listingStatus: 'active',
    }));
    sample[0].listingStatus = 'sold';

    // Deduplicates id + refCode of sample[1], ignores non-active sample[0], preserves order
    const curated = selectHeroListings(
      sample,
      [sample[0].id, sample[1].id, sample[1].refCode, sample[2].refCode],
      3
    );
    expect(curated.map((p) => p.id)).toEqual([sample[1].id, sample[2].id]);

    // Falls back to top active listings when all curated IDs are non-active or missing
    const fallback = selectHeroListings(sample, [sample[0].id, 'non-existent-id'], 2);
    expect(fallback.map((p) => p.id)).toEqual([sample[1].id, sample[2].id]);

    // Empty when zero active listings exist
    const allInactive: PropertyListing[] = sample.map((p) => ({
      ...p,
      listingStatus: 'draft',
    }));
    expect(selectHeroListings(allInactive, [sample[1].id], 3)).toEqual([]);
  });

  test('selectActiveCorridors returns only enabled corridors', () => {
    const baseCorridors = createDefaultSiteControlConfig().corridors;
    const corridors = baseCorridors.map((c, idx) => ({
      ...c,
      enabled: idx % 2 === 0,
    }));
    const active = selectActiveCorridors(corridors);
    expect(active.length).toBe(Math.ceil(corridors.length / 2));
    expect(active.every((c) => c.enabled)).toBe(true);
  });

  test('selectAdminStatusSummary computes accurate portfolio lifecycle counts and publiclyVisible', () => {
    const sample: PropertyListing[] = [
      { ...PROPERTIES[0], listingStatus: 'active' },
      { ...PROPERTIES[1], listingStatus: 'active' },
      { ...PROPERTIES[2], listingStatus: 'sold' },
      { ...PROPERTIES[3], listingStatus: 'rented' },
      { ...PROPERTIES[4], listingStatus: 'booked' },
      { ...PROPERTIES[5], listingStatus: 'draft' },
    ];

    expect(selectAdminStatusSummary(sample)).toEqual({
      total: 6,
      publiclyVisible: 2,
      active: 2,
      sold: 1,
      rented: 1,
      booked: 1,
      draft: 1,
    });
  });

  test('formatListingPrice respects kesPerUsd, autoConvert, roundTo, compactPin, and pricing basis', () => {
    const usdRentListing: PropertyListing = {
      ...PROPERTIES[0],
      primaryCurrency: 'USD',
      priceUsd: 4000,
      priceKes: 516000,
      pricingBasis: 'per_month',
    };

    const kesListing: PropertyListing = {
      ...PROPERTIES[1],
      primaryCurrency: 'KES',
      priceKes: 15_000_000,
      priceUsd: 116_279,
      pricingBasis: 'total',
    };

    // With custom FX rate and rounding step
    expect(
      formatListingPrice(usdRentListing, 'KES', {
        kesPerUsd: 150,
        autoConvert: true,
        roundTo: 1000,
      })
    ).toBe('KES 600,000 / mo');

    // Auto-convert disabled keeps stored priceKes
    expect(
      formatListingPrice(usdRentListing, 'KES', {
        kesPerUsd: 150,
        autoConvert: false,
      })
    ).toBe('KES 516,000 / mo');

    // Compact map-pin format
    expect(
      formatListingPrice(kesListing, 'KES', {
        compactPin: true,
      })
    ).toBe('KES 15M');

    // KES -> USD conversion with rounding
    expect(
      formatListingPrice(kesListing, 'USD', {
        kesPerUsd: 150,
        autoConvert: true,
        roundTo: 100,
      })
    ).toBe('$ 100,000');
  });
});
