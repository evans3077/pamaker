import { beforeEach, describe, expect, test } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { PROPERTIES } from '../data/properties';
import { ViewingBookingModal } from './ViewingBookingModal';
import { PropertyDetailModal } from './PropertyDetailModal';
import { FaqSection } from './FaqSection';
import { FilterSidebar } from './FilterSidebar';
import { DEFAULT_FILTERS } from '../utils/propertySearch';
import { useState } from 'react';

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
});

function ModalFocusHarness() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Launch Booking Trigger
      </button>
      <ViewingBookingModal
        isOpen={open}
        onClose={() => setOpen(false)}
        property={PROPERTIES[0]}
        currency="KES"
      />
    </div>
  );
}

function NestedLightboxHarness() {
  const [selected, setSelected] = useState<typeof PROPERTIES[0] | null>(null);
  return (
    <div>
      <button type="button" onClick={() => setSelected(PROPERTIES[0])}>
        Open Quick Dossier
      </button>
      <PropertyDetailModal
        property={selected}
        currency="KES"
        onClose={() => setSelected(null)}
        onBookViewing={() => {}}
      />
    </div>
  );
}

describe('Phase 4 Accessibility, Keyboard Focus & Route Context Suite', () => {
  test('ViewingBookingModal traps Tab focus, closes on Escape, and restores trigger focus', () => {
    render(
      <MemoryRouter>
        <ModalFocusHarness />
      </MemoryRouter>
    );

    const trigger = screen.getByRole('button', { name: 'Launch Booking Trigger' });
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog', {
      name: /schedule a property viewing/i,
    });
    expect(dialog).toBeInTheDocument();
    // Initial focus moves inside dialog
    expect(dialog.contains(document.activeElement)).toBe(true);

    const submitBtn = within(dialog).getByRole('button', {
      name: /confirm viewing request/i,
    });
    const closeBtn = within(dialog).getByRole('button', {
      name: /close viewing booking modal/i,
    });

    // Tab at last focusable wraps to first
    submitBtn.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(closeBtn);

    // Shift+Tab at first focusable wraps to last
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(submitBtn);

    // Escape closes dialog and restores trigger focus
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: /schedule a property viewing/i })
    ).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  test('PropertyDetailModal keeps parent open when Escape dismisses nested Lightbox first', () => {
    render(
      <MemoryRouter>
        <NestedLightboxHarness />
      </MemoryRouter>
    );

    const trigger = screen.getByRole('button', { name: 'Open Quick Dossier' });
    trigger.focus();
    fireEvent.click(trigger);

    const titleRegex = new RegExp(
      PROPERTIES[0].title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i'
    );
    const dossierDialog = screen.getByRole('dialog', {
      name: titleRegex,
    });
    expect(dossierDialog).toBeInTheDocument();

    // Open Lightbox via gallery counter button
    const expandBtn = within(dossierDialog).getByRole('button', {
      name: /1\/\d+ photos/i,
    });
    fireEvent.click(expandBtn);

    const lightbox = screen.getByRole('dialog', {
      name: /photo gallery/i,
    });
    expect(lightbox).toBeInTheDocument();

    // First Escape closes Lightbox only, keeping PropertyDetailModal mounted
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /photo gallery/i })).toBeNull();
    expect(
      screen.getByRole('dialog', { name: titleRegex })
    ).toBeInTheDocument();

    // Second Escape closes PropertyDetailModal and restores opener focus
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: titleRegex })
    ).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  test('ShortlistDrawer and ListPropertyModal dismiss cleanly on Escape inside App', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    const savedBtn = screen.getByRole('button', {
      name: /open saved shortlist/i,
    });
    savedBtn.focus();
    fireEvent.click(savedBtn);
    const shortlistDialog = await screen.findByRole(
      'dialog',
      {
        name: /saved property shortlist/i,
      },
      { timeout: 3500 }
    );
    expect(shortlistDialog).toBeInTheDocument();
    await waitFor(() => {
      expect(shortlistDialog.contains(document.activeElement)).toBe(true);
    });

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: /saved property shortlist/i })
    ).toBeNull();
    expect(document.activeElement).toBe(savedBtn);

    const listBtn = screen.getByRole('button', { name: /list your property/i });
    listBtn.focus();
    fireEvent.click(listBtn);
    const listDialog = await screen.findByRole(
      'dialog',
      {
        name: /list a kenyan property/i,
      },
      { timeout: 3500 }
    );
    expect(listDialog).toBeInTheDocument();
    await waitFor(() => {
      expect(listDialog.contains(document.activeElement)).toBe(true);
    });

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: /list a kenyan property/i })
    ).toBeNull();
    expect(document.activeElement).toBe(listBtn);
  });

  test('PropertyGrid exposes polite aria-live pagination count, Show More expansion, and corridor recovery in empty state', () => {
    render(
      <MemoryRouter initialEntries={['/?q=nonexistentkenyacountyz']}>
        <App />
      </MemoryRouter>
    );

    const liveStatus = screen.getByText(/0 verified listings/i);
    expect(liveStatus).toHaveAttribute('aria-live', 'polite');

    const emptyStatus = screen.getByRole('status');
    expect(emptyStatus).toHaveTextContent(/no matching residences/i);

    // Click Karen recovery suggestion -> restores Karen results (4 listings)
    fireEvent.click(within(emptyStatus).getByRole('button', { name: 'Karen' }));
    expect(screen.getByText(/Showing 1–4 of 4 verified listings/i)).toBeInTheDocument();

    // Reset via Clear all chip -> renders first 6 of 22 and expands to 12 on Show More
    fireEvent.click(screen.getByRole('button', { name: /Clear all/i }));
    expect(screen.getByText(/Showing 1–6 of 22 verified listings/i)).toBeInTheDocument();
    const showMoreBtn = screen.getByRole('button', {
      name: /Show 6 More Properties/i,
    });
    fireEvent.click(showMoreBtn);
    expect(screen.getByText(/Showing 1–12 of 22 verified listings/i)).toBeInTheDocument();
  });

  test('PropertyGrid automatically loads more listings when scroll sentinel intersects viewport', () => {
    const originalIO = globalThis.IntersectionObserver;
    const ioCallbacks: ((entries: Partial<IntersectionObserverEntry>[]) => void)[] =
      [];

    globalThis.IntersectionObserver = class {
      constructor(cb: (entries: Partial<IntersectionObserverEntry>[]) => void) {
        ioCallbacks.push(cb);
      }
      observe() {}
      disconnect() {}
      unobserve() {}
    } as unknown as typeof IntersectionObserver;

    try {
      render(
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      );

      expect(
        screen.getByText(/Showing 1–6 of 22 verified listings/i)
      ).toBeInTheDocument();

      // Trigger intersection on grid sentinel -> automatically loads next 6 without click
      act(() => {
        for (const cb of ioCallbacks) {
          cb([{ isIntersecting: true }]);
        }
      });
      expect(
        screen.getByText(/Showing 1–12 of 22 verified listings/i)
      ).toBeInTheDocument();
    } finally {
      globalThis.IntersectionObserver = originalIO;
    }
  });

  test('FaqSection toggles disclosure panels with valid aria-controls and topic scope', () => {
    render(<FaqSection pageContext="guides" />);

    const scopeAll = screen.getByRole('button', { name: /all kenyan faqs/i });
    const buttons = screen
      .getAllByRole('button')
      .filter((btn) => btn.hasAttribute('aria-expanded'));
    expect(buttons.length).toBeGreaterThan(0);

    const first = buttons[0];
    const panelId = first.getAttribute('aria-controls');
    expect(panelId).toBeTruthy();
    expect(first).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(panelId!)).toBeInTheDocument();

    fireEvent.click(first);
    expect(first).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(scopeAll);
    const expandedCount = screen
      .getAllByRole('button')
      .filter((btn) => btn.hasAttribute('aria-expanded')).length;
    expect(expandedCount).toBeGreaterThan(buttons.length);
  });

  test('ContextualConversionBand adapts outside footer across /locations, /services, /reviews, /guides, and /property/:slug', () => {
    const routes: { path: string; cta: RegExp }[] = [
      { path: '/locations', cta: /Request Neighborhood Shortlist/i },
      { path: '/services', cta: /Request Advisory Proposal/i },
      { path: '/reviews', cta: /Connect with an Advisor/i },
      { path: '/guides', cta: /Request Custom Yield Sheet/i },
      {
        path: '/property/4-bedroom-all-ensuite-house-sale-karen-warai-south-pm-103',
        cta: /Request Property Callback/i,
      },
    ];

    for (const r of routes) {
      const { unmount } = render(
        <MemoryRouter initialEntries={[r.path]}>
          <App />
        </MemoryRouter>
      );

      const band = screen.getByRole('region', {
        name: /advisor callback and inquiry form/i,
      });
      const footer = screen.getByRole('contentinfo');
      expect(footer.contains(band)).toBe(false);
      expect(within(band).getByRole('button', { name: r.cta })).toBeInTheDocument();

      unmount();
    }
  });

  test('Semantic corridor landing routes pre-apply filters and display neighborhood context banner', () => {
    render(
      <MemoryRouter initialEntries={['/villas/karen']}>
        <App />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', {
        name: /Karen Luxury Villas & Multi-Acre Estates/i,
      })
    ).toBeInTheDocument();
    expect(document.title).toMatch(/Karen Luxury Villas/i);
    expect(screen.getAllByText(/PM-101/i).length).toBeGreaterThanOrEqual(1);
  });

  test('Phase C upgrades appear cleanly across Locations, Services, Guides, Reviews, Footer, and Property Detail print view', async () => {
    const locations = render(
      <MemoryRouter initialEntries={['/locations']}>
        <App />
      </MemoryRouter>
    );
    expect((await screen.findAllByText(/Best For:/i)).length).toBeGreaterThanOrEqual(8);
    const footer = screen.getByRole('contentinfo');
    expect(
      within(footer).getByRole('link', {
        name: /Primary Viewing & WhatsApp: \+254 712 942 742/i,
      })
    ).toHaveAttribute('href', expect.stringContaining('wa.me/254712942742'));
    expect(
      within(footer).getByRole('link', {
        name: /Investment & Diaspora Advisory: \+254 785 396 824/i,
      })
    ).toHaveAttribute('href', expect.stringContaining('wa.me/254785396824'));
    expect(
      within(footer).getByText(
        /Pamaker Homes & Properties Kenya · @pamaker_ke · Westside Residency, Muringa Rd, Kilimani, Nairobi/i
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Pamaker Homes on Instagram/i })
    ).toHaveAttribute('href', 'https://www.instagram.com/pamaker_ke/');
    expect(
      screen.getByRole('link', { name: /Pamaker Homes on Threads/i })
    ).toHaveAttribute('href', 'https://www.threads.net/@pamaker_ke');
    expect(
      screen.getByRole('link', { name: /Pamaker Homes on Facebook/i })
    ).toHaveAttribute('href', 'https://web.facebook.com/pamakerke');
    expect(
      screen.getByRole('link', { name: /Pamaker Homes on TikTok/i })
    ).toHaveAttribute('href', 'https://www.tiktok.com/@pamaker_ke');

    // Global FloatingWhatsAppButton exposes both desks cleanly
    const launcher = screen.getByRole('button', {
      name: /Open Pamaker WhatsApp advisory desks/i,
    });
    fireEvent.click(launcher);
    const waDialog = screen.getByRole('dialog', {
      name: /Pamaker Homes WhatsApp Desks/i,
    });
    expect(
      within(waDialog).getByRole('link', {
        name: /Primary Viewing Desk/i,
      })
    ).toHaveAttribute('href', expect.stringContaining('wa.me/254712942742'));
    expect(
      within(waDialog).getByRole('link', {
        name: /Investment & Diaspora Desk/i,
      })
    ).toHaveAttribute('href', expect.stringContaining('wa.me/254785396824'));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: /Pamaker Homes WhatsApp Desks/i })
    ).toBeNull();
    locations.unmount();

    const home = render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );
    const homeLauncher = screen.getByRole('button', {
      name: /Open Pamaker WhatsApp advisory desks/i,
    });
    expect(homeLauncher.parentElement?.className).toContain('hidden md:flex');

    // #property-sort remains labeled via sr-only on mobile and has accessible name
    const sortSelect = screen.getByLabelText(/Sort by|Sort properties/i);
    expect(sortSelect).toHaveAttribute('id', 'property-sort');
    const sortLabel = document.querySelector('label[for="property-sort"]');
    expect(sortLabel?.className).toContain('sr-only');

    // Hero slide dot indicators meet accessible touch-target wrapper sizing
    const firstDot = screen.getByRole('button', {
      name: /Show showcase property 1 of 5/i,
    });
    expect(firstDot.className).toContain('min-w-[32px]');
    expect(firstDot.className).toContain('min-h-[32px]');

    // Property card View Details links expose distinct property title + refCode in accessible name
    const viewDetailsLinks = screen.getAllByRole('link', {
      name: /View Details:/i,
    });
    expect(viewDetailsLinks.length).toBeGreaterThanOrEqual(1);
    expect(viewDetailsLinks[0].getAttribute('aria-label')).toMatch(/PM-\d+/);

    home.unmount();

    const services = render(
      <MemoryRouter initialEntries={['/services']}>
        <App />
      </MemoryRouter>
    );
    expect(
      await screen.findByRole('button', { name: /Request Home Valuation Pack/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Book Guided Residence Tour/i })
    ).toBeInTheDocument();
    services.unmount();

    const guides = render(
      <MemoryRouter initialEntries={['/guides']}>
        <App />
      </MemoryRouter>
    );
    expect(await screen.findByText(/Updated 18 Nov 2026/i)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Browse Kilimani Apartments/i })
    ).toHaveAttribute('href', '/apartments/kilimani');
    guides.unmount();

    const reviews = render(
      <MemoryRouter initialEntries={['/reviews']}>
        <App />
      </MemoryRouter>
    );
    expect(
      await screen.findByText(/Residential Letting · Zero Viewing Fees & Utility Audited/i)
    ).toBeInTheDocument();
    reviews.unmount();

    const detail = render(
      <MemoryRouter
        initialEntries={[
          '/property/4-bedroom-all-ensuite-house-sale-karen-warai-south-pm-103',
        ]}
      >
        <App />
      </MemoryRouter>
    );
    expect(
      await screen.findByRole('button', { name: /Print \/ Save PDF Dossier/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: /Breadcrumb/i })
    ).toBeInTheDocument();
    expect(
      document.querySelector('link[rel="canonical"]')?.getAttribute('href')
    ).toBe(
      'https://pamakerhomes.co.ke/property/4-bedroom-all-ensuite-house-sale-karen-warai-south-pm-103'
    );
    detail.unmount();
  });

  test('FilterSidebar supports collapsible filter groups, expand/collapse all, and desktop collapse', () => {
    let collapsed = false;
    render(
      <FilterSidebar
        filters={{ ...DEFAULT_FILTERS, locationNodes: ['Kilimani', 'Runda'] }}
        onChange={() => {}}
        onReset={() => {}}
        currency="KES"
        resultCount={4}
        isMobileDrawerOpen={false}
        onCloseMobileDrawer={() => {}}
        isDesktopVisible={true}
        onCollapseDesktop={() => {
          collapsed = true;
        }}
      />
    );

    const aside = screen.getByRole('complementary', {
      name: /Property Search Filters/i,
    });

    const intentBtn = within(aside).getByRole('button', {
      name: /Listing Intent/i,
    });
    const amenitiesBtn = within(aside).getByRole('button', {
      name: /Amenities & Utilities/i,
    });
    const neighborhoodsBtn = within(aside).getByRole('button', {
      name: /Nairobi Neighborhoods/i,
    });

    expect(intentBtn).toHaveAttribute('aria-expanded', 'true');
    expect(amenitiesBtn).toHaveAttribute('aria-expanded', 'false');
    expect(within(neighborhoodsBtn).getByText('2')).toBeInTheDocument();

    fireEvent.click(intentBtn);
    expect(intentBtn).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(amenitiesBtn);
    expect(amenitiesBtn).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(within(aside).getByRole('button', { name: /Expand all/i }));
    expect(intentBtn).toHaveAttribute('aria-expanded', 'true');
    const collapseAllBtn = within(aside).getByRole('button', {
      name: /Collapse all/i,
    });
    expect(collapseAllBtn).toBeInTheDocument();

    fireEvent.click(collapseAllBtn);
    expect(amenitiesBtn).toHaveAttribute('aria-expanded', 'false');
    const collapsedPanels = aside.querySelectorAll('[aria-hidden="true"]');
    expect(collapsedPanels.length).toBeGreaterThan(0);
    collapsedPanels.forEach((panel) => {
      if (panel.tagName.toLowerCase() === 'div') {
        expect(panel).toHaveAttribute('inert');
        expect(panel.className).toContain('invisible');
      }
    });

    fireEvent.click(
      within(aside).getByRole('button', { name: /Collapse filter panel/i })
    );
    expect(collapsed).toBe(true);
  });
});
