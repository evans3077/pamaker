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
    intent: 'villas',
    query: 'Galleria',
    locationNode: 'Karen',
    minBedrooms: 4,
  });
  assert.equal(result.category, 'villas');
  assert.equal(result.purpose, 'all');
  assert.equal(result.query, 'Galleria');
  assert.equal(result.minBedrooms, 4);
  assert.deepEqual(result.locationNodes, ['Karen']);
  assert.equal(deriveHeroIntentFromFilters(result), 'villas');
  assert.equal(
    deriveHeroIntentFromFilters({ ...DEFAULT_FILTERS, purpose: 'sale' }),
    'sale'
  );
  assert.equal(
    deriveHeroIntentFromFilters({ ...DEFAULT_FILTERS, purpose: 'rent' }),
    'rent'
  );
  assert.equal(
    deriveHeroIntentFromFilters({ ...DEFAULT_FILTERS, purpose: 'short-stay' }),
    'short-stay'
  );
});

test('filterProperties filters by apartments category, lift, swimmingPool, dsq, and minBedrooms', () => {
  const apartments = filterProperties(PROPERTIES, {
    ...DEFAULT_FILTERS,
    category: 'apartments',
    lift: true,
    swimmingPool: true,
    dsq: true,
    minBedrooms: 4,
  });
  assert.equal(apartments.length, 3);
  assert.deepEqual(
    apartments.map((a) => a.refCode),
    ['PM-LOR-104', 'PM-LOR-106', 'PM-KIL-108']
  );
});

test('filterProperties filters residential villas by DSQ, allEnsuite, and location node', () => {
  const villas = filterProperties(PROPERTIES, {
    ...DEFAULT_FILTERS,
    category: 'villas',
    locationNodes: ['Runda'],
    dsq: true,
    allEnsuite: true,
  });
  assert.equal(villas.length, 1);
  assert.equal(villas[0].refCode, 'PM-RUN-101');
});

test('filterProperties applies map bounding box accurately', () => {
  const loreshoOnly = filterProperties(PROPERTIES, DEFAULT_FILTERS, {
    north: -1.24,
    south: -1.25,
    east: 36.77,
    west: 36.76,
  });
  assert.equal(loreshoOnly.length, 2);
  assert.ok(loreshoOnly.every((p) => p.locationNode === 'Loresho'));
});

test('sortProperties sorts by price descending and size descending', () => {
  const bySize = sortProperties(PROPERTIES, 'size_desc');
  assert.equal(bySize[0].refCode, 'PM-RDG-103');

  const byPrice = sortProperties(PROPERTIES, 'price_desc');
  assert.equal(byPrice[0].refCode, 'PM-RUN-101');
});

test('formatPropertyPrice handles KES, USD, monthly rent, sale prices, and compact map pins', () => {
  const monthlyApt = PROPERTIES[11]; // PM-KLM-112, 80,000 KES / mo
  assert.equal(formatPropertyPrice(monthlyApt, 'KES'), 'KES 80,000 / mo');
  assert.equal(formatPropertyPrice(monthlyApt, 'KES', true), 'KES 80K');

  const penthouse = PROPERTIES[4]; // PM-MAT-105, USD 6,500 / mo
  assert.equal(formatPropertyPrice(penthouse, 'USD'), '$ 6,500 / mo');
  assert.equal(formatPropertyPrice(penthouse, 'KES', true), 'KES 839K');

  const villa = PROPERTIES[0]; // PM-RUN-101, KES 150M
  assert.equal(formatPropertyPrice(villa, 'KES', true), 'KES 150M');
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

test('formatSpecSummary returns residential category-specific metrics cleanly', () => {
  const penthouseSpecs = formatSpecSummary(PROPERTIES[4]); // PM-MAT-105
  assert.ok(penthouseSpecs.includes('5 Bed'));
  assert.ok(penthouseSpecs.includes('Private Lift'));
  assert.ok(penthouseSpecs.includes('5,400 Sq. Ft.'));

  const villaSpecs = formatSpecSummary(PROPERTIES[0]); // PM-RUN-101
  assert.ok(villaSpecs.includes('4 Bed'));
  assert.ok(villaSpecs.includes('DSQ'));
  assert.ok(villaSpecs.includes('0.25 Acre'));
});

test('buildWhatsAppInquiryUrl, buildBatchShortlistWhatsAppUrl, buildBookingWhatsAppUrl, buildViewingCalendarUrl, buildSharePinWhatsAppUrl, and buildGoogleMapsDirectionsUrl encode details and canonical listing links', () => {
  const url = buildWhatsAppInquiryUrl(PROPERTIES[0], 'KES', 'https://pamakerhomes.co.ke');
  assert.ok(url.includes('PM-RUN-101'));
  assert.ok(url.includes('https://wa.me/254712942742'));
  assert.ok(
    decodeURIComponent(url).includes(
      `https://pamakerhomes.co.ke/property/${PROPERTIES[0].slug}`
    )
  );

  const batchUrl = buildBatchShortlistWhatsAppUrl(
    [PROPERTIES[0], PROPERTIES[1]],
    'USD',
    '+254 712 942 742',
    'https://pamakerhomes.co.ke'
  );
  assert.ok(batchUrl.startsWith('https://wa.me/254712942742?text='));
  assert.ok(decodeURIComponent(batchUrl).includes('PM-RUN-101'));
  assert.ok(decodeURIComponent(batchUrl).includes('PM-PEP-102'));
  assert.ok(decodeURIComponent(batchUrl).includes('1,124,031'));
  assert.ok(decodeURIComponent(batchUrl).includes(`/property/${PROPERTIES[0].slug}`));
  assert.ok(decodeURIComponent(batchUrl).includes(`/property/${PROPERTIES[1].slug}`));

  const bookingUrl = buildBookingWhatsAppUrl({
    property: PROPERTIES[1],
    currency: 'KES',
    deskWhatsapp: '254712942742',
    bookingRef: 'SE-VW-1024',
    fullName: 'Grace Mwangi',
    preferredDate: '2026-12-20',
    tourMode: 'in_person',
    siteOrigin: 'https://pamakerhomes.co.ke',
  });
  assert.ok(bookingUrl.startsWith('https://wa.me/254712942742?text='));
  assert.ok(decodeURIComponent(bookingUrl).includes('SE-VW-1024'));
  assert.ok(decodeURIComponent(bookingUrl).includes('PM-PEP-102'));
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

  const sharePin = buildSharePinWhatsAppUrl(PROPERTIES[0], 'https://pamakerhomes.co.ke');
  assert.ok(sharePin.includes('PM-RUN-101'));
  assert.ok(sharePin.includes('Limuru%20Road'));
  assert.ok(decodeURIComponent(sharePin).includes(`/property/${PROPERTIES[0].slug}`));

  const dirUrl = buildGoogleMapsDirectionsUrl(PROPERTIES[0]);
  assert.ok(dirUrl.includes('destination=-1.2165,36.8142'));
});

test('computeVerticalCounts, computeNodeInventoryStats, and buildAgencyJsonLd produce valid aggregates', () => {
  const counts = computeVerticalCounts(PROPERTIES);
  assert.equal(
    counts.apartments + counts.penthouses + counts.villas + counts['short-stay'],
    PROPERTIES.length
  );

  const westlands = computeNodeInventoryStats(PROPERTIES, 'Westlands');
  assert.equal(westlands.count, 3);

  const jsonLd = JSON.parse(
    buildAgencyJsonLd({
      brandName: 'Pamaker Homes & Properties Kenya',
      officeAddress: 'Nairobi, Kenya',
      phone: '+254712942742',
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

test('classifyLocationSector classifies Nairobi hubs into luxury_villas, urban_suites, or growth_corridors', () => {
  const karen = LOCATION_HUBS.find((h) => h.name === 'Karen');
  const westlands = LOCATION_HUBS.find((h) => h.name === 'Westlands');
  const kiambu = LOCATION_HUBS.find((h) => h.name === 'Kiambu Road & Kitengela');
  assert.ok(karen && westlands && kiambu);
  assert.equal(classifyLocationSector(karen), 'luxury_villas');
  assert.equal(classifyLocationSector(westlands), 'urban_suites');
  assert.equal(classifyLocationSector(kiambu), 'growth_corridors');
});

