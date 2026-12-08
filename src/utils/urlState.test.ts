import { describe, expect, test, beforeEach } from 'vitest';
import { PROPERTIES } from '../data/properties';
import { DEFAULT_FILTERS } from './propertySearch';
import {
  getRouteMeta,
  loadPersistedCurrency,
  loadPersistedShortlist,
  parseHashPropertyRef,
  parseSavedShortlistFromParams,
  savePersistedCurrency,
  savePersistedShortlist,
  searchParamsFromState,
  stateFromSearchParams,
} from './urlState';

describe('urlState serialization and parsing', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test('omits default state values to keep clean root URL', () => {
    const params = searchParamsFromState({
      filters: DEFAULT_FILTERS,
      sort: 'newest',
      currency: 'KES',
      viewMode: 'split',
    });
    expect(params.toString()).toBe('');
  });

  test('round-trips complex filters, sort, currency, and viewMode cleanly', () => {
    const params = searchParamsFromState({
      filters: {
        ...DEFAULT_FILTERS,
        query: 'JKIA',
        purpose: 'lease',
        category: 'warehouse',
        locationNodes: ['Mombasa Road', 'Tatu City'],
        minSqft: 8000,
        threePhasePower: true,
        truckAccess40ft: true,
        readyTitleOnly: true,
      },
      sort: 'size_desc',
      currency: 'USD',
      viewMode: 'map',
    });

    const restored = stateFromSearchParams(params);
    expect(restored.currency).toBe('USD');
    expect(restored.sort).toBe('size_desc');
    expect(restored.viewMode).toBe('map');
    expect(restored.filters.query).toBe('JKIA');
    expect(restored.filters.purpose).toBe('lease');
    expect(restored.filters.category).toBe('warehouse');
    expect(restored.filters.locationNodes).toEqual(['Mombasa Road', 'Tatu City']);
    expect(restored.filters.minSqft).toBe(8000);
    expect(restored.filters.threePhasePower).toBe(true);
    expect(restored.filters.truckAccess40ft).toBe(true);
    expect(restored.filters.readyTitleOnly).toBe(true);
  });

  test('sanitizes invalid query params safely', () => {
    const restored = stateFromSearchParams(
      '?purpose=bogus&category=spaceship&nodes=Karen,Atlantis&minPrice=-50&beds=3&currency=EUR&sort=invalid&view=3d'
    );
    expect(restored.filters.purpose).toBe('all');
    expect(restored.filters.category).toBe('all');
    expect(restored.filters.locationNodes).toEqual(['Karen']);
    expect(restored.filters.minPriceKes).toBeNull();
    expect(restored.filters.minBedrooms).toBe(3);
    expect(restored.currency).toBe('KES');
    expect(restored.sort).toBe('newest');
    expect(restored.viewMode).toBe('split');
  });

  test('parses #ref= deep links into uppercase property reference codes', () => {
    expect(parseHashPropertyRef('#ref=ke-wh-104')).toBe('KE-WH-104');
    expect(parseHashPropertyRef('#ref=KE-RES-208')).toBe('KE-RES-208');
    expect(parseHashPropertyRef('#/locations')).toBeNull();
    expect(parseHashPropertyRef('')).toBeNull();
  });

  test('parses ?saved= shortlist query param and deduplicates against valid IDs', () => {
    const validIds = new Set(PROPERTIES.map((p) => p.id));
    expect(
      parseSavedShortlistFromParams('?saved=prop-1,prop-2,bogus,prop-1', validIds)
    ).toEqual(['prop-1', 'prop-2']);
    expect(parseSavedShortlistFromParams('', validIds)).toEqual([]);
  });

  test('persists and restores currency and valid shortlist IDs in localStorage', () => {
    savePersistedCurrency('USD');
    expect(loadPersistedCurrency()).toBe('USD');

    const validIds = new Set(PROPERTIES.map((p) => p.id));
    savePersistedShortlist(['prop-1', 'prop-2', 'prop-invalid', 'prop-1']);
    expect(loadPersistedShortlist(validIds)).toEqual(['prop-1', 'prop-2']);
  });

  test('returns accurate route titles and descriptions', () => {
    expect(getRouteMeta('/locations').title).toContain('Locations');
    expect(getRouteMeta('/guides').title).toContain('Guides');
    expect(getRouteMeta('/services').title).toContain('Services');
    expect(getRouteMeta('/reviews').title).toContain('Reviews');
    expect(getRouteMeta('/').title).toContain('Pamaker Homes & Properties Kenya');
  });
});
