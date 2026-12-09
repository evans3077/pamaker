import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HeroBanner } from './HeroBanner';
import { PropertyCard } from './PropertyCard';
import { DEFAULT_FILTERS } from '../utils/propertySearch';
import { PROPERTIES } from '../data/properties';

describe('Phase 5 Hero Glass Filter Overlay & PropertyCard Side Arrows / Auto-Slider', () => {
  const originalIntersectionObserver = globalThis.IntersectionObserver;
  const originalMatchMedia = window.matchMedia;
  let observerCallbacks: ((entries: Partial<IntersectionObserverEntry>[]) => void)[] = [];

  beforeEach(() => {
    vi.useFakeTimers();
    observerCallbacks = [];

    class MockIntersectionObserver {
      constructor(cb: (entries: Partial<IntersectionObserverEntry>[]) => void) {
        observerCallbacks.push(cb);
      }
      observe() {}
      disconnect() {}
      unobserve() {}
    }

    globalThis.IntersectionObserver =
      MockIntersectionObserver as unknown as typeof IntersectionObserver;

    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })) as unknown as typeof window.matchMedia;
  });

  afterEach(() => {
    vi.useRealTimers();
    globalThis.IntersectionObserver = originalIntersectionObserver;
    window.matchMedia = originalMatchMedia;
  });

  test('HeroBanner glass filter overlay stays resting at load, reveals on hover/focus/tap, and collapses on Minimize, Escape, or outside pointerdown', () => {
    const onQuickSearch = vi.fn();
    render(
      <HeroBanner
        filters={DEFAULT_FILTERS}
        resultCount={12}
        currency="KES"
        onQuickSearch={onQuickSearch}
        onExploreAll={vi.fn()}
        onSelectFeaturedProperty={vi.fn()}
      />
    );

    const form = screen.getByRole('form', {
      name: /Property category and neighborhood launcher/i,
    });
    expect(form).toHaveAttribute('data-glass-state', 'resting');
    expect(form.className).toContain('bg-white/88');
    expect(form.className).toContain('backdrop-blur-xl');
    expect(
      screen.getByRole('button', { name: /Expand filter overlay/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Collapse filter overlay/i })
    ).toBeNull();

    // Hover expands overlay and swaps Expand -> Minimize control
    fireEvent.mouseEnter(form);
    expect(form).toHaveAttribute('data-glass-state', 'expanded');
    expect(
      screen.getByRole('button', { name: /Collapse filter overlay/i })
    ).toBeInTheDocument();

    fireEvent.mouseLeave(form);
    expect(form).toHaveAttribute('data-glass-state', 'resting');

    // Focus-within expands, Escape collapses
    const corridorSelect = screen.getByLabelText(/Select Nairobi neighborhood/i);
    fireEvent.focus(corridorSelect);
    expect(form).toHaveAttribute('data-glass-state', 'expanded');

    fireEvent.keyDown(form, { key: 'Escape' });
    expect(form).toHaveAttribute('data-glass-state', 'resting');

    // Explicit Expand button click expands, Minimize collapses
    fireEvent.click(screen.getByRole('button', { name: /Expand filter overlay/i }));
    expect(form).toHaveAttribute('data-glass-state', 'expanded');
    const minimizeBtn = within(form).getByRole('button', {
      name: /Collapse filter overlay/i,
    });
    fireEvent.click(minimizeBtn);
    expect(form).toHaveAttribute('data-glass-state', 'resting');

    // Tap form expands again, outside pointerdown collapses
    fireEvent.click(form);
    expect(form).toHaveAttribute('data-glass-state', 'expanded');
    fireEvent.pointerDown(document.body);
    expect(form).toHaveAttribute('data-glass-state', 'resting');
  });

  test('HeroBanner shows listing name with single active location at top-right, cycles slides, collapses words, fills hero full-bleed, and straddles hero-to-content seam', () => {
    const onSelectFeaturedProperty = vi.fn();
    render(
      <HeroBanner
        filters={DEFAULT_FILTERS}
        resultCount={22}
        currency="USD"
        onQuickSearch={vi.fn()}
        onExploreAll={vi.fn()}
        onSelectFeaturedProperty={onSelectFeaturedProperty}
      />
    );

    // Words start collapsed
    const revealBtn = screen.getByRole('button', {
      name: /Reveal Pamaker Homes overview/i,
    });
    const wordsWrapper = revealBtn.closest('[data-words-state]')!;
    expect(wordsWrapper).toHaveAttribute('data-words-state', 'collapsed');

    // Active spotlight at top-right shows BOTH single location AND the listing name
    const firstSpotlight = screen.getByRole('button', {
      name: /View featured property in Old Kitisuru/i,
    });
    expect(firstSpotlight).toBeInTheDocument();
    expect(within(firstSpotlight).getByText('Old Kitisuru')).toBeInTheDocument();
    expect(
      within(firstSpotlight).getByText(/Old Kitisuru/i, { selector: 'p' })
    ).toBeInTheDocument();
    expect(screen.queryByText(/02\. Hardy, Karen/i)).toBeNull();
    expect(screen.queryByText(/03\. Rhapta Rd, Westlands/i)).toBeNull();

    // Main hero image fills hero stage edge-to-edge without blank borders
    const heroImg = screen.getByAltText(
      /Contemporary flat-roof 4-bedroom diplomatic villa in Old Kitisuru/i
    );
    expect(heroImg.className).toContain('w-full');
    expect(heroImg.className).toContain('h-full');
    expect(heroImg.className).toContain('object-cover');

    // Filter bridge sits partly inside hero and partly inside main content via negative top margin
    const filterBridge = document.querySelector(
      '[data-hero-filter-slot="between-hero-and-content"]'
    )!;
    expect(filterBridge).toBeTruthy();
    expect(filterBridge.className).toContain('-mt-10');
    expect(filterBridge.className).toContain('sm:-mt-14');
    expect(filterBridge.contains(heroImg)).toBe(false);

    // Hovering words container reveals hero copy; mouseLeave collapses it again
    fireEvent.mouseEnter(wordsWrapper);
    expect(wordsWrapper).toHaveAttribute('data-words-state', 'expanded');
    expect(
      screen.getByText(/Guiding homeowners, tenants, and investors across Karen/i)
    ).toBeInTheDocument();

    fireEvent.mouseLeave(wordsWrapper);
    expect(wordsWrapper).toHaveAttribute('data-words-state', 'collapsed');

    // Edge arrow advances active slide and swaps top-right location + full listing name
    fireEvent.click(screen.getByRole('button', { name: /Next showcase property/i }));
    const hardyBtn = screen.getByRole('button', {
      name: /View featured property in Karen/i,
    });
    expect(hardyBtn).toBeInTheDocument();
    expect(within(hardyBtn).getByText('Karen')).toBeInTheDocument();
    expect(
      within(hardyBtn).getByText(/4\.5-Acre Freehold Estate with 3 Houses on Milima Road/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /View featured property in Old Kitisuru/i })
    ).toBeNull();

    // Clicking the top-right spotlight link opens that featured property
    fireEvent.click(hardyBtn);
    expect(onSelectFeaturedProperty).toHaveBeenCalledTimes(1);
    expect(onSelectFeaturedProperty.mock.calls[0][0].refCode).toBe('PM-102');
  });

  test('PropertyCard renders inline side arrows that cycle photos without triggering navigation, and auto-slides only when visible in viewport', () => {
    const property = PROPERTIES[0];
    const totalPhotos = property.images.length;
    const onSelectProperty = vi.fn();

    render(
      <MemoryRouter>
        <PropertyCard
          property={property}
          currency="KES"
          isShortlisted={false}
          isHighlighted={false}
          onToggleShortlist={vi.fn()}
          onHoverChange={vi.fn()}
          onSelectProperty={onSelectProperty}
        />
      </MemoryRouter>
    );

    expect(
      screen.getByText(`${property.refCode} · 1/${totalPhotos} photos`)
    ).toBeInTheDocument();

    // Before intersection, timer does not advance card slide
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(
      screen.getByText(`${property.refCode} · 1/${totalPhotos} photos`)
    ).toBeInTheDocument();

    // Simulate scrolling card into viewport
    act(() => {
      observerCallbacks.forEach((cb) => cb([{ isIntersecting: true }]));
    });
    act(() => {
      vi.advanceTimersByTime(4200);
    });
    expect(
      screen.getByText(`${property.refCode} · 2/${totalPhotos} photos`)
    ).toBeInTheDocument();

    // Clicking Next/Prev side arrows advances cleanly and stops propagation
    const nextBtn = screen.getByRole('button', {
      name: `Next photo of ${property.title}`,
    });
    const prevBtn = screen.getByRole('button', {
      name: `Previous photo of ${property.title}`,
    });

    fireEvent.click(nextBtn);
    expect(
      screen.getByText(`${property.refCode} · 3/${totalPhotos} photos`)
    ).toBeInTheDocument();

    fireEvent.click(prevBtn);
    fireEvent.click(prevBtn);
    fireEvent.click(prevBtn);
    expect(
      screen.getByText(`${property.refCode} · ${totalPhotos}/${totalPhotos} photos`)
    ).toBeInTheDocument();

    // Parent card modal callback was never fired by arrow clicks
    expect(onSelectProperty).not.toHaveBeenCalled();

    // Manual interaction paused auto-sliding so subsequent timers leave slide at last slide
    act(() => {
      vi.advanceTimersByTime(9000);
    });
    expect(
      screen.getByText(`${property.refCode} · ${totalPhotos}/${totalPhotos} photos`)
    ).toBeInTheDocument();
  });
});
