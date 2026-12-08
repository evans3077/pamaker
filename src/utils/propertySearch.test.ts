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

test('filterProperties filters by apartments category, lift, swimmingPool, and minBedrooms', () => {
  const apartments = filterProperties(PROPERTIES, {
    ...DEFAULT_FILTERS,
    category: 'apartments',
    lift: true,
    swimmingPool: true,
    minBedrooms: 3,
  });
  assert.equal(apartments.length, 2);
  assert.deepEqual(
    apartments.map((a) => a.refCode),
    ['KE-APT-419', 'PM-APT-518']
  );
});

test('filterProperties filters residential villas by DSQ, allEnsuite, and location node', () => {
  const villas = filterProperties(PROPERTIES, {
    ...DEFAULT_FILTERS,
    category: 'villas',
    locationNodes: ['Karen'],
    dsq: true,
    allEnsuite: true,
  });
  assert.equal(villas.length, 1);
  assert.equal(villas[0].refCode, 'KE-RES-208');
});

test('filterProperties applies map bounding box accurately', () => {
  const westlandsOnly = filterProperties(PROPERTIES, DEFAULT_FILTERS, {
    north: -1.25,
    south: -1.275,
    east: 36.82,
    west: 36.795,
  });
  assert.equal(westlandsOnly.length, 2);
  assert.ok(westlandsOnly.every((p) => p.locationNode === 'Westlands'));
});

test('sortProperties sorts by price descending and size descending', () => {
  const bySize = sortProperties(PROPERTIES, 'size_desc');
  assert.equal(bySize[0].refCode, 'KE-RES-208');

  const byPrice = sortProperties(PROPERTIES, 'price_desc');
  assert.equal(byPrice[0].refCode, 'KE-RES-208');
});

test('formatPropertyPrice handles KES, USD, monthly rent, nightly short-stay, and compact map pins', () => {
  const monthlyApt = PROPERTIES[0];
  assert.equal(formatPropertyPrice(monthlyApt, 'KES'), 'KES 195,000 / mo');
  assert.equal(formatPropertyPrice(monthlyApt, 'KES', true), 'KES 195K');

  const shortStay = PROPERTIES[8]; // PM-AIR-601, 9500 KES / 74 USD per night
  assert.equal(formatPropertyPrice(shortStay, 'KES'), 'KES 9,500 / night');
  assert.equal(formatPropertyPrice(shortStay, 'KES', true), 'KES 9.5K/nt');
  assert.equal(formatPropertyPrice(shortStay, 'USD', true), '$ 74/nt');

  const villa = PROPERTIES[1];
  assert.equal(formatPropertyPrice(villa, 'KES', true), 'KES 98M');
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
  const aptSpecs = formatSpecSummary(PROPERTIES[0]);
  assert.ok(aptSpecs.includes('2 Bed'));
  assert.ok(aptSpecs.includes('All En-Suite'));
  assert.ok(aptSpecs.includes('1,680 Sq. Ft.'));

  const villaSpecs = formatSpecSummary(PROPERTIES[1]);
  assert.ok(villaSpecs.includes('5 Bed'));
  assert.ok(villaSpecs.includes('DSQ'));
  assert.ok(villaSpecs.includes('0.5 Acre'));
});

test('buildWhatsAppInquiryUrl, buildBatchShortlistWhatsAppUrl, buildBookingWhatsAppUrl, buildViewingCalendarUrl, buildSharePinWhatsAppUrl, and buildGoogleMapsDirectionsUrl encode details and canonical listing links', () => {
  const url = buildWhatsAppInquiryUrl(PROPERTIES[0], 'KES', 'https://pamakerhomes.co.ke');
  assert.ok(url.includes('PM-APT-104'));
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
  assert.ok(decodeURIComponent(batchUrl).includes('PM-APT-104'));
  assert.ok(decodeURIComponent(batchUrl).includes('KE-RES-208'));
  assert.ok(decodeURIComponent(batchUrl).includes('759,690'));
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

  const sharePin = buildSharePinWhatsAppUrl(PROPERTIES[0], 'https://pamakerhomes.co.ke');
  assert.ok(sharePin.includes('PM-APT-104'));
  assert.ok(sharePin.includes('Chiromo%20Lane'));
  assert.ok(decodeURIComponent(sharePin).includes(`/property/${PROPERTIES[0].slug}`));

  const dirUrl = buildGoogleMapsDirectionsUrl(PROPERTIES[0]);
  assert.ok(dirUrl.includes('destination=-1.271,36.794'));
});

test('computeVerticalCounts, computeNodeInventoryStats, and buildAgencyJsonLd produce valid aggregates', () => {
  const counts = computeVerticalCounts(PROPERTIES);
  assert.equal(
    counts.apartments + counts.penthouses + counts.villas + counts['short-stay'],
    PROPERTIES.length
  );

  const westlands = computeNodeInventoryStats(PROPERTIES, 'Westlands');
  assert.equal(westlands.count, 2);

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

