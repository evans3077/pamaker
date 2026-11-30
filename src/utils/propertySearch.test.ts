import { test } from 'vitest';
import assert from 'node:assert/strict';
import { PROPERTIES } from '../data/properties';
import { FAQ_ITEMS } from '../data/agencyContent';
import { LOCATION_HUBS } from '../data/locations';
import {
  classifyLocationSector,
  getFaqsForPage,
  pageToPath,
  parseAppPage,
} from './navigation';
import {
  DEFAULT_FILTERS,
  filterProperties,
  sortProperties,
  formatPropertyPrice,
  calculateCommercialMonthlyTotalKes,
  calculateCommercialSpaceEstimate,
  calculateMortgageEstimate,
  formatSpecSummary,
  buildWhatsAppInquiryUrl,
  buildBatchShortlistWhatsAppUrl,
  buildBookingWhatsAppUrl,
  buildViewingCalendarUrl,
  buildSharePinWhatsAppUrl,
  buildGoogleMapsDirectionsUrl,
  applyHeroQuickSearch,
  deriveHeroIntentFromFilters,
  computeVerticalCounts,
  computeNodeInventoryStats,
  buildAgencyJsonLd,
} from './propertySearch';

test('applyHeroQuickSearch and deriveHeroIntentFromFilters keep two-way sync', () => {
  const result = applyHeroQuickSearch(DEFAULT_FILTERS, {
    intent: 'warehouse',
    query: 'JKIA',
    locationNode: 'Mombasa Road',
    minSqft: 8000,
  });
  assert.equal(result.category, 'warehouse');
  assert.equal(result.purpose, 'all');
  assert.equal(result.query, 'JKIA');
  assert.equal(result.minSqft, 8000);
  assert.deepEqual(result.locationNodes, ['Mombasa Road']);
  assert.equal(deriveHeroIntentFromFilters(result), 'warehouse');
  assert.equal(
    deriveHeroIntentFromFilters({ ...DEFAULT_FILTERS, purpose: 'sale' }),
    'sale'
  );
  assert.equal(
    deriveHeroIntentFromFilters({ ...DEFAULT_FILTERS, purpose: 'lease' }),
    'rent'
  );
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
  assert.equal(westlandsOnly.length, 2);
  assert.ok(westlandsOnly.every((p) => p.locationNode === 'Westlands'));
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

test('calculateCommercialSpaceEstimate computes custom subdivision, deposit, move-in outlay, and escalation', () => {
  const est = calculateCommercialSpaceEstimate({
    sqft: 5000,
    rateKesPerSqft: 100,
    serviceChargePerSqft: 20,
    vatApplicable: true,
    depositMonths: 3,
    annualEscalationPct: 10,
  });
  assert.equal(est.baseRent, 500000);
  assert.equal(est.serviceCharge, 100000);
  assert.equal(est.vat, 96000);
  assert.equal(est.totalMonthly, 696000);
  assert.equal(est.depositRequired, 2088000);
  assert.equal(est.totalMoveInOutlay, 2784000);
  assert.equal(est.year2Monthly, 765600);
});

test('calculateMortgageEstimate computes principal, monthly payment, and 4% urban stamp duty', () => {
  const est = calculateMortgageEstimate({
    priceKes: 50_000_000,
    depositPercent: 20,
    annualInterestRate: 14,
    years: 15,
    isUrbanMunicipality: true,
  });
  assert.equal(est.depositAmount, 10_000_000);
  assert.equal(est.loanPrincipal, 40_000_000);
  assert.equal(est.stampDuty, 2_000_000);
  assert.ok(est.monthlyPayment > 500_000 && est.monthlyPayment < 560_000);
});

test('formatSpecSummary returns category-specific metrics without residential bleed', () => {
  const warehouseSpecs = formatSpecSummary(PROPERTIES[0]);
  assert.ok(warehouseSpecs.includes('3-Phase'));
  assert.ok(!warehouseSpecs.some((s) => s.includes('Bed')));
});

test('buildWhatsAppInquiryUrl, buildBatchShortlistWhatsAppUrl, buildBookingWhatsAppUrl, buildViewingCalendarUrl, buildSharePinWhatsAppUrl, and buildGoogleMapsDirectionsUrl encode details and canonical listing links', () => {
  const url = buildWhatsAppInquiryUrl(PROPERTIES[0], 'KES', 'https://savannaestates.co.ke');
  assert.ok(url.includes('KE-WH-104'));
  assert.ok(url.includes('https://wa.me/254712345678'));
  assert.ok(
    decodeURIComponent(url).includes(
      `https://savannaestates.co.ke/property/${PROPERTIES[0].slug}`
    )
  );

  const batchUrl = buildBatchShortlistWhatsAppUrl(
    [PROPERTIES[0], PROPERTIES[1]],
    'USD',
    '+254 712 345 678',
    'https://savannaestates.co.ke'
  );
  assert.ok(batchUrl.startsWith('https://wa.me/254712345678?text='));
  assert.ok(decodeURIComponent(batchUrl).includes('KE-WH-104'));
  assert.ok(decodeURIComponent(batchUrl).includes('KE-RES-208'));
  assert.ok(decodeURIComponent(batchUrl).includes('759,690'));
  assert.ok(decodeURIComponent(batchUrl).includes(`/property/${PROPERTIES[0].slug}`));
  assert.ok(decodeURIComponent(batchUrl).includes(`/property/${PROPERTIES[1].slug}`));

  const bookingUrl = buildBookingWhatsAppUrl({
    property: PROPERTIES[1],
    currency: 'KES',
    deskWhatsapp: '254712345678',
    bookingRef: 'SE-VW-1024',
    fullName: 'Grace Mwangi',
    preferredDate: '2026-12-20',
    tourMode: 'in_person',
    siteOrigin: 'https://savannaestates.co.ke',
  });
  assert.ok(bookingUrl.startsWith('https://wa.me/254722112233?text='));
  assert.ok(decodeURIComponent(bookingUrl).includes('SE-VW-1024'));
  assert.ok(decodeURIComponent(bookingUrl).includes('KE-RES-208'));
  assert.ok(decodeURIComponent(bookingUrl).includes(`/property/${PROPERTIES[1].slug}`));

  const calendarUrl = buildViewingCalendarUrl({
    property: PROPERTIES[1],
    preferredDate: '2026-12-20',
    tourMode: 'in_person',
    bookingRef: 'SE-VW-1024',
  });
  assert.ok(calendarUrl.startsWith('https://calendar.google.com/calendar/render?'));
  assert.ok(calendarUrl.includes('20261220T070000Z'));
  assert.ok(decodeURIComponent(calendarUrl).includes('SE-VW-1024'));

  const sharePin = buildSharePinWhatsAppUrl(PROPERTIES[0], 'https://savannaestates.co.ke');
  assert.ok(sharePin.includes('KE-WH-104'));
  assert.ok(sharePin.includes('Airport%20North%20Road'));
  assert.ok(decodeURIComponent(sharePin).includes(`/property/${PROPERTIES[0].slug}`));

  const dirUrl = buildGoogleMapsDirectionsUrl(PROPERTIES[0]);
  assert.ok(dirUrl.includes('destination=-1.325,36.898'));
});

test('computeVerticalCounts, computeNodeInventoryStats, and buildAgencyJsonLd produce valid aggregates', () => {
  const counts = computeVerticalCounts(PROPERTIES);
  assert.equal(counts.house + counts.apartment + counts.office + counts.warehouse + counts.land, PROPERTIES.length);

  const westlands = computeNodeInventoryStats(PROPERTIES, 'Westlands');
  assert.equal(westlands.count, 2);

  const jsonLd = JSON.parse(
    buildAgencyJsonLd({
      brandName: 'Savanna Estates',
      officeAddress: 'Westlands, Nairobi',
      phone: '+254712345678',
      ratingValue: '4.9',
      reviewCount: 142,
      faqs: FAQ_ITEMS,
    })
  );
  assert.equal(jsonLd['@graph'][0]['@type'], 'RealEstateAgent');
  assert.equal(jsonLd['@graph'][1]['@type'], 'FAQPage');
  assert.equal(jsonLd['@graph'][1].mainEntity.length, FAQ_ITEMS.length);
});

test('parseAppPage and pageToPath handle real multi-page path routing cleanly', () => {
  assert.equal(parseAppPage('/'), 'properties');
  assert.equal(parseAppPage('/properties'), 'properties');
  assert.equal(parseAppPage('/locations'), 'locations');
  assert.equal(parseAppPage('/guides?topic=tax'), 'guides');
  assert.equal(parseAppPage('/services'), 'services');
  assert.equal(parseAppPage('/reviews'), 'reviews');
  assert.equal(parseAppPage('#/locations'), 'locations');
  assert.equal(parseAppPage('/unknown'), 'properties');

  assert.equal(pageToPath('properties'), '/');
  assert.equal(pageToPath('locations'), '/locations');
  assert.equal(pageToPath('guides'), '/guides');
});

test('getFaqsForPage returns contextual FAQs for each dedicated page', () => {
  const pages = ['properties', 'locations', 'services', 'reviews', 'guides'] as const;
  pages.forEach((page) => {
    const pageFaqs = getFaqsForPage(FAQ_ITEMS, page);
    assert.ok(pageFaqs.length >= 3, `Expected >= 3 FAQs for ${page}`);
    assert.ok(pageFaqs.every((f) => f.pages.includes(page)));
  });
});

test('classifyLocationSector classifies Kenyan hubs into residential, commercial, or land_coastal', () => {
  const karen = LOCATION_HUBS.find((h) => h.name === 'Karen');
  const westlands = LOCATION_HUBS.find((h) => h.name === 'Westlands');
  const diani = LOCATION_HUBS.find((h) => h.name === 'Nyali & Diani');
  assert.ok(karen && westlands && diani);
  assert.equal(classifyLocationSector(karen), 'residential');
  assert.equal(classifyLocationSector(westlands), 'commercial');
  assert.equal(classifyLocationSector(diani), 'land_coastal');
});

