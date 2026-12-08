import { beforeEach, describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
});

describe('Phase 3 Gallery Lightbox, Trust Signals & Map Controls', () => {
  test('renders multi-photo gallery, Kenyan compliance explanations, and accessible Lightbox with keyboard navigation & focus restore', async () => {
    render(
      <MemoryRouter
        initialEntries={['/property/4-bedroom-luxury-villa-dsq-runda']}
      >
        <App />
      </MemoryRouter>
    );

    // Kenyan trust explanations surfaced clearly
    expect(
      await screen.findByText(/Kenyan Compliance & Title Verification/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Ministry of Lands Ardhisasa platform/i)
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/400m Privacy Zone/i).length
    ).toBeGreaterThanOrEqual(2);

    // Switch thumbnail to photo 2
    const thumb2 = screen.getByRole('button', { name: /Preview photo 2:/i });
    fireEvent.click(thumb2);
    expect(screen.getByText(/Photo 2 of 4/i)).toBeInTheDocument();

    // Open Lightbox via View all photos button
    const openBtn = screen.getByRole('button', {
      name: /View all 4 photos/i,
    });
    openBtn.focus();
    fireEvent.click(openBtn);

    const dialog = screen.getByRole('dialog', {
      name: /Brand-New 4-Bedroom Luxury Villa \+ DSQ in Runda.*photo gallery/i,
    });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/Photo 2 of 4/i)).toBeInTheDocument();

    // ArrowRight -> Photo 3, ArrowLeft -> Photo 2
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(within(dialog).getByText(/Photo 3 of 4/i)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(within(dialog).getByText(/Photo 2 of 4/i)).toBeInTheDocument();

    // Escape closes Lightbox and restores focus to opener
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: /photo gallery/i })
    ).not.toBeInTheDocument();

    await waitFor(() => {
      expect(document.activeElement).toBe(openBtn);
    });
  });

  test('InteractiveMapPane separates Westlands pins, exposes 4-way pan controls, supports Escape focus restore & skip-to-list, and renders Full Dossier link in popover', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    const mapPane = await screen.findByTestId('interactive-map-pane');
    expect(mapPane).toHaveAttribute('role', 'region');
    expect(
      within(mapPane).getByRole('button', {
        name: /Skip map to property list/i,
      })
    ).toBeInTheDocument();

    // 4-way pan pad + zoom + reset controls exist
    const panNorth = within(mapPane).getByRole('button', {
      name: /Pan map north/i,
    });
    const panEast = within(mapPane).getByRole('button', {
      name: /Pan map east/i,
    });
    const panSouth = within(mapPane).getByRole('button', {
      name: /Pan map south/i,
    });
    const panWest = within(mapPane).getByRole('button', {
      name: /Pan map west/i,
    });
    const resetBtn = within(mapPane).getByRole('button', {
      name: /Reset map view/i,
    });

    fireEvent.click(panNorth);
    fireEvent.click(panEast);
    fireEvent.click(panSouth);
    fireEvent.click(panWest);
    fireEvent.click(resetBtn);

    // Category legend visible prior to popover open
    expect(
      within(mapPane).getByLabelText(/Map pin category legend/i)
    ).toBeInTheDocument();

    // Click separated Westlands/Peponi pins individually (prop-2 & prop-10)
    const pin2 = within(mapPane).getByRole('button', {
      name: /Exclusive 6-Bedroom Architectural Luxury Villa on Peponi Road/i,
    });
    fireEvent.click(pin2);
    expect(
      within(mapPane).queryByLabelText(/Map pin category legend/i)
    ).not.toBeInTheDocument();

    const popover = within(mapPane).getByRole('dialog', {
      name: /Map preview for Exclusive 6-Bedroom Architectural Luxury Villa on Peponi Road/i,
    });
    expect(popover).toBeInTheDocument();
    expect(
      within(popover).getByRole('link', { name: /Full Dossier/i })
    ).toHaveAttribute(
      'href',
      '/property/6-bedroom-architectural-villa-peponi-road-westlands'
    );

    const pin10 = within(mapPane).getByRole('button', {
      name: /4-Bedroom All-En-Suite Apartment near Sarit Centre/i,
    });
    fireEvent.click(pin10);
    expect(
      within(mapPane).getByRole('dialog', {
        name: /Map preview for 4-Bedroom All-En-Suite Apartment near Sarit Centre/i,
      })
    ).toBeInTheDocument();

    // Escape closes popover and restores focus to triggering pin
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(within(mapPane).queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => {
      expect(document.activeElement).toBe(pin10);
    });
  });

  test('SplitSearchLayout renders tablet list/map switcher markup cleanly', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    const tabletGroup = screen.getByRole('group', {
      name: /Tablet list and map switcher/i,
    });
    const mapBtn = within(tabletGroup).getByRole('button', {
      name: /Map View/i,
    });
    fireEvent.click(mapBtn);
    expect(mapBtn).toHaveAttribute('aria-pressed', 'true');
    expect(window.localStorage.getItem('pamaker_mobile_view_v1')).toBe('map');

    const listBtn = within(tabletGroup).getByRole('button', {
      name: /List View/i,
    });
    fireEvent.click(listBtn);
    expect(listBtn).toHaveAttribute('aria-pressed', 'true');
    expect(window.localStorage.getItem('pamaker_mobile_view_v1')).toBe('list');
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });
});
