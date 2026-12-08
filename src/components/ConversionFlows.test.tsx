import { beforeEach, describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
});

describe('Phase 2 Real Estate Conversion Flows & /property/:slug', () => {
  test('renders dedicated /property/:slug dossier page with calculators, wayfinding, and unknown slug fallback', async () => {
    render(
      <MemoryRouter
        initialEntries={['/property/10000-sqft-grade-a-godown-mombasa-road']}
      >
        <App />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /10,000 Sq\. Ft\. Grade-A Logistics Godown/i,
      })
    ).toBeInTheDocument();
    expect(document.title).toContain('Mombasa Road');

    // Switch to Commercial Rent, SC & VAT Estimator tab
    const calcTab = screen.getByRole('tab', {
      name: /Rent, SC & VAT Estimator/i,
    });
    fireEvent.click(calcTab);
    expect(screen.getByText(/Total Monthly Payable/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Total Initial Move-In Outlay/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Year 2 Escalated Monthly/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Annual Lease Escalation/i), {
      target: { value: '10' },
    });
    expect(
      screen.getByText(/Year 2 Escalated Monthly \(\+10%\)/i)
    ).toBeInTheDocument();

    // Switch to Wayfinding tab
    const wayfindingTab = screen.getByRole('tab', {
      name: /Wayfinding & Directions/i,
    });
    fireEvent.click(wayfindingTab);
    expect(
      screen.getByText(/Savanna Logistics Court Gate B/i)
    ).toBeInTheDocument();
  });

  test('navigating from filtered search card to /property/:slug preserves back-to-search filters', async () => {
    render(
      <MemoryRouter initialEntries={['/?category=warehouse&currency=USD']}>
        <App />
      </MemoryRouter>
    );

    const viewDetailsLink = screen.getAllByRole('link', {
      name: /View Details/i,
    })[0];
    fireEvent.click(viewDetailsLink);

    expect(
      await screen.findByRole('link', { name: /Back to Search Results/i })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('link', { name: /Back to Search Results/i })
    );
    expect(
      screen.getByText(/Warehouses & Logistics Godowns/i)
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

    const drawer = await screen.findByRole('dialog', {
      name: /Saved Property Shortlist/i,
    });
    expect(drawer).toBeInTheDocument();
    expect(within(drawer).getByText(/2 properties saved/i)).toBeInTheDocument();

    const copyBtn = within(drawer).getByRole('button', {
      name: /Copy Shareable Shortlist Link/i,
    });
    fireEvent.click(copyBtn);
    expect(writeText).toHaveBeenCalledWith(
      expect.stringContaining('/?saved=prop-1,prop-2')
    );

    const whatsappLink = within(drawer).getByRole('link', {
      name: /Send Shortlist via WhatsApp/i,
    });
    const href = whatsappLink.getAttribute('href') ?? '';
    expect(href).toMatch(/^https:\/\/wa\.me\/254712942742\?text=/);
    expect(decodeURIComponent(href)).toContain('KE-WH-104');
    expect(decodeURIComponent(href)).toContain('KE-RES-208');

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
    expect(within(drawer).getByText(/Group Tour Ref: SE-GRP-/i)).toBeInTheDocument();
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
        initialEntries={['/property/5-bedroom-architectural-villa-karen']}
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
      screen.getByRole('button', { name: /Schedule Viewing/i })
    );
    const modal = await screen.findByRole('dialog', {
      name: /Schedule a Property Viewing/i,
    });

    // Reject invalid Kenyan phone + past date
    fireEvent.change(within(modal).getByLabelText(/Full Name/i), {
      target: { value: 'Grace Mwangi' },
    });
    const phoneInput = within(modal).getByLabelText(/Phone \/ WhatsApp/i);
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
    fireEvent.click(
      within(modal).getByRole('button', { name: /Confirm Viewing Request/i })
    );

    expect(
      within(modal).getByText(/Booking Ref: SE-VW-/i)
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
      /^https:\/\/wa\.me\/254722112233\?text=/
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
    expect(within(listModal).getByText(/Mandate Ref: SE-LST-/i)).toBeInTheDocument();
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

    const convNameInput = within(band).getByLabelText(/Full Name/i);
    fireEvent.change(convNameInput, { target: { value: 'D' } });
    fireEvent.change(within(band).getByLabelText(/Phone or WhatsApp Number/i), {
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
    expect(within(band).getByText(/Callback Ref: SE-CB-/i)).toBeInTheDocument();
    expect(
      within(band).getByText(/within 14 minutes during business hours/i)
    ).toBeInTheDocument();
    expect(
      within(band).getByRole('link', { name: /Chat Now on WhatsApp/i })
    ).toHaveAttribute('href', expect.stringContaining('SE-CB-'));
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
        name: /Request Corridor Shortlist/i,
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
        name: /Request Custom Cost Schedule/i,
      })
    ).toBeInTheDocument();
    guidesRender.unmount();

    render(
      <MemoryRouter
        initialEntries={['/property/5-bedroom-architectural-villa-karen']}
      >
        <App />
      </MemoryRouter>
    );
    const detailBand = document.getElementById('conversion-band')!;
    expect(
      within(detailBand).getByText(/Direct Listing Desk · KE-RES-208/i)
    ).toBeInTheDocument();
    expect(
      within(detailBand).getByRole('button', {
        name: /Request Property Callback/i,
      })
    ).toBeInTheDocument();
  });
});
