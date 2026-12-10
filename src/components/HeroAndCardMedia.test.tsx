import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HeroBanner } from './HeroBanner';
import { PropertyCard } from './PropertyCard';
import { DEFAULT_FILTERS } from '../utils/propertySearch';
import { PROPERTIES } from '../data/properties';
import * as imagePreload from '../utils/imagePreload';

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

    // Active spotlight at top-right shows BOTH single non-truncated location AND the listing name, layered above drawer
    const firstSpotlight = screen.getByRole('button', {
      name: /View featured property in Old Kitisuru/i,
    });
    expect(firstSpotlight).toBeInTheDocument();
    expect(firstSpotlight.className).toContain('z-30');
    expect(firstSpotlight.className).toContain('min-w-0');
    expect(firstSpotlight.className).toContain('flex-1');
    expect(wordsWrapper.className).toContain('z-20');
    expect(within(firstSpotlight).getByText('Old Kitisuru')).toBeInTheDocument();
    expect(
      within(firstSpotlight).getByText('Old Kitisuru').className
    ).not.toContain('truncate');
    expect(
      within(firstSpotlight).getByText(/Old Kitisuru/i, { selector: 'p' })
    ).toBeInTheDocument();
    expect(screen.queryByText(/02\. Hardy, Karen/i)).toBeNull();
    expect(screen.queryByText(/03\. Rhapta Rd, Westlands/i)).toBeNull();

    // Main hero image fills 1:1 edge-to-edge mobile hero stage without blank borders and carries multi-width responsive srcSet + sizes
    const heroImg = screen.getByAltText(
      /Contemporary flat-roof 4-bedroom diplomatic villa in Old Kitisuru/i
    );
    expect(heroImg.className).toContain('w-full');
    expect(heroImg.className).toContain('h-full');
    expect(heroImg.className).toContain('object-cover');
    expect(heroImg).toHaveAttribute('srcset', expect.stringContaining('480w'));
    expect(heroImg).toHaveAttribute('srcset', expect.stringContaining('640w'));
    expect(heroImg).toHaveAttribute('srcset', expect.stringContaining('960w'));
    expect(heroImg).toHaveAttribute(
      'sizes',
      '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 34vw'
    );
    const heroStage = heroImg.closest('.aspect-square');
    expect(heroStage).toBeTruthy();

    // Circular arrows are hidden on mobile (< 768px) to keep architecture edges clean
    const nextArrow = screen.getByRole('button', { name: /Next showcase property/i });
    expect(nextArrow.className).toContain('hidden');
    expect(nextArrow.className).toContain('md:flex');

    // Filter bridge straddles hero-to-content on mobile/tablet and anchors cleanly inside the full-height PC hero
    const filterBridge = document.querySelector(
      '[data-hero-filter-slot="between-hero-and-content"]'
    )!;
    expect(filterBridge).toBeTruthy();
    expect(filterBridge.className).toContain('-mt-8');
    expect(filterBridge.className).toContain('sm:-mt-14');
    expect(filterBridge.className).toContain('lg:absolute');
    expect(filterBridge.className).toContain('lg:bottom-5');
    expect(heroStage!.className).toContain('sm:h-[420px]');
    expect(heroStage!.className).toContain('lg:h-[calc(100svh-4rem)]');
    expect(filterBridge.contains(heroImg)).toBe(false);
    expect(filterBridge.innerHTML).not.toContain('from-[#1B5E3A] via-[#C89B3C]');

    // Smoothly collapsible overview drawer starts hidden and reveals on hover, then collapses on mouseLeave and outside tap
    const wordsPanel = document.getElementById('hero-words-panel')!;
    expect(wordsPanel).toHaveAttribute('aria-hidden', 'true');
    expect(wordsPanel.className).toContain('grid-rows-[0fr]');

    fireEvent.mouseEnter(wordsWrapper);
    expect(wordsWrapper).toHaveAttribute('data-words-state', 'expanded');
    expect(wordsPanel).toHaveAttribute('aria-hidden', 'false');
    expect(wordsPanel.className).toContain('grid-rows-[1fr]');
    expect(
      screen.getByText(/Guiding homeowners, tenants, and investors across Karen/i)
    ).toBeInTheDocument();

    fireEvent.mouseLeave(wordsWrapper);
    expect(wordsWrapper).toHaveAttribute('data-words-state', 'collapsed');
    expect(wordsPanel).toHaveAttribute('aria-hidden', 'true');

    // Tap to expand overview drawer, then tapping outside collapses it smoothly
    fireEvent.click(revealBtn);
    expect(wordsWrapper).toHaveAttribute('data-words-state', 'expanded');
    fireEvent.pointerDown(document.body);
    expect(wordsWrapper).toHaveAttribute('data-words-state', 'collapsed');

    // Edge arrow advances active slide and swaps top-right location + full listing name
    fireEvent.click(nextArrow);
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

    // Hero showcases 5 distinct Nairobi listings and sync-decodes all 3 split-screen images at high priority
    expect(
      screen.getByRole('button', { name: /Show showcase property 5 of 5/i })
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /Show showcase property 4 of 5/i })
    );
    expect(
      screen.getByRole('button', {
        name: /View featured property in Kileleshwa/i,
      })
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /Show showcase property 5 of 5/i })
    );
    expect(
      screen.getByRole('button', {
        name: /View featured property in Lavington/i,
      })
    ).toBeInTheDocument();
    // Primary hero panel loads eagerly at sync/high priority with responsive srcSet + sizes while mobile defers secondary/tertiary panels
    const heroImgs = document.querySelectorAll('img');
    expect(heroImgs.length).toBeGreaterThanOrEqual(3);
    expect(heroImgs[0]).toHaveAttribute('decoding', 'sync');
    expect(heroImgs[0]).toHaveAttribute('loading', 'eager');
    expect(heroImgs[0]).toHaveAttribute('srcset', expect.stringContaining('480w'));
    expect(heroImgs[0]).toHaveAttribute('srcset', expect.stringContaining('640w'));
    expect(heroImgs[0]).toHaveAttribute(
      'sizes',
      '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 34vw'
    );
    const triptychGrid = heroImgs[0].closest('.grid')!;
    expect(triptychGrid.className).toContain('gap-0');
    expect(triptychGrid.className).not.toContain('gap-[2px]');
    const dividers = triptychGrid.querySelectorAll('[data-hero-divider]');
    expect(dividers).toHaveLength(2);
    dividers.forEach((divider) => {
      expect(divider.className).toContain('w-px');
    });
    for (let i = 1; i < heroImgs.length; i++) {
      expect(heroImgs[i]).toHaveAttribute('decoding', 'async');
      expect(heroImgs[i]).toHaveAttribute('loading', 'lazy');
    }
  });

  test('HeroBanner eagerly loads all 3 visible triptych panels on desktop viewports with thin hairline dividers', () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches:
        query.includes('min-width: 640px') || query.includes('min-width: 1024px'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })) as unknown as typeof window.matchMedia;

    render(
      <HeroBanner
        filters={DEFAULT_FILTERS}
        resultCount={22}
        currency="KES"
        onQuickSearch={vi.fn()}
        onExploreAll={vi.fn()}
        onSelectFeaturedProperty={vi.fn()}
      />
    );

    const heroImgs = document.querySelectorAll('img');
    expect(heroImgs.length).toBeGreaterThanOrEqual(3);
    for (let i = 0; i < 3; i++) {
      expect(heroImgs[i]).toHaveAttribute('loading', 'eager');
      expect(heroImgs[i]).toHaveAttribute('decoding', 'sync');
    }
  });

  test('HeroBanner applies golden hover styling on filter launcher and smoothly spotlights the active slide vertical without triggering grid selection', () => {
    const onQuickSearch = vi.fn();
    render(
      <HeroBanner
        filters={DEFAULT_FILTERS}
        resultCount={22}
        currency="KES"
        onQuickSearch={onQuickSearch}
        onExploreAll={vi.fn()}
        onSelectFeaturedProperty={vi.fn()}
      />
    );

    const form = screen.getByRole('form', {
      name: /Property category and neighborhood launcher/i,
    });
    const villasTab = screen.getByRole('button', { name: /^Villas$/i });
    const apartmentsTab = screen.getByRole('button', { name: /^Apartments$/i });
    const penthousesTab = screen.getByRole('button', { name: /^Penthouses$/i });

    // Slide 1 (PM-115 Old Kitisuru Villa) highlights Villas aesthetically without selecting it
    expect(villasTab).toHaveAttribute('data-slide-spotlight', 'true');
    expect(villasTab).toHaveAttribute('aria-pressed', 'false');
    expect(apartmentsTab).not.toHaveAttribute('data-slide-spotlight');
    expect(screen.getByText(/Showcasing: Villas/i)).toBeInTheDocument();

    // Hovering the filter launcher shifts surface & controls to Pamaker Gold
    fireEvent.mouseEnter(form);
    expect(form).toHaveAttribute('data-glass-state', 'expanded');
    expect(form.className).toContain('border-[#C89B3C]');
    expect(form.className).toContain('bg-[#FFFDF7]/98');
    expect(villasTab.className).toContain('bg-[#C89B3C]');

    // Advancing to slide 3 (Westlands Apartment) moves spotlight to Apartments
    fireEvent.click(
      screen.getByRole('button', { name: /Show showcase property 3 of 5/i })
    );
    expect(apartmentsTab).toHaveAttribute('data-slide-spotlight', 'true');
    expect(apartmentsTab).toHaveAttribute('aria-pressed', 'false');
    expect(villasTab).not.toHaveAttribute('data-slide-spotlight');
    expect(screen.getByText(/Showcasing: Apartments/i)).toBeInTheDocument();

    // Advancing to slide 4 (Kileleshwa Penthouse) moves spotlight to Penthouses
    fireEvent.click(
      screen.getByRole('button', { name: /Show showcase property 4 of 5/i })
    );
    expect(penthousesTab).toHaveAttribute('data-slide-spotlight', 'true');
    expect(penthousesTab).toHaveAttribute('aria-pressed', 'false');
    expect(apartmentsTab).not.toHaveAttribute('data-slide-spotlight');
    expect(screen.getByText(/Showcasing: Penthouses/i)).toBeInTheDocument();

    // Slide transitions never invoke onQuickSearch or filter the grid
    expect(onQuickSearch).not.toHaveBeenCalled();
  });

  test('Bottom hero editorial strip shows initially, auto-collapses after 4s, cancels timer if hovered early, and reveals/hides on hover, unhover (350ms grace), or tap', () => {
    render(
      <HeroBanner
        filters={DEFAULT_FILTERS}
        resultCount={22}
        currency="KES"
        onQuickSearch={vi.fn()}
        onExploreAll={vi.fn()}
        onSelectFeaturedProperty={vi.fn()}
      />
    );

    const mobileStrip = document.querySelector('[data-mobile-editorial-strip]')!;
    expect(mobileStrip).toBeTruthy();
    expect(mobileStrip).toHaveAttribute('data-mobile-editorial-strip', 'expanded');
    expect(mobileStrip.className).toContain('md:hidden');

    const moreRegion = document.getElementById('mobile-hero-editorial-more')!;
    expect(moreRegion).toHaveAttribute('aria-hidden', 'false');
    expect(moreRegion.className).toContain('opacity-100');
    expect(moreRegion.className).toContain('absolute bottom-full');
    expect(
      within(mobileStrip as HTMLElement).getByText(
        /Curated Homes, Estates, Land & Spaces Across Kenya\./i
      )
    ).toBeInTheDocument();
    expect(
      within(mobileStrip as HTMLElement).getByText(/19\.5K\+ Community · 4\.9 ★ Reviews/i)
    ).toBeInTheDocument();

    // Auto-collapses cleanly into compact pill after 4000ms without layout shift
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(mobileStrip).toHaveAttribute('data-mobile-editorial-strip', 'collapsed');
    expect(moreRegion).toHaveAttribute('aria-hidden', 'true');
    expect(moreRegion.className).toContain('opacity-0');
    expect(
      within(mobileStrip as HTMLElement).getByText(/Pamaker Homes · Nairobi Corridors/i)
    ).toBeInTheDocument();

    // Hovering expands editorial copy cleanly in place; leaving collapses after 350ms grace delay
    fireEvent.mouseEnter(mobileStrip);
    expect(mobileStrip).toHaveAttribute('data-mobile-editorial-strip', 'expanded');
    expect(moreRegion).toHaveAttribute('aria-hidden', 'false');
    expect(moreRegion.className).toContain('opacity-100');

    fireEvent.mouseLeave(mobileStrip);
    // Still open briefly inside the 350ms grace window
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(mobileStrip).toHaveAttribute('data-mobile-editorial-strip', 'expanded');

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(mobileStrip).toHaveAttribute('data-mobile-editorial-strip', 'collapsed');
    expect(moreRegion).toHaveAttribute('aria-hidden', 'true');

    // Tapping Read more opens it on touch devices, Show less collapses it immediately
    fireEvent.click(
      within(mobileStrip as HTMLElement).getByRole('button', { name: /Read more/i })
    );
    expect(mobileStrip).toHaveAttribute('data-mobile-editorial-strip', 'expanded');

    fireEvent.click(
      within(mobileStrip as HTMLElement).getByRole('button', { name: /Show less/i })
    );
    expect(mobileStrip).toHaveAttribute('data-mobile-editorial-strip', 'collapsed');
  });

  test('Hovering bottom hero strip during initial 4s intro cancels auto-collapse until mouseLeave', () => {
    render(
      <HeroBanner
        filters={DEFAULT_FILTERS}
        resultCount={22}
        currency="KES"
        onQuickSearch={vi.fn()}
        onExploreAll={vi.fn()}
        onSelectFeaturedProperty={vi.fn()}
      />
    );

    const mobileStrip = document.querySelector('[data-mobile-editorial-strip]')!;
    expect(mobileStrip).toHaveAttribute('data-mobile-editorial-strip', 'expanded');

    // Hover at t = 1.5s cancels initial 4s auto-collapse
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    fireEvent.mouseEnter(mobileStrip);
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(mobileStrip).toHaveAttribute('data-mobile-editorial-strip', 'expanded');

    // Once user leaves hover + 350ms grace delay, it collapses cleanly
    fireEvent.mouseLeave(mobileStrip);
    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(mobileStrip).toHaveAttribute('data-mobile-editorial-strip', 'collapsed');
  });

  test('PropertyCard renders inline side arrows that cycle photos without triggering navigation, and auto-slides only when visible in viewport', () => {
    const property = PROPERTIES[0];
    const totalPhotos = property.images.length;
    const onSelectProperty = vi.fn();

    const preloadSpy = vi.spyOn(imagePreload, 'preloadImageUrls');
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

    // Does not preload off-screen non-active card slides immediately on initial mount
    expect(preloadSpy).not.toHaveBeenCalled();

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

    // Simulate scrolling card into viewport -> preloads next image and starts auto-slide
    act(() => {
      observerCallbacks.forEach((cb) => cb([{ isIntersecting: true }]));
    });
    expect(preloadSpy).toHaveBeenCalledWith([property.images[1]?.url]);
    preloadSpy.mockRestore();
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
