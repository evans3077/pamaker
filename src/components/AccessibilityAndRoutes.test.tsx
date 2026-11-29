import { beforeEach, describe, expect, test } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { PROPERTIES } from '../data/properties';
import { ViewingBookingModal } from './ViewingBookingModal';
import { PropertyDetailModal } from './PropertyDetailModal';
import { FaqSection } from './FaqSection';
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

    const dossierDialog = screen.getByRole('dialog', {
      name: new RegExp(PROPERTIES[0].title, 'i'),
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
      screen.getByRole('dialog', { name: new RegExp(PROPERTIES[0].title, 'i') })
    ).toBeInTheDocument();

    // Second Escape closes PropertyDetailModal and restores opener focus
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: new RegExp(PROPERTIES[0].title, 'i') })
    ).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  test('ShortlistDrawer and ListPropertyModal dismiss cleanly on Escape inside App', () => {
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
    expect(
      screen.getByRole('dialog', { name: /saved property shortlist/i })
    ).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: /saved property shortlist/i })
    ).toBeNull();
    expect(document.activeElement).toBe(savedBtn);

    const listBtn = screen.getByRole('button', { name: /list your property/i });
    listBtn.focus();
    fireEvent.click(listBtn);
    expect(
      screen.getByRole('dialog', { name: /list a kenyan property/i })
    ).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: /list a kenyan property/i })
    ).toBeNull();
    expect(document.activeElement).toBe(listBtn);
  });

  test('PropertyGrid exposes polite aria-live result count and status empty state', () => {
    render(
      <MemoryRouter initialEntries={['/?q=nonexistentkenyacountyz']}>
        <App />
      </MemoryRouter>
    );

    const liveStatus = screen.getByText(/0 verified listings/i);
    expect(liveStatus).toHaveAttribute('aria-live', 'polite');

    const emptyStatus = screen.getByRole('status');
    expect(emptyStatus).toHaveTextContent(/no matching properties/i);

    fireEvent.click(within(emptyStatus).getByRole('button', { name: /reset all filters/i }));
    expect(screen.getByText(/12 verified listings/i)).toBeInTheDocument();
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
      { path: '/locations', cta: /Request Corridor Shortlist/i },
      { path: '/services', cta: /Request Advisory Proposal/i },
      { path: '/reviews', cta: /Connect with an Advisor/i },
      { path: '/guides', cta: /Request Custom Cost Schedule/i },
      {
        path: '/property/5-bedroom-architectural-villa-karen',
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
});
