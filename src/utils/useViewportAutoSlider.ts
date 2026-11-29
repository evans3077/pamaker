import React, { RefObject, useCallback, useEffect, useState } from 'react';

export interface AutoSliderGateState {
  itemCount: number;
  isIntersecting: boolean;
  isHovered: boolean;
  isFocusedWithin: boolean;
  isUserPaused: boolean;
  isDocumentHidden: boolean;
  prefersReducedMotion: boolean;
}

export function shouldAutoAdvanceSlide(state: AutoSliderGateState): boolean {
  return (
    state.itemCount > 1 &&
    state.isIntersecting &&
    !state.isHovered &&
    !state.isFocusedWithin &&
    !state.isUserPaused &&
    !state.isDocumentHidden &&
    !state.prefersReducedMotion
  );
}

export function getWrappedSlideIndex(
  currentIndex: number,
  delta: number,
  itemCount: number
): number {
  if (itemCount <= 0) return 0;
  return (((currentIndex + delta) % itemCount) + itemCount) % itemCount;
}

interface UseViewportAutoSliderOptions {
  itemCount: number;
  containerRef: RefObject<HTMLElement | null>;
  intervalMs?: number;
  resetKey?: string;
  externalPause?: boolean;
}

export function useViewportAutoSlider({
  itemCount,
  containerRef,
  intervalMs = 4200,
  resetKey,
  externalPause = false,
}: UseViewportAutoSliderOptions) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusedWithin, setIsFocusedWithin] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isDocumentHidden, setIsDocumentHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    setActiveIndex(0);
    setIsUserPaused(false);
  }, [resetKey]);

  // Clamp if itemCount shrinks
  useEffect(() => {
    if (itemCount > 0 && activeIndex >= itemCount) {
      setActiveIndex(0);
    }
  }, [itemCount, activeIndex]);

  // IntersectionObserver viewport gating
  useEffect(() => {
    const el = containerRef.current;
    if (!el || itemCount <= 1 || typeof IntersectionObserver === 'undefined') {
      setIsIntersecting(false);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsIntersecting(entry.isIntersecting);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [containerRef, itemCount]);

  // Document tab visibility pause
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibilityChange = () => {
      setIsDocumentHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // OS prefers-reduced-motion listener
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    mq.addEventListener?.('change', handleChange);
    return () => mq.removeEventListener?.('change', handleChange);
  }, []);

  const isAutoPlaying =
    !externalPause &&
    shouldAutoAdvanceSlide({
      itemCount,
      isIntersecting,
      isHovered,
      isFocusedWithin,
      isUserPaused,
      isDocumentHidden,
      prefersReducedMotion,
    });

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => getWrappedSlideIndex(prev, 1, itemCount));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, intervalMs, itemCount]);

  const goNext = useCallback(
    (pauseAuto = true) => {
      if (pauseAuto) setIsUserPaused(true);
      setActiveIndex((prev) => getWrappedSlideIndex(prev, 1, itemCount));
    },
    [itemCount]
  );

  const goPrev = useCallback(
    (pauseAuto = true) => {
      if (pauseAuto) setIsUserPaused(true);
      setActiveIndex((prev) => getWrappedSlideIndex(prev, -1, itemCount));
    },
    [itemCount]
  );

  const selectIndex = useCallback(
    (index: number, pauseAuto = true) => {
      if (pauseAuto) setIsUserPaused(true);
      if (itemCount <= 0) return;
      setActiveIndex(Math.max(0, Math.min(itemCount - 1, index)));
    },
    [itemCount]
  );

  const containerHandlers = {
    onMouseEnter: () => setIsHovered(true),
    onMouseLeave: () => setIsHovered(false),
    onFocusCapture: () => setIsFocusedWithin(true),
    onBlurCapture: (e: React.FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
        setIsFocusedWithin(false);
      }
    },
  };

  return {
    activeIndex,
    isIntersecting,
    isAutoPlaying,
    isUserPaused,
    prefersReducedMotion,
    goNext,
    goPrev,
    selectIndex,
    resumeAuto: () => setIsUserPaused(false),
    containerHandlers,
  };
}
