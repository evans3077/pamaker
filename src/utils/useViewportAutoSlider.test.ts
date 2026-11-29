import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  getWrappedSlideIndex,
  shouldAutoAdvanceSlide,
  useViewportAutoSlider,
} from './useViewportAutoSlider';

describe('useViewportAutoSlider pure helpers', () => {
  test('shouldAutoAdvanceSlide only returns true when all active gates allow playback', () => {
    const activeState = {
      itemCount: 4,
      isIntersecting: true,
      isHovered: false,
      isFocusedWithin: false,
      isUserPaused: false,
      isDocumentHidden: false,
      prefersReducedMotion: false,
    };
    expect(shouldAutoAdvanceSlide(activeState)).toBe(true);
    expect(shouldAutoAdvanceSlide({ ...activeState, itemCount: 1 })).toBe(false);
    expect(shouldAutoAdvanceSlide({ ...activeState, isIntersecting: false })).toBe(false);
    expect(shouldAutoAdvanceSlide({ ...activeState, isHovered: true })).toBe(false);
    expect(shouldAutoAdvanceSlide({ ...activeState, isFocusedWithin: true })).toBe(false);
    expect(shouldAutoAdvanceSlide({ ...activeState, isUserPaused: true })).toBe(false);
    expect(shouldAutoAdvanceSlide({ ...activeState, isDocumentHidden: true })).toBe(false);
    expect(shouldAutoAdvanceSlide({ ...activeState, prefersReducedMotion: true })).toBe(false);
  });

  test('getWrappedSlideIndex wraps smoothly forward and backward', () => {
    expect(getWrappedSlideIndex(0, 1, 4)).toBe(1);
    expect(getWrappedSlideIndex(3, 1, 4)).toBe(0);
    expect(getWrappedSlideIndex(0, -1, 4)).toBe(3);
    expect(getWrappedSlideIndex(2, -1, 4)).toBe(1);
    expect(getWrappedSlideIndex(0, 1, 0)).toBe(0);
  });
});

describe('useViewportAutoSlider hook lifecycle', () => {
  let intersectionCallback: ((entries: Partial<IntersectionObserverEntry>[]) => void) | null = null;
  const originalIntersectionObserver = globalThis.IntersectionObserver;
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    vi.useFakeTimers();
    intersectionCallback = null;

    class MockIntersectionObserver {
      constructor(cb: (entries: Partial<IntersectionObserverEntry>[]) => void) {
        intersectionCallback = cb;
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

    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'visible',
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    globalThis.IntersectionObserver = originalIntersectionObserver;
    window.matchMedia = originalMatchMedia;
  });

  test('advances only when intersecting viewport and pauses offscreen, on hover, visibility hide, or manual step', () => {
    const el = document.createElement('div');
    const containerRef = { current: el };

    const { result } = renderHook(
      ({ externalPause }: { externalPause?: boolean }) =>
        useViewportAutoSlider({
          itemCount: 4,
          containerRef,
          intervalMs: 1000,
          externalPause,
        }),
      { initialProps: { externalPause: false } }
    );

    // Offscreen initially -> should NOT auto-advance
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(result.current.activeIndex).toBe(0);
    expect(result.current.isAutoPlaying).toBe(false);

    // Enters viewport -> begins cycling
    act(() => {
      intersectionCallback?.([{ isIntersecting: true }]);
    });
    expect(result.current.isAutoPlaying).toBe(true);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.activeIndex).toBe(1);

    // Hover pauses auto-advance; mouseLeave resumes
    act(() => {
      result.current.containerHandlers.onMouseEnter();
    });
    expect(result.current.isAutoPlaying).toBe(false);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.activeIndex).toBe(1);

    act(() => {
      result.current.containerHandlers.onMouseLeave();
    });
    expect(result.current.isAutoPlaying).toBe(true);

    // Tab hidden pauses; visible resumes
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'hidden',
    });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current.isAutoPlaying).toBe(false);

    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'visible',
    });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current.isAutoPlaying).toBe(true);

    // Manual arrow click advances and pauses auto-play
    act(() => {
      result.current.goNext(true);
    });
    expect(result.current.activeIndex).toBe(2);
    expect(result.current.isUserPaused).toBe(true);
    expect(result.current.isAutoPlaying).toBe(false);

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(result.current.activeIndex).toBe(2);
  });
});
