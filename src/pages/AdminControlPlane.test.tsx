import { beforeEach, describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { PROPERTIES } from '../data/properties';
import {
  applyCurrencyRateToProperties,
  computeListingStatusCounts,
  exportPropertiesAsJson,
  exportPropertiesAsTypeScript,
  filterPublicActiveListings,
  isPubliclyVisibleListing,
  resolveListingStatus,
} from '../utils/propertyStorage';
import {
  createDefaultSiteControlConfig,
  loadSiteControlConfig,
  resetSiteControlConfig,
  rollbackSiteControlConfig,
  saveSiteControlConfig,
  validateSiteControlConfig,
} from '../utils/siteControlStorage';

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
});

async function unlockAdminStudio(passcode = 'Pamaker2026!') {
  const input = await screen.findByLabelText(
    /Create Studio Passcode|Enter Studio Passcode/i
  );
  const confirmInput = screen.queryByLabelText(/Confirm Studio Passcode/i);
  if (confirmInput) {
    fireEvent.change(input, { target: { value: passcode } });
    fireEvent.change(confirmInput, { target: { value: passcode } });
    fireEvent.click(
      screen.getByRole('button', { name: /Set Passcode & Open Studio/i })
    );
  } else {
    fireEvent.change(input, { target: { value: passcode } });
    fireEvent.click(
      screen.getByRole('button', { name: /Unlock Control Plane/i })
    );
  }
  return screen.findByRole('heading', {
    level: 1,
    name: /Pamaker Homes Control Plane/i,
  });
}

describe('Pamaker /admin Production Control Plane & Lifecycle Storage', () => {
  test('unit helpers enforce listing lifecycle filtering, FX conversion, config rollback, and validation warnings', () => {
    expect(resolveListingStatus({ listingStatus: 'booked' })).toBe('booked');
    expect(resolveListingStatus({ statusLabel: 'Sold Out' })).toBe('sold');
    expect(resolveListingStatus({ statusLabel: 'Rented / Leased' })).toBe('rented');
    expect(resolveListingStatus({ statusLabel: 'Verified Listing' })).toBe('active');

    const sampleMix = [
      { ...PROPERTIES[0], listingStatus: 'active' as const },
      { ...PROPERTIES[1], listingStatus: 'sold' as const },
      { ...PROPERTIES[2], listingStatus: 'rented' as const },
      { ...PROPERTIES[3], listingStatus: 'booked' as const },
      { ...PROPERTIES[4], listingStatus: 'draft' as const },
    ];
    expect(isPubliclyVisibleListing(sampleMix[0])).toBe(true);
    expect(isPubliclyVisibleListing(sampleMix[1])).toBe(false);
    expect(filterPublicActiveListings(sampleMix)).toHaveLength(1);

    const counts = computeListingStatusCounts(sampleMix);
    expect(counts).toEqual({
      total: 5,
      active: 1,
      sold: 1,
      rented: 1,
      booked: 1,
      draft: 1,
    });

    // FX conversion updates KES->USD for KES listings and USD->KES for USD-native listings
    const adjusted = applyCurrencyRateToProperties(
      [PROPERTIES[0], PROPERTIES[1]],
      { defaultCurrency: 'KES', kesPerUsd: 150, autoConvertFromKes: true }
    );
    // PROPERTIES[0] is primaryCurrency USD (4,500)
    expect(adjusted[0].priceKes).toBe(4500 * 150);
    // PROPERTIES[1] is primaryCurrency KES (550,000)
    expect(adjusted[1].priceUsd).toBe(Math.round(550000 / 150));

    // Config save + rollback + reset
    const v1 = createDefaultSiteControlConfig();
    const v2 = {
      ...v1,
      currency: { ...v1.currency, kesPerUsd: 145 },
      hero: { ...v1.hero, headline: 'Custom Nairobi Spotlight' },
    };
    saveSiteControlConfig(v2, v1);
    expect(loadSiteControlConfig().currency.kesPerUsd).toBe(145);
    const rolledBack = rollbackSiteControlConfig();
    expect(rolledBack?.currency.kesPerUsd).toBe(129);
    expect(loadSiteControlConfig().hero.headline).toBe(v1.hero.headline);
    resetSiteControlConfig();
    expect(loadSiteControlConfig().currency.kesPerUsd).toBe(129);

    // Validation detects non-active hero listing, empty headline, bad FX, bad WhatsApp & domain
    const brokenConfig = {
      ...v1,
      hero: {
        ...v1.hero,
        headline: '   ',
        slidePropertyIds: [PROPERTIES[1].id],
      },
      currency: { ...v1.currency, kesPerUsd: 10 },
      desks: {
        ...v1.desks,
        localWhatsapp: '123',
        siteOrigin: 'http://insecure.local',
      },
    };
    const warnings = validateSiteControlConfig(brokenConfig, [
      { ...PROPERTIES[1], listingStatus: 'sold' },
    ]);
    const warningIds = warnings.map((w) => w.id);
    expect(warningIds).toContain('hero-inactive-ref');
    expect(warningIds).toContain('hero-no-active');
    expect(warningIds).toContain('hero-empty-headline');
    expect(warningIds).toContain('currency-invalid-fx');
    expect(warningIds).toContain('desk-local-wa');
    expect(warningIds).toContain('desk-origin');
  });

  test('marking listings sold/rented hides them from public grids, hero & detail pages while keeping them manageable in /admin', async () => {
    const firstApp = render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    );

    await unlockAdminStudio('Pamaker2026!');

    // Confirm plaintext passcode is never stored in localStorage or sessionStorage
    expect(window.sessionStorage.length).toBe(0);
    expect(
      window.localStorage.getItem('pamaker_studio_pin_hash_v1')
    ).not.toContain('Pamaker2026!');

    expect(
      screen.getByText(/22 public active · 22 total inventory/i)
    ).toBeInTheDocument();

    // Mark PM-102 (Hero slide 2) as Sold and PM-100 as Booked with reason + bookedUntil note
    const pm102Select = screen.getByLabelText(/Lifecycle status for PM-102/i);
    fireEvent.change(pm102Select, { target: { value: 'sold' } });

    const pm100Select = screen.getByLabelText(/Lifecycle status for PM-100/i);
    fireEvent.change(pm100Select, { target: { value: 'booked' } });

    // Open inline transition note for PM-100 and record reason + bookedUntil date
    fireEvent.click(screen.getByLabelText(/Transition note for PM-100/i));
    fireEvent.change(screen.getByLabelText(/Transition reason for PM-100/i), {
      target: { value: 'Escrow reservation cleared' },
    });
    fireEvent.change(screen.getByLabelText(/Booked until for PM-100/i), {
      target: { value: '2026-12-31' },
    });
    expect(screen.getByText(/Escrow reservation cleared/i)).toBeInTheDocument();
    expect(screen.getByText(/Until 2026-12-31/i)).toBeInTheDocument();

    expect(
      screen.getByText(/20 public active · 22 total inventory/i)
    ).toBeInTheDocument();

    // Validation warning appears because PM-102 is in Hero Slide List
    const warningBanner = screen.getByLabelText(
      /Configuration validation warnings/i
    );
    expect(warningBanner).toHaveTextContent(/PM-102 \(sold\)/i);

    // Filter tabs isolate Sold and Booked in /admin
    const statusFilterGroup = screen.getByRole('group', {
      name: /Filter inventory by lifecycle status/i,
    });
    fireEvent.click(within(statusFilterGroup).getByRole('button', { name: 'Sold (1)' }));
    expect(screen.getByText('PM-102')).toBeInTheDocument();
    expect(screen.queryByText('PM-100')).toBeNull();

    fireEvent.click(within(statusFilterGroup).getByRole('button', { name: 'Booked (1)' }));
    expect(screen.getByText('PM-100')).toBeInTheDocument();
    expect(screen.getByText(/Escrow reservation cleared/i)).toBeInTheDocument();

    // Navigating back to public search and returning within same SPA keeps session unlocked in memory
    fireEvent.click(screen.getByRole('button', { name: /Back to Public Search/i }));
    expect(
      await screen.findByText(/of 20 verified listings/i)
    ).toBeInTheDocument();
    expect(screen.queryByText(/Milima Road, Hardy Karen/i)).toBeNull();
    firstApp.unmount();

    // Verify direct /property/:slug navigation to sold PM-102 renders off-market notice
    const detailApp = render(
      <MemoryRouter
        initialEntries={[
          '/property/4-5-acre-freehold-estate-sale-hardy-karen-milima-road-pm-102',
        ]}
      >
        <App />
      </MemoryRouter>
    );
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /This Residence Is Marked Sold/i,
      })
    ).toBeInTheDocument();
    detailApp.unmount();

    // Fresh app mount does NOT auto-unlock via sessionStorage; prompts for passcode & persists transition note
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    );
    expect(
      screen.queryByRole('heading', {
        level: 1,
        name: /Pamaker Homes Control Plane/i,
      })
    ).toBeNull();
    await unlockAdminStudio('Pamaker2026!');

    expect(screen.getByText(/Escrow reservation cleared/i)).toBeInTheDocument();
    expect(screen.getByText(/Until 2026-12-31/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Lifecycle status for PM-102/i), {
      target: { value: 'active' },
    });
    expect(
      screen.getByText(/21 public active · 22 total inventory/i)
    ).toBeInTheDocument();
  });

  test('Hero & Copy and Filters & Corridors tabs update public HeroBanner, FilterSidebar, and corridor pages', async () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    );
    await unlockAdminStudio('Pamaker2026!');

    // Tab 2: Hero & Copy
    fireEvent.click(screen.getByRole('tab', { name: /Hero & Copy/i }));
    const headlineInput = screen.getByLabelText(/Hero Headline/i);
    fireEvent.change(headlineInput, {
      target: { value: 'Bespoke Kenyan Estates Curated Daily.' },
    });
    const quickDockCheckbox = screen.getByLabelText(
      /Show Hero Quick-Filter Dock/i
    );
    fireEvent.click(quickDockCheckbox);
    fireEvent.click(screen.getByRole('button', { name: /Apply Hero Settings/i }));
    expect(
      await screen.findByText(/Saved Hero Showcase slides, headline & collapse behavior/i)
    ).toBeInTheDocument();

    // Tab 3: Filters & Corridors
    fireEvent.click(screen.getByRole('tab', { name: /Filters & Corridors/i }));
    fireEvent.click(screen.getByLabelText(/Warehouses & Godowns/i));
    fireEvent.click(screen.getByLabelText('Runda'));
    fireEvent.change(screen.getByLabelText(/Heading for \/villas\/karen/i), {
      target: { value: 'Karen Private Acreage & Residences' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Apply Filters & Corridors/i })
    );
    expect(
      await screen.findByText(/Saved storefront filter options and neighborhood corridor presets/i)
    ).toBeInTheDocument();

    // Return to / and verify hero headline & hidden quick-filter dock + FilterSidebar options
    fireEvent.click(screen.getByRole('button', { name: /Back to Public Search/i }));
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Bespoke Kenyan Estates Curated Daily\./i,
      })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('group', { name: /quick search property vertical/i })
    ).toBeNull();

    const filtersAside = screen.getByRole('complementary', {
      name: /Property Search Filters/i,
    });
    expect(
      within(filtersAside).queryByLabelText(/Warehouses & Godowns/i)
    ).toBeNull();
    expect(within(filtersAside).queryByLabelText('Runda')).toBeNull();

    // Verify corridor page reflects updated heading
    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    fireEvent.click(within(nav).getByRole('link', { name: 'Locations' }));
    const guideLinks = await screen.findAllByRole(
      'link',
      {
        name: /Dedicated Guide & Search/i,
      },
      { timeout: 3500 }
    );
    const karenLink = guideLinks.find(
      (link) => link.getAttribute('href') === '/villas/karen'
    );
    expect(karenLink).toBeDefined();
    fireEvent.click(karenLink!);
    expect(
      await screen.findByRole(
        'heading',
        {
          level: 1,
          name: /Karen Private Acreage & Residences/i,
        },
        { timeout: 3500 }
      )
    ).toBeInTheDocument();
  });

  test('Currency & Desks tab recalculates FX rates, updates WhatsApp/origin, and supports bundle export, rollback, passcode rotation & reset', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const firstCurrencyApp = render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    );
    await unlockAdminStudio('Pamaker2026!');

    fireEvent.click(screen.getByRole('tab', { name: /Currency & Desks/i }));
    fireEvent.change(screen.getByLabelText(/Active KES per 1 USD Rate/i), {
      target: { value: '150' },
    });
    fireEvent.change(screen.getByLabelText(/Primary Viewing WhatsApp/i), {
      target: { value: '254799112233' },
    });
    fireEvent.change(screen.getByLabelText(/Production Share Domain/i), {
      target: { value: 'https://staging.pamakerhomes.co.ke' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Apply Currency & Desks/i })
    );

    expect(screen.getByText(/1 USD = KES 150/i)).toBeInTheDocument();
    expect(screen.getByText(/USD 100,000/i)).toBeInTheDocument();

    // Rotate passcode inside Currency & Desks tab
    fireEvent.change(screen.getByLabelText(/^Current Passcode$/i), {
      target: { value: 'Pamaker2026!' },
    });
    fireEvent.change(screen.getByLabelText(/^New Passcode/i), {
      target: { value: 'Pamaker2027#' },
    });
    fireEvent.change(screen.getByLabelText(/^Confirm New Passcode$/i), {
      target: { value: 'Pamaker2027#' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Update Passcode/i }));
    expect(
      await screen.findByText(/Studio passcode rotated and stored securely/i)
    ).toBeInTheDocument();

    // Export JSON bundle (AdminSnapshot shape)
    fireEvent.click(screen.getByRole('button', { name: /Export JSON/i }));
    expect(writeText).toHaveBeenCalledTimes(1);
    const exportedJson = JSON.parse(writeText.mock.calls[0][0] as string);
    expect(exportedJson.version).toBe('1.0');
    expect(typeof exportedJson.exportedAt).toBe('string');
    expect(exportedJson.summary.publiclyVisible).toBe(22);
    expect(exportedJson.siteControlConfig.currency.kesPerUsd).toBe(150);
    expect(exportedJson.siteControlConfig.desks.localWhatsapp).toBe('254799112233');
    expect(exportedJson.siteControlConfig.visibilityRules.excludedStatuses).toContain('sold');
    expect(exportedJson.siteControlConfig.hero.stripBehavior.hoverGraceMs).toBe(350);
    expect(exportedJson.siteControlConfig.filters.priceBrackets.length).toBeGreaterThan(0);
    expect(exportedJson.properties.length).toBe(22);

    // Export Control TS bundle helper sanity
    const tsOut = exportPropertiesAsTypeScript(
      exportedJson.properties,
      exportedJson.siteControlConfig
    );
    expect(tsOut).toContain('export const SITE_CONTROL_CONFIG: SiteControlConfig');
    expect(exportPropertiesAsJson(PROPERTIES, exportedJson.siteControlConfig)).toContain(
      'staging.pamakerhomes.co.ke'
    );

    // Navigate to public search and confirm WhatsApp CTA uses updated desk number
    fireEvent.click(screen.getByRole('button', { name: /Back to Public Search/i }));
    const whatsappLinks = await screen.findAllByRole('link', {
      name: /WhatsApp/i,
    });
    expect(
      whatsappLinks.some((a) =>
        (a.getAttribute('href') ?? '').includes('wa.me/254799112233')
      )
    ).toBe(true);
    firstCurrencyApp.unmount();

    // Return to /admin with rotated passcode and verify Rollback Config restores 1 USD = KES 129
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    );
    await unlockAdminStudio('Pamaker2027#');
    fireEvent.click(screen.getByRole('button', { name: /Rollback Config/i }));
    expect(screen.getByText(/1 USD = KES 129/i)).toBeInTheDocument();

    // Reset Defaults flow
    fireEvent.click(screen.getByRole('button', { name: /Reset Defaults/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Reset All/i }));
    expect(
      screen.getByText(/Reset inventory and site configuration to defaults/i)
    ).toBeInTheDocument();
  });

  test('admin UI blocks unsafe image URLs, SVG uploads, and non-HTTPS production origins', async () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    );
    await unlockAdminStudio('Pamaker2026!');

    // Unsafe javascript: image URL is blocked cleanly
    const imageUrlInput = screen.getByLabelText(/Paste image path or URL/i);
    fireEvent.change(imageUrlInput, {
      target: { value: 'javascript:alert(1)' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add URL/i }));
    expect(
      await screen.findByText(/Only HTTPS image URLs, local \/\.\.\. asset paths/i)
    ).toBeInTheDocument();

    // SVG upload is rejected cleanly
    const fileInput = screen.getByLabelText(/Upload Property Images/i);
    const svgFile = new File(['<svg onload="alert(1)"/>'], 'evil.svg', {
      type: 'image/svg+xml',
    });
    fireEvent.change(fileInput, { target: { files: [svgFile] } });
    expect(await screen.findByText(/unsupported file type/i)).toBeInTheDocument();

    // Valid raster upload is processed cleanly through the WebP upload optimizer
    const validPng = new File([new Uint8Array([137, 80, 78, 71])], 'living-room.png', {
      type: 'image/png',
    });
    fireEvent.change(fileInput, { target: { files: [validPng] } });
    expect(
      await screen.findByAltText(/Listing upload 1/i)
    ).toBeInTheDocument();

    // Non-HTTPS production origin is rejected cleanly
    fireEvent.click(screen.getByRole('tab', { name: /Currency & Desks/i }));
    fireEvent.change(screen.getByLabelText(/Production Share Domain/i), {
      target: { value: 'http://insecure.example.com' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Apply Currency & Desks/i })
    );
    expect(
      await screen.findByText(/Production share domain must be a valid https:\/\/ origin/i)
    ).toBeInTheDocument();
  });
});

