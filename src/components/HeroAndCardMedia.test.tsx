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
    expect(form.className).toContain('bg-[#141517]/[0.10]');
    expect(form.className).toContain('backdrop-blur-[2px]');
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
