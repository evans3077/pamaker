import { beforeEach, describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { ViewingBookingModal } from './ViewingBookingModal';
import { PROPERTIES } from '../data/properties';

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
});

describe('Phase 2 Real Estate Conversion Flows & /property/:slug', () => {
  test('renders dedicated /property/:slug dossier page with mortgage calculator, wayfinding, and back-to-search filters', async () => {
    render(
      <MemoryRouter
        initialEntries={[
          '/property/4-bedroom-all-ensuite-house-sale-karen-warai-south-pm-103',
        ]}
      >
        <App />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Prime 4-Bedroom All-En-Suite House on 0\.6 Acres in Karen — Warai South/i,
      })
    ).toBeInTheDocument();
    expect(document.title).toContain('Karen');

    // Switch to Mortgage & Stamp Duty tab
    const calcTab = screen.getByRole('tab', {
      name: /Mortgage & Stamp Duty/i,
    });
    fireEvent.click(calcTab);
    expect(screen.getByText(/Estimated Monthly Mortgage/i)).toBeInTheDocument();
    expect(screen.getByText(/Kenya Stamp Duty \(4%\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Total Upfront Cash Required/i)).toBeInTheDocument();

    // Switch to Wayfinding tab
    const wayfindingTab = screen.getByRole('tab', {
      name: /Wayfinding & Directions/i,
    });
    fireEvent.click(wayfindingTab);
    expect(
      screen.getByText(/Langata Road onto Bogani Road/i)
    ).toBeInTheDocument();
  });

  test('navigating from filtered search card to /property/:slug preserves back-to-search filters', async () => {
    render(
      <MemoryRouter initialEntries={['/?category=villas&currency=USD']}>
        <App />
      </MemoryRouter>
    );

    const viewDetailsLink = screen.getAllByRole('link', {
      name: /View Details/i,
    })[0];
    fireEvent.click(viewDetailsLink);

    expect(
      await screen.findByRole(
        'link',
        { name: /Back to Search Results/i },
        { timeout: 3500 }
      )
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('link', { name: /Back to Search Results/i })
    );
    expect(
      screen.getByText(/Villas, Townhouses & Estates Across Nairobi/i)
    ).toBeInTheDocument();
  });

  test('hydrates ?saved= shortlist drawer, copies share URL, formats WhatsApp batch tour link, and supports Clear All', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(
      <MemoryRouter initialEntries={['/?saved=prop-1,prop-2']}>
        <App />
      </MemoryRouter>
    );

    const drawer = await screen.findByRole(
      'dialog',
      {
        name: /Saved Property Shortlist/i,
      },
      { timeout: 3500 }
    );
    expect(drawer).toBeInTheDocument();
    expect(within(drawer).getByText(/2 properties saved/i)).toBeInTheDocument();

    const copyBtn = within(drawer).getByRole('button', {
      name: /Copy Shareable Shortlist Link/i,
    });
    fireEvent.click(copyBtn);
    expect(writeText).toHaveBeenCalledWith(
      'https://pamakerhomes.co.ke/?saved=prop-1,prop-2'
    );

    const whatsappLink = within(drawer).getByRole('link', {
      name: /Send Shortlist via WhatsApp/i,
    });
    const href = whatsappLink.getAttribute('href') ?? '';
    expect(href).toMatch(/^https:\/\/wa\.me\/254712942742\?text=/);
    expect(decodeURIComponent(href)).toContain('PM-101');
    expect(decodeURIComponent(href)).toContain('PM-102');

    // Book Combined Viewing Tour inside drawer
    fireEvent.click(
      within(drawer).getByRole('button', { name: /Book Combined Viewing Tour/i })
    );
    fireEvent.change(within(drawer).getByLabelText(/Your Name/i), {
      target: { value: 'Grace Mwangi' },
    });
    fireEvent.change(within(drawer).getByLabelText(/Phone \/ WhatsApp/i), {
      target: { value: '0712345678' },
    });
    fireEvent.click(
      within(drawer).getByRole('button', {
        name: /Confirm Combined Viewing Request/i,
      })
    );
    expect(
      await within(drawer).findByText(/Group Tour Ref: PM-GRP-/i)
    ).toBeInTheDocument();
    expect(
      within(drawer).getByText(/within 14 minutes during business hours/i)
    ).toBeInTheDocument();

    fireEvent.click(within(drawer).getByRole('button', { name: 'Clear All' }));
    fireEvent.click(
      within(drawer).getByRole('button', { name: 'Confirm Clear' })
    );
    expect(within(drawer).getByText(/0 properties saved/i)).toBeInTheDocument();
  });

  test('validates ViewingBookingModal, unlocks privacy zone pin on confirmation, and encodes WhatsApp ref', async () => {
    render(
      <MemoryRouter
        initialEntries={[
          '/property/4-bedroom-all-ensuite-house-sale-karen-warai-south-pm-103',
        ]}
      >
        <App />
      </MemoryRouter>
    );

    expect(
      await screen.findByText(/Kenyan Estate & Lifestyle Profile/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Water & Power Resilience/i)
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getAllByRole('button', { name: /Schedule Viewing/i })[0]
    );
    const modal = await screen.findByRole('dialog', {
      name: /Schedule a Property Viewing/i,
    });

    const bookingForm = modal.querySelector('form');
    expect(bookingForm).toHaveAttribute('method', 'post');

    // Reject invalid Kenyan phone + past date
    const nameInput = within(modal).getByLabelText(/Full Name/i);
    expect(nameInput).toBeRequired();
    expect(nameInput).toHaveAttribute('name', 'fullName');
    fireEvent.change(nameInput, {
      target: { value: 'Grace Mwangi' },
    });
    const phoneInput = within(modal).getByLabelText(/Phone \/ WhatsApp/i);
    expect(phoneInput).toBeRequired();
    expect(phoneInput).toHaveAttribute('name', 'phone');
    fireEvent.change(phoneInput, {
      target: { value: 'abc' },
    });
    fireEvent.change(within(modal).getByLabelText(/Email Address/i), {
      target: { value: 'grace@company.co.ke' },
    });
    fireEvent.change(within(modal).getByLabelText(/Preferred Date/i), {
      target: { value: '2020-01-01' },
    });
    fireEvent.click(
      within(modal).getByRole('button', { name: /Confirm Viewing Request/i })
    );
    const bookingAlert = within(modal).getByRole('alert');
    expect(bookingAlert).toHaveTextContent(/cannot contain letters/i);
    expect(phoneInput).toHaveAttribute('aria-invalid', 'true');
    expect(phoneInput).toHaveAttribute('aria-describedby', bookingAlert.id);

    // Fix phone & date -> confirm booking + SLA + calendar + privacy zone unlock
    fireEvent.change(phoneInput, {
      target: { value: '0712 345 678' },
    });
    fireEvent.change(within(modal).getByLabelText(/Preferred Date/i), {
      target: { value: '2026-12-20' },
    });
    const bookingSubmitBtn = within(modal).getByRole('button', {
      name: /Confirm Viewing Request/i,
    });
    fireEvent.click(bookingSubmitBtn);
    expect(bookingSubmitBtn).toBeDisabled();

    expect(
      await within(modal).findByText(/Booking Ref: PM-VW-/i)
    ).toBeInTheDocument();
    expect(
      within(modal).getByText(/within 14 minutes during business hours/i)
    ).toBeInTheDocument();
    expect(
      within(modal).getByRole('link', { name: /Add to Calendar/i })
    ).toHaveAttribute('href', expect.stringContaining('calendar.google.com'));
    expect(
      within(modal).getByText(/Privacy Zone Unlocked — Gate Pin & Directions/i)
    ).toBeInTheDocument();
    const waCta = within(modal).getByRole('link', {
      name: /Continue on WhatsApp/i,
    });
    expect(waCta.getAttribute('href')).toMatch(
      /^https:\/\/wa\.me\/254712942742\?text=/
    );
  });

  test('validates ListPropertyModal and ConversionFooter callback forms with ref codes', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    // Test ListPropertyModal validation
    fireEvent.click(
      screen.getAllByRole('button', { name: /List Your Property/i })[0]
    );
    const listModal = await screen.findByRole('dialog', {
      name: /List a Kenyan Property/i,
    });

    fireEvent.change(within(listModal).getByLabelText(/Owner \/ Developer Name/i), {
      target: { value: 'Samuel Karanja' },
    });
    fireEvent.change(within(listModal).getByLabelText(/Phone \/ WhatsApp/i), {
      target: { value: '0712345678' },
    });
    const priceInput = within(listModal).getByLabelText(
      /Target Price \/ Monthly Rate/i
    );
    fireEvent.change(priceInput, { target: { value: 'negotiable' } });
    fireEvent.click(
      within(listModal).getByRole('button', { name: /Submit Listing Inquiry/i })
    );
    const listAlert = within(listModal).getByRole('alert');
    expect(listAlert).toHaveTextContent(/numeric target price/i);
    expect(priceInput).toHaveAttribute('aria-invalid', 'true');
    expect(priceInput).toHaveAttribute('aria-describedby', listAlert.id);

    fireEvent.change(priceInput, { target: { value: 'KES 65M' } });
    fireEvent.click(
      within(listModal).getByRole('button', { name: /Submit Listing Inquiry/i })
    );
    expect(
      await within(listModal).findByText(/Mandate Ref: PM-LST-/i)
    ).toBeInTheDocument();
    expect(
      within(listModal).getByText(/within 14 minutes during business hours/i)
    ).toBeInTheDocument();
    fireEvent.click(within(listModal).getByRole('button', { name: 'Done' }));

    // Test ContextualConversionBand sits BEFORE footer (never inside <footer>)
    const footer = document.getElementById('contact-footer')!;
    const band = document.getElementById('conversion-band')!;
    expect(band).toBeInTheDocument();
    expect(footer.contains(band)).toBe(false);
    expect(
      within(footer).queryByRole('button', { name: /Request Callback/i })
    ).not.toBeInTheDocument();

    expect(band.querySelector('form')).toHaveAttribute('method', 'post');

    const convNameInput = within(band).getByLabelText(/Full Name/i);
    expect(convNameInput).toBeRequired();
    expect(convNameInput).toHaveAttribute('name', 'fullName');
    const convPhoneInput = within(band).getByLabelText(/Phone or WhatsApp Number/i);
    expect(convPhoneInput).toBeRequired();
    expect(convPhoneInput).toHaveAttribute('name', 'phone');

    fireEvent.change(convNameInput, { target: { value: 'D' } });
    fireEvent.change(convPhoneInput, {
      target: { value: '+254722112233' },
    });
    fireEvent.click(
      within(band).getByRole('button', { name: /Request Matched Options/i })
    );
    const convAlert = within(band).getByRole('alert');
    expect(convNameInput).toHaveAttribute('aria-invalid', 'true');
    expect(convNameInput).toHaveAttribute('aria-describedby', convAlert.id);

    fireEvent.change(convNameInput, {
      target: { value: 'David Kiprop' },
    });
    fireEvent.click(
      within(band).getByRole('button', { name: /Request Matched Options/i })
    );
    expect(
      await within(band).findByText(/Callback Ref: PM-CB-/i)
    ).toBeInTheDocument();
    expect(
      within(band).getByText(/within 14 minutes during business hours/i)
    ).toBeInTheDocument();
    expect(
      within(band).getByRole('link', { name: /Chat Now on WhatsApp/i })
    ).toHaveAttribute('href', expect.stringContaining('PM-CB-'));
  });

  test('ContextualConversionBand adapts headings, options, and CTA to Locations, Guides, and Property Detail routes', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/locations']}>
        <App />
      </MemoryRouter>
    );
    const locationsBand = document.getElementById('conversion-band')!;
    expect(
      within(locationsBand).getByRole('button', {
        name: /Request Neighborhood Shortlist/i,
      })
    ).toBeInTheDocument();
    unmount();

    const guidesRender = render(
      <MemoryRouter initialEntries={['/guides']}>
        <App />
      </MemoryRouter>
    );
    const guidesBand = document.getElementById('conversion-band')!;
    expect(
      within(guidesBand).getByRole('button', {
        name: /Request Custom Yield Sheet/i,
      })
    ).toBeInTheDocument();
    guidesRender.unmount();

    render(
      <MemoryRouter
        initialEntries={[
          '/property/4-bedroom-all-ensuite-house-sale-karen-warai-south-pm-103',
        ]}
      >
        <App />
      </MemoryRouter>
    );
    const detailBand = document.getElementById('conversion-band')!;
    expect(
      within(detailBand).getByText(/Direct Listing Desk · PM-103/i)
    ).toBeInTheDocument();
    expect(
      within(detailBand).getByRole('button', {
        name: /Request Property Callback/i,
      })
    ).toBeInTheDocument();
  });

  test('displays accessible shortlist toast on Save/Unsave and pre-filled WhatsApp fallback when form submission fails', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    const saveBtns = screen.getAllByRole('button', {
      name: /Save .* to shortlist/i,
    });
    fireEvent.click(saveBtns[0]);
    const toast = await screen.findByRole('status');
    expect(toast).toHaveTextContent(/Saved to your shortlist/i);
    expect(toast).toHaveTextContent(/Saved \(1\)/i);

    const removeBtns = screen.getAllByRole('button', {
      name: /Remove .* from saved shortlist/i,
    });
    fireEvent.click(removeBtns[0]);
    expect(await screen.findByRole('status')).toHaveTextContent(
      /Removed from shortlist/i
    );

    // Offline / request-failure fallback in ViewingBookingModal includes entered client fields in WhatsApp URL
    const failingSubmit = vi.fn().mockRejectedValue(new Error('Offline'));
    render(
      <MemoryRouter>
        <ViewingBookingModal
          isOpen={true}
          onClose={() => {}}
          property={PROPERTIES[0]}
          currency="KES"
          onSubmitRequest={failingSubmit}
        />
      </MemoryRouter>
    );

    const modal = await screen.findByRole('dialog', {
      name: /Schedule a Property Viewing/i,
    });
    fireEvent.change(within(modal).getByLabelText(/Full Name/i), {
      target: { value: 'Amina Hassan' },
    });
    fireEvent.change(within(modal).getByLabelText(/Phone \/ WhatsApp/i), {
      target: { value: '0712345678' },
    });
    fireEvent.change(within(modal).getByLabelText(/Email Address/i), {
      target: { value: 'amina@example.co.ke' },
    });
    fireEvent.change(within(modal).getByLabelText(/Preferred Date/i), {
      target: { value: '2026-12-20' },
    });
    fireEvent.click(
      within(modal).getByRole('button', { name: /Confirm Viewing Request/i })
    );

    const alert = await within(modal).findByRole('alert');
    expect(alert).toHaveTextContent(
      /Could not reach the booking server right now/i
    );
    const fallbackWa = within(modal).getByRole('link', {
      name: /Send Pre-Filled Request via WhatsApp/i,
    });
    const decodedHref = decodeURIComponent(
      fallbackWa.getAttribute('href') ?? ''
    );
    expect(decodedHref).toContain('Amina Hassan');
    expect(decodedHref).toContain('0712345678');
    expect(decodedHref).toContain('https://pamakerhomes.co.ke/property/');
    expect(decodedHref).toContain(PROPERTIES[0].refCode);
  });
});
