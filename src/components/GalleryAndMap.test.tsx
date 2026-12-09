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
        initialEntries={[
          '/property/5-bedroom-family-house-rent-nyari-south-pm-100',
        ]}
      >
        <App />
      </MemoryRouter>
    );

    // Rental property displays tenancy verification (never Ardhisasa / title deeds)
    expect(
      await screen.findByText(/Kenyan Compliance & Tenancy Verification/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Landlord Mandate & Tenancy Vetted/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Ministry of Lands Ardhisasa platform/i)
    ).not.toBeInTheDocument();
    expect(
      screen.getAllByText(/400m Privacy Zone/i).length
    ).toBeGreaterThanOrEqual(2);

    // Filmstrip renders exactly 5 thumbnails in a single row (avoiding vertical scroll fatigue)
    const filmstrip = screen.getByRole('group', {
      name: /Property gallery filmstrip/i,
    });
    expect(within(filmstrip).getAllByRole('button')).toHaveLength(5);

    // Switch thumbnail to photo 2
    const thumb2 = within(filmstrip).getByRole('button', {
      name: /Preview photo 2:/i,
    });
    fireEvent.click(thumb2);
    expect(screen.getByText(/Photo 2 of 13/i)).toBeInTheDocument();

    // Clicking the 5th "+9" filmstrip tile opens Lightbox directly at Photo 5
    const moreTileBtn = within(filmstrip).getByRole('button', {
      name: /Open full-screen gallery for 9 more photos/i,
    });
    fireEvent.click(moreTileBtn);
    const moreDialog = screen.getByRole('dialog', {
      name: /5-Bedroom Family House to Let in Nyari South.*photo gallery/i,
    });
    expect(within(moreDialog).getByText(/Photo 5 of 13/i)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });

    // Open Lightbox via View all photos button
    const openBtn = screen.getByRole('button', {
      name: /View all 13 photos/i,
    });
    openBtn.focus();
    fireEvent.click(openBtn);

    const dialog = screen.getByRole('dialog', {
      name: /5-Bedroom Family House to Let in Nyari South.*photo gallery/i,
    });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/Photo 2 of 13/i)).toBeInTheDocument();

    // Ensure full-screen lightbox hero photo is not trapped in a rigid aspect-[16/10] box
    expect(dialog.innerHTML).not.toContain('aspect-[16/10]');

    // ArrowRight -> Photo 3, ArrowLeft -> Photo 2
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(within(dialog).getByText(/Photo 3 of 13/i)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(within(dialog).getByText(/Photo 2 of 13/i)).toBeInTheDocument();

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

    // Click separated Westlands pins individually (prop-11 & prop-12)
    const pin11 = within(mapPane).getByRole('button', {
      name: /Luxury 3-Bedroom Apartment \(142\.43 SQM\) for Sale on Rhapta Road, Westlands/i,
    });
    fireEvent.click(pin11);
    expect(
      within(mapPane).queryByLabelText(/Map pin category legend/i)
    ).not.toBeInTheDocument();

    const popover = within(mapPane).getByRole('dialog', {
      name: /Map preview for Luxury 3-Bedroom Apartment \(142\.43 SQM\) for Sale on Rhapta Road, Westlands/i,
    });
    expect(popover).toBeInTheDocument();
    expect(
      within(popover).getByRole('link', { name: /Full Dossier/i })
    ).toHaveAttribute(
      'href',
      '/property/3-bedroom-luxury-apartment-sale-rhapta-road-westlands-pm-111'
    );

    const pin12 = within(mapPane).getByRole('button', {
      name: /Luxury Furnished 2-Bedroom Apartment at GTC Residences, Westlands/i,
    });
    fireEvent.click(pin12);
    expect(
      within(mapPane).getByRole('dialog', {
        name: /Map preview for Luxury Furnished 2-Bedroom Apartment at GTC Residences, Westlands/i,
      })
    ).toBeInTheDocument();

    // Escape closes popover and restores focus to triggering pin
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(within(mapPane).queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => {
      expect(document.activeElement).toBe(pin12);
    });
  });

  test('SplitSearchLayout defaults mobile/tablet to List view and toggles full-screen Map overlay cleanly', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    const tabletGroup = screen.getByRole('group', {
      name: /Tablet list and map switcher/i,
    });
    const listBtn = within(tabletGroup).getByRole('button', {
      name: /List View/i,
    });
    const mapBtn = within(tabletGroup).getByRole('button', {
      name: /Map View/i,
    });

    expect(listBtn).toHaveAttribute('aria-pressed', 'true');
    expect(mapBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(mapBtn);
    expect(mapBtn).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: /List View \(22\)/i })
    ).toBeInTheDocument();
    expect(window.localStorage.getItem('pamaker_mobile_view_v1')).toBeNull();

    fireEvent.click(listBtn);
    expect(listBtn).toHaveAttribute('aria-pressed', 'true');
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  test('Sale property displays Kenyan Compliance & Title Verification with Ardhisasa platform details', async () => {
    render(
      <MemoryRouter
        initialEntries={[
          '/property/4-5-acre-freehold-estate-sale-hardy-karen-milima-road-pm-102',
        ]}
      >
        <App />
      </MemoryRouter>
    );

    expect(
      await screen.findByText(/Kenyan Compliance & Title Verification/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Ministry of Lands Ardhisasa platform/i)
    ).toBeInTheDocument();
  });
});
