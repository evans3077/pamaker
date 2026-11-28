import test from 'node:test';
import assert from 'node:assert/strict';
import { PROPERTIES } from '../data/properties';
import {
  DEFAULT_FILTERS,
  filterProperties,
  sortProperties,
  formatPropertyPrice,
  calculateCommercialMonthlyTotalKes,
  formatSpecSummary,
  buildWhatsAppInquiryUrl,
  buildGoogleMapsDirectionsUrl,
  applyHeroQuickSearch,
} from './propertySearch';

test('applyHeroQuickSearch maps warehouse intent and location node cleanly', () => {
  const result = applyHeroQuickSearch(DEFAULT_FILTERS, {
    intent: 'warehouse',
    query: 'JKIA',
    locationNode: 'Mombasa Road',
  });
  assert.equal(result.category, 'warehouse');
  assert.equal(result.purpose, 'all');
  assert.equal(result.query, 'JKIA');
  assert.deepEqual(result.locationNodes, ['Mombasa Road']);
});

test('filterProperties filters by warehouse category and 3-phase power', () => {
  const warehouses = filterProperties(PROPERTIES, {
    ...DEFAULT_FILTERS,
    category: 'warehouse',
    threePhasePower: true,
    minSqft: 12000,
  });
  assert.equal(warehouses.length, 1);
  assert.equal(warehouses[0].refCode, 'KE-WH-118');
});

test('filterProperties filters residential houses by DSQ and location node', () => {
  const houses = filterProperties(PROPERTIES, {
    ...DEFAULT_FILTERS,
    category: 'house',
    locationNodes: ['Karen'],
    hasDsq: true,
  });
  assert.equal(houses.length, 1);
  assert.equal(houses[0].refCode, 'KE-RES-208');
});

test('filterProperties applies map bounding box accurately', () => {
  const westlandsOnly = filterProperties(PROPERTIES, DEFAULT_FILTERS, {
    north: -1.25,
    south: -1.275,
    east: 36.82,
    west: 36.79,
  });
  assert.equal(westlandsOnly.length, 1);
  assert.equal(westlandsOnly[0].locationNode, 'Westlands');
});

test('sortProperties sorts by price descending and size descending', () => {
  const bySize = sortProperties(PROPERTIES, 'size_desc');
  assert.equal(bySize[0].refCode, 'KE-WH-118');

  const byPrice = sortProperties(PROPERTIES, 'price_desc');
  assert.equal(byPrice[0].refCode, 'KE-RES-208');
});

test('formatPropertyPrice handles KES, USD, and compact map pins', () => {
  const warehouse = PROPERTIES[0];
  assert.equal(formatPropertyPrice(warehouse, 'KES'), 'KES 45 / sq. ft.');
  assert.equal(formatPropertyPrice(warehouse, 'KES', true), 'KES 45/psf');
  assert.equal(formatPropertyPrice(warehouse, 'USD', true), '$ 0.35/psf');

  const villa = PROPERTIES[1];
  assert.equal(formatPropertyPrice(villa, 'KES', true), 'KES 98M');
});

test('calculateCommercialMonthlyTotalKes computes rent + service charge + 16% VAT', () => {
  const warehouse = PROPERTIES[0]; // 10,000 sqft * (45 + 5) = 500,000 + 16% VAT = 580,000
  const calc = calculateCommercialMonthlyTotalKes(warehouse);
  assert.ok(calc);
  assert.equal(calc.baseRent, 450000);
  assert.equal(calc.serviceCharge, 50000);
  assert.equal(calc.vat, 80000);
  assert.equal(calc.totalMonthly, 580000);
});

test('formatSpecSummary returns category-specific metrics without residential bleed', () => {
  const warehouseSpecs = formatSpecSummary(PROPERTIES[0]);
  assert.ok(warehouseSpecs.includes('3-Phase'));
  assert.ok(!warehouseSpecs.some((s) => s.includes('Bed')));
});

test('buildWhatsAppInquiryUrl and buildGoogleMapsDirectionsUrl encode Ref and coordinates', () => {
  const url = buildWhatsAppInquiryUrl(PROPERTIES[0], 'KES');
  assert.ok(url.includes('KE-WH-104'));
  assert.ok(url.includes('https://wa.me/254712345678'));

  const dirUrl = buildGoogleMapsDirectionsUrl(PROPERTIES[0]);
  assert.ok(dirUrl.includes('destination=-1.325,36.898'));
});
