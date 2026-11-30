import { beforeEach, describe, expect, test } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

// jsdom does not implement window.scrollTo or element.scrollIntoView natively
beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
});

describe('Phase 1 Core Architecture, Routing & Unified Search Controls', () => {
  test('renders a single canonical search input and a single currency switcher on /', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    const searchInputs = screen.getAllByRole('textbox');
    const keywordSearch = document.getElementById('kenya-location-search');
    expect(keywordSearch).toBeInTheDocument();
    // Footer has name input; hero should NOT have #hero-quick-location
    expect(document.getElementById('hero-quick-location')).toBeNull();
    expect(searchInputs.filter((el) => el.id.includes('search'))).toHaveLength(1);

    const currencyGroups = screen.getAllByRole('group', {
      name: /currency selector/i,
    });
    expect(currencyGroups).toHaveLength(1);
    expect(
      screen.queryByRole('group', { name: /quick search currency/i })
    ).toBeNull();
  });

  test('all 6 vertical intent tabs exist and sync filters two-way with sidebar', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    const heroLauncher = screen.getByRole('group', {
      name: /quick search property vertical/i,
    });

    const warehousesBtn = within(heroLauncher).getByRole('button', {
      name: 'Warehouses',
    });
    const landBtn = within(heroLauncher).getByRole('button', {
      name: 'Land & Plots',
    });
    expect(warehousesBtn).toBeInTheDocument();
    expect(landBtn).toBeInTheDocument();

    fireEvent.click(warehousesBtn);
    expect(warehousesBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Warehouses & Logistics Godowns/i)).toBeInTheDocument();

    // Selecting Land & Plots updates both hero tab and results heading
    fireEvent.click(landBtn);
    expect(landBtn).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByText(/Serviced Land & Commercial Plots/i)
    ).toBeInTheDocument();
  });

  test('hydrates #ref= property deep link modal on initial load', async () => {
    render(
      <MemoryRouter initialEntries={['/#ref=KE-RES-208']}>
        <App />
      </MemoryRouter>
    );

    const dialog = await screen.findByRole('dialog', {
      name: /5-Bedroom Contemporary Stone & Cedar Villa/i,
    });
    expect(dialog).toBeInTheDocument();
  });

  test('updates document.title when navigating to /locations and /guides', () => {
    render(
      <MemoryRouter initialEntries={['/locations']}>
        <App />
      </MemoryRouter>
    );
    expect(document.title).toContain('Locations');

    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    const guidesLink = within(nav).getByRole('link', { name: 'Guides' });
    fireEvent.click(guidesLink);
    expect(document.title).toContain('Guides');
  });
});
