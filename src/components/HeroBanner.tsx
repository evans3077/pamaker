import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Minimize2,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import {
  CurrencyCode,
  FilterControlConfig,
  HeroControlConfig,
  Property,
  PropertyCategory,
  SearchFilters,
  VisibilityRulesConfig,
} from '../types/property';
import { KENYAN_NODES, PROPERTIES } from '../data/properties';
import {
  deriveHeroIntentFromFilters,
  formatPropertyPrice,
  HeroQuickIntent,
} from '../utils/propertySearch';
import {
  selectHeroListings,
  selectPublicListings,
} from '../utils/selectors';
import {
  createDefaultSiteControlConfig,
  DEFAULT_HERO_SLIDE_IDS,
} from '../utils/siteControlStorage';
import { getSortedResponsiveVariants } from '../data/listingAssets';
import { preloadImageUrls } from '../utils/imagePreload';
import { OptimizedImage } from './OptimizedImage';

export type { HeroQuickIntent };

interface HeroBannerProps {
  filters: SearchFilters;
  resultCount: number;
  currency: CurrencyCode;
  allProperties?: Property[];
  heroConfig?: HeroControlConfig;
  filterConfig?: FilterControlConfig;
  visibilityRules?: VisibilityRulesConfig;
  onQuickSearch: (params: {
    intent: HeroQuickIntent;
    locationNode: string;
    minBedrooms?: number | null;
    scrollToResults?: boolean;
  }) => void;
  onExploreAll: () => void;
  onSelectFeaturedProperty: (property: Property) => void;
}

const INTENT_TABS: { value: HeroQuickIntent; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'sale', label: 'Buy' },
  { value: 'rent', label: 'Rent' },
  { value: 'short-stay', label: 'Short-Stay' },
  { value: 'apartments', label: 'Apartments' },
  { value: 'penthouses', label: 'Penthouses' },
  { value: 'villas', label: 'Villas' },
  { value: 'land', label: 'Land' },
  { value: 'offices', label: 'Offices' },
  { value: 'warehouses', label: 'Warehouses' },
];

interface HeroSlide {
  id: string;
  imageUrl: string;
  alt: string;
  property: Property;
}

const DEFAULT_HERO_COPY = createDefaultSiteControlConfig().hero;

const CATEGORY_SPOTLIGHT_LABELS: Record<Exclude<PropertyCategory, 'all'>, string> = {
  apartments: 'Apartments',
  penthouses: 'Penthouses',
  villas: 'Villas',
  'short-stay': 'Short-Stay',
  land: 'Land & Plots',
  offices: 'Offices',
  warehouses: 'Warehouses',
};

export const HeroBanner: React.FC<HeroBannerProps> = ({
  filters,
  resultCount,
  currency,
  allProperties = PROPERTIES,
  heroConfig = DEFAULT_HERO_COPY,
  filterConfig,
  visibilityRules,
  onQuickSearch,
  onExploreAll,
  onSelectFeaturedProperty,
}) => {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isSmOrLarger, setIsSmOrLarger] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(min-width: 640px)').matches;
  });
  const [isLgOrLarger, setIsLgOrLarger] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  const [hasInteractedWithCarousel, setHasInteractedWithCarousel] = useState(false);

  // Touch swipe tracking for mobile hero cycling (< 768px)
  const heroTouchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Desktop collapsible hero words overlay state (hover / focus / tap, Escape or Collapse to hide)
  const wordsRef = useRef<HTMLDivElement>(null);
  const [isWordsHovered, setIsWordsHovered] = useState(false);
  const [isWordsFocusWithin, setIsWordsFocusWithin] = useState(false);
  const [isWordsTappedOpen, setIsWordsTappedOpen] = useState(false);
  const [wordsHoverSuppressed, setWordsHoverSuppressed] = useState(false);

  // Mobile (< 768px) bottom editorial strip state: brief intro on load, then hover / focus / tap only
  const mobileStripRef = useRef<HTMLDivElement>(null);
  const stripAutoTimerRef = useRef<number | null>(null);
  const stripLeaveTimerRef = useRef<number | null>(null);
  const stripBehavior = heroConfig.stripBehavior;
  const introDurationMs = (stripBehavior?.defaultCollapsed ?? heroConfig.defaultCollapsed)
    ? 0
    : Math.max(0, stripBehavior?.autoCollapseMs ?? heroConfig.autoCollapseMs ?? 4000);
  const stripHoverGraceMs = Math.max(0, stripBehavior?.hoverGraceMs ?? 350);
  const collapsedPillLabel =
    stripBehavior?.collapsedPillLabel ||
    heroConfig.collapsedPillLabel ||
    'Pamaker Homes · Nairobi Corridors';
  const [isStripIntroOpen, setIsStripIntroOpen] = useState(
    () => introDurationMs > 0
  );
  const [isStripHovered, setIsStripHovered] = useState(false);
  const [isStripFocusWithin, setIsStripFocusWithin] = useState(false);
  const [isStripTappedOpen, setIsStripTappedOpen] = useState(false);

  const isMobileEditorialExpanded =
    isStripIntroOpen || isStripHovered || isStripFocusWithin || isStripTappedOpen;

  const isWordsExpanded =
    (isWordsHovered && !wordsHoverSuppressed) ||
    isWordsFocusWithin ||
    isWordsTappedOpen;

  // Subtle Glass Overlay Filter reveal state (hover / focus / tap, Escape or outside click to collapse)
  const dockRef = useRef<HTMLFormElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [isTappedOpen, setIsTappedOpen] = useState(false);
  const [hoverSuppressed, setHoverSuppressed] = useState(false);
  const [isMobileQuickOpen, setIsMobileQuickOpen] = useState(false);

  const isOverlayExpanded =
    (isHovered && !hoverSuppressed) || isFocusWithin || isTappedOpen;

  const activePublicPool = useMemo(
    () => selectPublicListings(allProperties, visibilityRules),
    [allProperties, visibilityRules]
  );

  const heroSlides = useMemo<HeroSlide[]>(() => {
    const requestedIds =
      heroConfig.slidePropertyIds.length > 0
        ? heroConfig.slidePropertyIds
        : DEFAULT_HERO_SLIDE_IDS;

    const finalProps = selectHeroListings(
      allProperties,
      requestedIds,
      5,
      visibilityRules
    );

    return finalProps.map((prop) => ({
      id: prop.id,
      imageUrl: prop.imageUrl,
      alt:
        prop.refCode === 'PM-115'
          ? 'Contemporary flat-roof 4-bedroom diplomatic villa in Old Kitisuru, Nairobi'
          : prop.images[0]?.caption || prop.title,
      property: prop,
    }));
  }, [allProperties, heroConfig.slidePropertyIds, visibilityRules]);

  const safeSlideIndex =
    heroSlides.length > 0 ? activeSlideIndex % heroSlides.length : 0;

  useEffect(() => {
    if (activeSlideIndex >= heroSlides.length && heroSlides.length > 0) {
      setActiveSlideIndex(0);
    }
  }, [activeSlideIndex, heroSlides.length]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const smMq = window.matchMedia('(min-width: 640px)');
    const lgMq = window.matchMedia('(min-width: 1024px)');
    setPrefersReducedMotion(reducedMq.matches);
    setIsSmOrLarger(smMq.matches);
    setIsLgOrLarger(lgMq.matches);

    const onReducedChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    const onSmChange = (e: MediaQueryListEvent) => setIsSmOrLarger(e.matches);
    const onLgChange = (e: MediaQueryListEvent) => setIsLgOrLarger(e.matches);

    reducedMq.addEventListener?.('change', onReducedChange);
    smMq.addEventListener?.('change', onSmChange);
    lgMq.addEventListener?.('change', onLgChange);
    return () => {
      reducedMq.removeEventListener?.('change', onReducedChange);
      smMq.removeEventListener?.('change', onSmChange);
      lgMq.removeEventListener?.('change', onLgChange);
    };
  }, []);

  useEffect(() => {
    if (!isPlaying || prefersReducedMotion || heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [heroSlides.length, isPlaying, prefersReducedMotion]);

  const collapseWords = (e?: React.SyntheticEvent) => {
    e?.stopPropagation();
    setIsWordsTappedOpen(false);
    setIsWordsFocusWithin(false);
    setWordsHoverSuppressed(true);
    if (
      typeof document !== 'undefined' &&
      document.activeElement instanceof HTMLElement &&
      wordsRef.current?.contains(document.activeElement)
    ) {
      document.activeElement.blur();
    }
  };

  useEffect(() => {
    if (introDurationMs <= 0) {
      setIsStripIntroOpen(false);
      return;
    }
    stripAutoTimerRef.current = window.setTimeout(() => {
      setIsStripIntroOpen(false);
      stripAutoTimerRef.current = null;
    }, introDurationMs);
    return () => {
      if (stripAutoTimerRef.current !== null) {
        window.clearTimeout(stripAutoTimerRef.current);
      }
      if (stripLeaveTimerRef.current !== null) {
        window.clearTimeout(stripLeaveTimerRef.current);
      }
    };
  }, [introDurationMs]);

  useEffect(() => {
    if (!isStripTappedOpen && !isStripHovered) return;
    const handleOutsideStrip = (e: PointerEvent) => {
      if (
        mobileStripRef.current &&
        !mobileStripRef.current.contains(e.target as Node)
      ) {
        setIsStripTappedOpen(false);
        setIsStripHovered(false);
        setIsStripIntroOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutsideStrip);
    return () => {
      document.removeEventListener('pointerdown', handleOutsideStrip);
    };
  }, [isStripTappedOpen, isStripHovered]);

  useEffect(() => {
    if (!isWordsTappedOpen && !isWordsFocusWithin && !isWordsHovered) return;
    const handleOutsideWords = (e: PointerEvent) => {
      if (wordsRef.current && !wordsRef.current.contains(e.target as Node)) {
        setIsWordsTappedOpen(false);
        setIsWordsFocusWithin(false);
        setIsWordsHovered(false);
      }
    };
    document.addEventListener('pointerdown', handleOutsideWords);
    return () => {
      document.removeEventListener('pointerdown', handleOutsideWords);
    };
  }, [isWordsTappedOpen, isWordsFocusWithin, isWordsHovered]);

  const collapseOverlay = (e?: React.SyntheticEvent) => {
    e?.stopPropagation();
    setIsTappedOpen(false);
    setIsFocusWithin(false);
    setHoverSuppressed(true);
    if (
      typeof document !== 'undefined' &&
      document.activeElement instanceof HTMLElement &&
      dockRef.current?.contains(document.activeElement)
    ) {
      document.activeElement.blur();
    }
  };

  useEffect(() => {
    if (!isTappedOpen && !isFocusWithin) return;
    const handleOutsidePointerDown = (e: PointerEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setIsTappedOpen(false);
        setIsFocusWithin(false);
      }
    };
    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
    };
  }, [isTappedOpen, isFocusWithin]);

  const activeSlide = heroSlides[safeSlideIndex];
  const featuredProperty =
    activeSlide?.property ?? activePublicPool[0] ?? PROPERTIES[0];
  const secondaryImage =
    featuredProperty.images[1] ?? featuredProperty.images[0];
  const tertiaryImage =
    featuredProperty.images[2] ?? secondaryImage ?? featuredProperty.images[0];

  // Warm the next hero slide's responsive WebP variant after user interaction or brief idle
  // without downloading full 1080w masters or competing with first-paint LCP.
  useEffect(() => {
    if (heroSlides.length <= 1) return;

    const warmNextSlide = () => {
      const nextIdx = (safeSlideIndex + 1) % heroSlides.length;
      const nextProp = heroSlides[nextIdx]?.property;
      if (!nextProp) return;

      const pickResponsive = (rawUrl: string | undefined): string | undefined => {
        if (!rawUrl) return undefined;
        const variants = getSortedResponsiveVariants(rawUrl);
        if (variants.length === 0) return rawUrl;
        const targetWidth = isSmOrLarger ? 640 : 480;
        const matched =
          variants.find((v) => v.width >= targetWidth) ?? variants[0];
        return matched?.url ?? rawUrl;
      };

      const urls: Array<string | undefined> = [pickResponsive(nextProp.imageUrl)];
      if (isSmOrLarger && nextProp.images[1]?.url) {
        urls.push(pickResponsive(nextProp.images[1].url));
      }
      if (isLgOrLarger && nextProp.images[2]?.url) {
        urls.push(pickResponsive(nextProp.images[2].url));
      }
      preloadImageUrls(urls);
    };

    if (hasInteractedWithCarousel) {
      warmNextSlide();
      return;
    }

    const idleTimer = window.setTimeout(warmNextSlide, 1800);
    return () => window.clearTimeout(idleTimer);
  }, [hasInteractedWithCarousel, heroSlides, isLgOrLarger, isSmOrLarger, safeSlideIndex]);

  const visibleIntentTabs = useMemo(() => {
    if (!filterConfig) return INTENT_TABS;
    return INTENT_TABS.filter((tab) => {
      if (tab.value === 'all') return true;
      if (
        tab.value === 'sale' ||
        tab.value === 'rent' ||
        tab.value === 'short-stay'
      ) {
        return filterConfig.enabledPurposes.includes(tab.value);
      }
      return filterConfig.enabledCategories.includes(
        tab.value as Exclude<PropertyCategory, 'all'>
      );
    });
  }, [filterConfig]);

  const visibleNodes = useMemo(
    () =>
      filterConfig?.enabledNodes && filterConfig.enabledNodes.length > 0
        ? KENYAN_NODES.filter((n) => filterConfig.enabledNodes.includes(n))
        : [...KENYAN_NODES],
    [filterConfig]
  );

  const intent = deriveHeroIntentFromFilters(filters);
  const selectedNode =
    filters.locationNodes.length === 1 ? filters.locationNodes[0] : '';
  const specFilterValue =
    filters.minBedrooms !== null ? String(filters.minBedrooms) : '';
  const slideSpotlightCategory = featuredProperty?.category ?? null;
  const slideSpotlightLabel = slideSpotlightCategory
    ? CATEGORY_SPOTLIGHT_LABELS[slideSpotlightCategory]
    : null;

  const emitSearch = (
    nextIntent: HeroQuickIntent,
    nextNode: string,
    nextBedrooms: string,
    scrollToResults = false
  ) => {
    onQuickSearch({
      intent: nextIntent,
      locationNode: nextNode,
      minBedrooms: nextBedrooms ? Number(nextBedrooms) : null,
      scrollToResults,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    emitSearch(intent, selectedNode, specFilterValue, true);
  };

  const glassSelectClass = isOverlayExpanded
    ? 'bg-[#FFFDF7] border-[#C89B3C]/75 text-[#141517] hover:bg-[#FDF6E2] hover:border-[#C89B3C] focus:bg-white focus:border-[#B5892E] focus:ring-2 focus:ring-[#C89B3C]/30 [&_option]:text-[#141517] [&_option]:bg-white cursor-pointer'
    : 'bg-[#FAF9F6] border-[#E4E2DD] text-[#141517] hover:bg-[#FDF8EB] hover:border-[#C89B3C]/70 focus:bg-white focus:border-[#C89B3C] focus:ring-2 focus:ring-[#C89B3C]/25 [&_option]:text-[#141517] [&_option]:bg-white cursor-pointer';

  return (
    <section
      aria-label="Pamaker Homes & Properties Kenya Hero"
      className="relative w-full bg-[#FAF9F6]"
    >
      {/* Full-Bleed Architectural Media Stage (1:1 aspect-square on mobile so edge-to-edge photos have zero blank margins or crop; 2-3 1:1 panels on sm+/lg+) */}
      <div
        onTouchStart={(e) => {
          const touch = e.changedTouches?.[0];
          if (touch) {
            heroTouchStartRef.current = { x: touch.clientX, y: touch.clientY };
          }
        }}
        onTouchEnd={(e) => {
          const start = heroTouchStartRef.current;
          const touch = e.changedTouches?.[0];
          heroTouchStartRef.current = null;
          if (!start || !touch || heroSlides.length <= 1) return;
          const dx = touch.clientX - start.x;
          const dy = touch.clientY - start.y;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
            setActiveSlideIndex((prev) =>
              dx < 0
                ? (prev + 1) % heroSlides.length
                : (prev - 1 + heroSlides.length) % heroSlides.length
            );
            setIsPlaying(false);
          }
        }}
        className="group/stage relative w-full aspect-square max-h-[440px] sm:max-h-none sm:aspect-auto sm:h-[420px] lg:h-[calc(100svh-4rem)] lg:min-h-[540px] flex flex-col justify-between overflow-hidden bg-[#141517]"
      >
        {/* Edge-to-Edge Architectural Gallery Layer: 1 frame on mobile, 2-frame diptych on sm, 3-frame triptych on lg+ */}
        <div
          key={activeSlide?.id ?? featuredProperty.id}
          className="absolute inset-0 transition-opacity duration-300 overflow-hidden"
        >
          {activeSlide && !failedImages[activeSlide.id] ? (
            <div className="w-full h-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-0 bg-[#141517]">
              <div className="relative w-full h-full overflow-hidden bg-[#1A211D]">
                <OptimizedImage
                  src={activeSlide.imageUrl}
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 34vw"
                  alt={activeSlide.alt}
                  width={960}
                  height={960}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [activeSlide.id]: true,
                    }))
                  }
                  className="w-full h-full object-cover object-center lg:transition-transform lg:duration-700 lg:ease-out lg:group-hover/stage:scale-[1.02]"
                />
              </div>
              {secondaryImage && (
                <div className="hidden sm:block relative w-full h-full overflow-hidden bg-[#1A211D]">
                  <span
                    aria-hidden="true"
                    data-hero-divider="sm"
                    className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-px bg-white/30"
                  />
                  <OptimizedImage
                    src={secondaryImage.url}
                    sizes="(max-width: 1023px) 50vw, 33vw"
                    alt={secondaryImage.caption || activeSlide.alt}
                    width={800}
                    height={800}
                    referrerPolicy="no-referrer"
                    loading={isSmOrLarger ? 'eager' : 'lazy'}
                    decoding={isSmOrLarger ? 'sync' : 'async'}
                    fetchPriority={isSmOrLarger ? 'high' : undefined}
                    className="w-full h-full object-cover object-center lg:transition-transform lg:duration-700 lg:ease-out lg:group-hover/stage:scale-[1.02]"
                  />
                </div>
              )}
              {tertiaryImage && (
                <div className="hidden lg:block relative w-full h-full overflow-hidden bg-[#1A211D]">
                  <span
                    aria-hidden="true"
                    data-hero-divider="lg"
                    className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-px bg-white/30"
                  />
                  <OptimizedImage
                    src={tertiaryImage.url}
                    sizes="33vw"
                    alt={tertiaryImage.caption || activeSlide.alt}
                    width={800}
                    height={800}
                    referrerPolicy="no-referrer"
                    loading={isLgOrLarger ? 'eager' : 'lazy'}
                    decoding={isLgOrLarger ? 'sync' : 'async'}
                    fetchPriority={isLgOrLarger ? 'high' : undefined}
                    className="w-full h-full object-cover object-center lg:transition-transform lg:duration-700 lg:ease-out lg:group-hover/stage:scale-[1.02]"
                  />
                </div>
              )}
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="w-full h-full bg-gradient-to-br from-[#141517] via-[#1C2A24] to-[#2B241D] flex items-center justify-center opacity-90"
            >
              <Building2 className="w-32 h-32 text-white/10" />
            </div>
          )}
        </div>

        {/* Refined Edge Vignettes — keeps showcase photography crisp while framing top badges & straddling filter */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2] bg-gradient-to-b from-[#141517]/55 via-transparent via-45% to-[#141517]/72 pointer-events-none"
        />

        {/* Desktop/Tablet Side Arrows (hidden on mobile < 768px to keep edges completely unobstructed) */}
        {heroSlides.length > 1 && (
          <>
            <button
              type="button"
              onMouseEnter={() => setHasInteractedWithCarousel(true)}
              onClick={() => {
                setHasInteractedWithCarousel(true);
                setActiveSlideIndex(
                  (prev) => (prev - 1 + heroSlides.length) % heroSlides.length
                );
                setIsPlaying(false);
              }}
              aria-label="Previous showcase property"
              className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/40 hover:bg-[#1B5E3A] border border-white/20 text-white/90 hover:text-white backdrop-blur-xs items-center justify-center transition-all opacity-75 hover:opacity-100 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onMouseEnter={() => setHasInteractedWithCarousel(true)}
              onClick={() => {
                setHasInteractedWithCarousel(true);
                setActiveSlideIndex((prev) => (prev + 1) % heroSlides.length);
                setIsPlaying(false);
              }}
              aria-label="Next showcase property"
              className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/40 hover:bg-[#1B5E3A] border border-white/20 text-white/90 hover:text-white backdrop-blur-xs items-center justify-center transition-all opacity-75 hover:opacity-100 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Top Corners Only: Smoothly Collapsible Descriptive Drawer (Left, z-20) + Clean Location & Listing Spotlight (Right, z-30) */}
        <div className="relative z-30 max-w-[1600px] mx-auto w-full px-3 sm:px-6 lg:px-10 pt-3 sm:pt-5 flex items-start justify-between gap-2 sm:gap-3 pointer-events-none">
          <h1 className="sr-only">
            {heroConfig.headline}
          </h1>

          {/* Desktop Top-Left: Collapsible Hero Words (hidden on mobile < 768px; mobile renders sleek bottom-anchored strip instead) */}
          <div
            ref={wordsRef}
            data-words-state={isWordsExpanded ? 'expanded' : 'collapsed'}
            onMouseEnter={() => {
              setIsWordsHovered(true);
            }}
            onMouseLeave={() => {
              setIsWordsHovered(false);
              setWordsHoverSuppressed(false);
            }}
            onFocusCapture={() => {
              setWordsHoverSuppressed(false);
              setIsWordsFocusWithin(true);
            }}
            onBlurCapture={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setIsWordsFocusWithin(false);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                collapseWords(e);
              }
            }}
            className="hidden md:block relative z-20 pointer-events-auto shrink-0"
          >
            <button
              type="button"
              aria-expanded={isWordsExpanded}
              aria-controls="hero-words-panel"
              aria-label="Reveal Pamaker Homes overview"
              onClick={(e) => {
                e.stopPropagation();
                setWordsHoverSuppressed(false);
                setIsWordsTappedOpen((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full backdrop-blur-md border text-[11px] sm:text-xs font-medium transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer shadow-sm whitespace-nowrap ${
                isWordsExpanded
                  ? 'bg-[#141517]/92 border-[#C89B3C]/60 text-white'
                  : 'bg-[#141517]/78 hover:bg-[#141517]/90 border-white/25 text-white'
              }`}
            >
              <ShieldCheck
                className="w-3.5 h-3.5 text-[#C89B3C] shrink-0"
                aria-hidden="true"
              />
              <span>{heroConfig.eyebrowLabel || 'Pamaker Homes'}</span>
              <span className="hidden sm:inline text-white/65">
                · {isWordsExpanded ? 'Overview' : 'Hover for overview'}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-85 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isWordsExpanded ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {/* Smoothly Animated Compact Collapsible Descriptive Card — leaves lower hero & slide dots visible */}
            <div
              id="hero-words-panel"
              aria-hidden={!isWordsExpanded}
              inert={!isWordsExpanded}
              className={`absolute left-0 top-full mt-2 w-[calc(100vw-24px)] max-w-[300px] sm:w-[460px] sm:max-w-xl origin-top-left grid transition-[grid-template-rows,opacity,transform,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isWordsExpanded
                  ? 'grid-rows-[1fr] opacity-100 translate-y-0 scale-100 pointer-events-auto visible'
                  : 'grid-rows-[0fr] opacity-0 -translate-y-1.5 scale-[0.98] pointer-events-none invisible'
              }`}
            >
              <div className="overflow-hidden">
                <div className="bg-[#141517]/92 backdrop-blur-xl border border-[#C89B3C]/45 rounded-2xl p-3 sm:p-5 max-h-[190px] sm:max-h-none overflow-y-auto shadow-[0_22px_54px_rgba(0,0,0,0.5)] space-y-1.5 sm:space-y-2.5 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-medium tracking-wide text-[#E7E3D8]">
                      <ShieldCheck
                        className="w-3.5 h-3.5 text-[#C89B3C] shrink-0"
                        aria-hidden="true"
                      />
                      <span>Pamaker Homes &amp; Properties Kenya · @pamaker_ke</span>
                    </p>
                    <button
                      type="button"
                      tabIndex={isWordsExpanded ? 0 : -1}
                      onClick={collapseWords}
                      aria-label="Collapse hero overview"
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] sm:text-[11px] font-medium text-white/80 hover:text-white hover:bg-white/15 rounded-md transition-colors shrink-0 cursor-pointer"
                    >
                      <Minimize2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                      <span>Minimize</span>
                    </button>
                  </div>

                  <p className="font-editorial text-base sm:text-3xl font-semibold text-white tracking-tight leading-[1.15]">
                    {heroConfig.headline}
                  </p>

                  <p className="text-[11px] sm:text-sm text-[#E7E3D8] leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                    {heroConfig.summary}
                  </p>

                  <div className="pt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] sm:text-xs text-[#E7E3D8]">
                    <span className="font-semibold text-white">
                      19.5K+ Community · 18,700+ Properties Marketed
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>4.9 ★ Reviews</span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      tabIndex={isWordsExpanded ? 0 : -1}
                      onClick={onExploreAll}
                      className="inline-flex items-center gap-1 font-semibold text-[#F2D58B] hover:text-white transition-colors cursor-pointer"
                    >
                      <span>Browse Listings</span>
                      <ArrowDown className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Top-Right: Clean Location & Active Listing Spotlight Badge (z-30, min-w-0 flex-1 on mobile so location never clips) */}
          <button
            type="button"
            onClick={() => onSelectFeaturedProperty(featuredProperty)}
            aria-label={`View featured property in ${featuredProperty.locationNode}: ${featuredProperty.title}`}
            className="relative z-30 pointer-events-auto ml-auto flex items-start justify-between gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-[#141517]/84 hover:bg-[#14452B]/95 backdrop-blur-md border border-[#C89B3C]/55 hover:border-[#C89B3C] text-left transition-all duration-200 cursor-pointer group shadow-[0_14px_34px_rgba(0,0,0,0.45)] min-w-0 flex-1 md:flex-initial max-w-[275px] sm:max-w-[360px] lg:max-w-[440px]"
          >
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-medium text-[#E7E3D8]">
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <MapPin
                    className="w-3 h-3 text-[#C89B3C] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{featuredProperty.locationNode}</span>
                </span>
                <span aria-hidden="true" className="text-white/35">
                  ·
                </span>
                <span className="text-[#F2D58B] font-mono tabular-nums whitespace-nowrap shrink-0">
                  {formatPropertyPrice(featuredProperty, currency)}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs font-semibold text-white leading-snug line-clamp-2 sm:line-clamp-1">
                {featuredProperty.title}
              </p>
            </div>
            <ArrowUpRight
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C89B3C] shrink-0 mt-0.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Bottom Anchor Inside Hero Stage: Zero-CLS Mobile Caption Strip (< 768px) + Accessible Slide Progress Indicators */}
        <div
          className={`relative z-20 mt-auto flex flex-col justify-end pb-9 sm:pb-16 ${
            filterConfig?.showHeroQuickFilter !== false ? 'lg:pb-40' : 'lg:pb-8'
          } pointer-events-none`}
        >
          {/* Mobile (< 768px) Bottom-Anchored Editorial Strip: fixed-footprint pill + composited overlay drawer (0 CLS) */}
          <div
            ref={mobileStripRef}
            data-mobile-editorial-strip={
              isMobileEditorialExpanded ? 'expanded' : 'collapsed'
            }
            onMouseEnter={() => {
              if (stripAutoTimerRef.current !== null) {
                window.clearTimeout(stripAutoTimerRef.current);
                stripAutoTimerRef.current = null;
              }
              if (stripLeaveTimerRef.current !== null) {
                window.clearTimeout(stripLeaveTimerRef.current);
                stripLeaveTimerRef.current = null;
              }
              setIsStripHovered(true);
            }}
            onMouseLeave={() => {
              if (stripLeaveTimerRef.current !== null) {
                window.clearTimeout(stripLeaveTimerRef.current);
              }
              stripLeaveTimerRef.current = window.setTimeout(() => {
                setIsStripHovered(false);
                setIsStripIntroOpen(false);
                stripLeaveTimerRef.current = null;
              }, stripHoverGraceMs);
            }}
            onFocusCapture={() => {
              if (stripAutoTimerRef.current !== null) {
                window.clearTimeout(stripAutoTimerRef.current);
                stripAutoTimerRef.current = null;
              }
              if (stripLeaveTimerRef.current !== null) {
                window.clearTimeout(stripLeaveTimerRef.current);
                stripLeaveTimerRef.current = null;
              }
              setIsStripFocusWithin(true);
            }}
            onBlurCapture={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setIsStripFocusWithin(false);
                setIsStripIntroOpen(false);
              }
            }}
            onClick={() => {
              if (!isMobileEditorialExpanded) {
                if (stripAutoTimerRef.current !== null) {
                  window.clearTimeout(stripAutoTimerRef.current);
                  stripAutoTimerRef.current = null;
                }
                setIsStripTappedOpen(true);
              }
            }}
            className="md:hidden relative pointer-events-auto mx-3 mb-1.5 flex justify-center text-white"
          >
            {/* Composited Overlay Editorial Card (translate-y + opacity only -> zero layout shift on auto-collapse) */}
            <div
              id="mobile-hero-editorial-more"
              aria-hidden={!isMobileEditorialExpanded}
              inert={!isMobileEditorialExpanded}
              className={`absolute bottom-full left-0 right-0 mb-1.5 rounded-xl bg-[#141517]/88 backdrop-blur-md border border-white/15 px-3 py-2 shadow-[0_10px_28px_rgba(0,0,0,0.42)] origin-bottom transition-[opacity,transform,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
                isMobileEditorialExpanded
                  ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto visible'
                  : 'opacity-0 translate-y-2 scale-[0.98] pointer-events-none invisible'
              }`}
            >
              <div className="space-y-1">
                <p className="font-editorial text-sm font-semibold text-white leading-tight">
                  {heroConfig.headline}
                </p>
                <p className="text-[11px] text-[#E7E3D8] leading-snug line-clamp-2">
                  {heroConfig.summary.replace(
                    /^Guiding homeowners, tenants, and investors across\s+/i,
                    ''
                  )}
                </p>
                <div className="flex items-center justify-between gap-2 text-[10px] pt-0.5">
                  <span className="font-medium text-white/85">
                    18,700+ Properties Marketed · @pamaker_ke
                  </span>
                  <button
                    type="button"
                    tabIndex={isMobileEditorialExpanded ? 0 : -1}
                    onClick={onExploreAll}
                    className="inline-flex items-center gap-1 font-semibold text-[#F2D58B] hover:text-white transition-colors shrink-0 cursor-pointer"
                  >
                    <span>Browse Listings</span>
                    <ArrowDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Static-Footprint Compact Anchor Pill */}
            <div
              className={`inline-flex items-center justify-between gap-2.5 max-w-full rounded-full backdrop-blur-md border px-3 py-1 shadow-[0_6px_18px_rgba(0,0,0,0.35)] transition-colors duration-200 ${
                isMobileEditorialExpanded
                  ? 'bg-[#141517]/88 border-[#C89B3C]/45'
                  : 'bg-[#141517]/74 hover:bg-[#141517]/88 border-white/20 cursor-pointer'
              }`}
            >
              <p className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#E7E3D8] min-w-0 truncate">
                <ShieldCheck
                  className="w-3 h-3 text-[#C89B3C] shrink-0"
                  aria-hidden="true"
                />
                <span className="truncate">
                  {isMobileEditorialExpanded
                    ? '19.5K+ Community · 4.9 ★ Reviews'
                    : collapsedPillLabel}
                </span>
              </p>
              <button
                type="button"
                aria-expanded={isMobileEditorialExpanded}
                aria-controls="mobile-hero-editorial-more"
                onClick={(e) => {
                  e.stopPropagation();
                  if (stripAutoTimerRef.current !== null) {
                    window.clearTimeout(stripAutoTimerRef.current);
                    stripAutoTimerRef.current = null;
                  }
                  if (stripLeaveTimerRef.current !== null) {
                    window.clearTimeout(stripLeaveTimerRef.current);
                    stripLeaveTimerRef.current = null;
                  }
                  if (isMobileEditorialExpanded) {
                    setIsStripIntroOpen(false);
                    setIsStripTappedOpen(false);
                    setIsStripHovered(false);
                    setIsStripFocusWithin(false);
                  } else {
                    setIsStripTappedOpen(true);
                  }
                }}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#F2D58B] hover:text-white transition-colors shrink-0 cursor-pointer py-0.5 px-1.5 rounded-md hover:bg-white/10"
              >
                <span>{isMobileEditorialExpanded ? 'Show less' : 'Read more'}</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isMobileEditorialExpanded ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Minimalist Slide Progress Bars wrapped in accessible 32px+ touch targets */}
          {heroSlides.length > 1 && (
            <div className="flex items-center justify-center gap-0.5 pointer-events-auto">
              {heroSlides.map((slide, idx) => {
                const isCurrent = idx === safeSlideIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onMouseEnter={() => setHasInteractedWithCarousel(true)}
                    onClick={() => {
                      setHasInteractedWithCarousel(true);
                      setActiveSlideIndex(idx);
                      setIsPlaying(false);
                    }}
                    aria-label={`Show showcase property ${idx + 1} of ${heroSlides.length}`}
                    aria-pressed={isCurrent}
                    className="group min-w-[32px] min-h-[32px] inline-flex items-center justify-center p-1 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C]"
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-1 rounded-full transition-all duration-300 ${
                        isCurrent
                          ? 'w-7 bg-[#C89B3C]'
                          : 'w-2.5 bg-white/50 group-hover:bg-white/85'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Straddling Filter Bridge: Upper half sits in front of hero images, lower half blends into main content */}
      {filterConfig?.showHeroQuickFilter !== false && (
      <div
        data-hero-filter-slot="between-hero-and-content"
        className="relative z-20 -mt-8 sm:-mt-14 lg:mt-0 lg:absolute lg:inset-x-0 lg:bottom-5 pb-3 sm:pb-6 lg:pb-0 max-w-[1220px] mx-auto px-3 sm:px-6"
      >
        <form
          ref={dockRef}
          onSubmit={handleSubmit}
          onMouseEnter={() => {
            setIsHovered(true);
          }}
          onMouseLeave={() => {
            setIsHovered(false);
            setHoverSuppressed(false);
          }}
          onFocusCapture={() => {
            setHoverSuppressed(false);
            setIsFocusWithin(true);
          }}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsFocusWithin(false);
            }
          }}
          onClick={() => {
            setHoverSuppressed(false);
            setIsTappedOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              collapseOverlay(e);
            }
          }}
          data-glass-state={isOverlayExpanded ? 'expanded' : 'resting'}
          aria-label="Property category and neighborhood launcher"
          className={`relative overflow-hidden rounded-2xl border text-[#141517] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isOverlayExpanded
              ? 'bg-[#FFFDF7]/98 backdrop-blur-2xl border-[#C89B3C] ring-2 ring-[#C89B3C]/35 shadow-[0_24px_64px_-12px_rgba(200,155,60,0.42)] -translate-y-0.5'
              : 'bg-white/88 backdrop-blur-xl border-white/80 sm:border-[#E4E2DD] shadow-[0_18px_45px_-12px_rgba(20,21,23,0.26)] hover:border-[#C89B3C]/85'
          }`}
        >
          <div className="px-3 py-2.5 sm:px-5 sm:py-3.5 space-y-2.5">
            {/* Mobile Compact Filter Toggle Row (< sm) */}
            <div className="flex sm:hidden items-center justify-between gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMobileQuickOpen((prev) => !prev);
                  setIsTappedOpen(true);
                }}
                aria-expanded={isMobileQuickOpen}
                className="inline-flex items-center gap-2 min-h-[42px] px-3 text-xs font-semibold rounded-xl border bg-[#FAF9F6] text-[#141517] border-[#E4E2DD] hover:border-[#C89B3C] transition-colors cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5 text-[#1B5E3A]" aria-hidden="true" />
                <span>
                  {isMobileQuickOpen ? 'Hide Filters' : 'Quick Filter'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    isMobileQuickOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-4 text-xs font-semibold rounded-xl text-white bg-[#1B5E3A] hover:bg-[#C89B3C] hover:text-[#141517] transition-colors tabular-nums whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                Show {resultCount}
              </button>
            </div>

            {/* Intent Tabs + Slide Showcase Sync Indicator + Expand/Collapse Handle */}
            <div
              className={`${
                isMobileQuickOpen ? 'flex' : 'hidden sm:flex'
              } items-center justify-between gap-2 pb-2 border-b transition-colors duration-300 ${
                isOverlayExpanded ? 'border-[#C89B3C]/35' : 'border-[#E4E2DD]'
              }`}
            >
              <div
                role="group"
                aria-label="Quick search property vertical"
                className="flex sm:flex-wrap items-center gap-1 overflow-x-auto flex-1 pb-0.5 sm:pb-0"
              >
                {visibleIntentTabs.map((tab) => {
                  const active = intent === tab.value;
                  const isSlideSpotlight =
                    !active && slideSpotlightCategory === tab.value;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      aria-pressed={active}
                      data-slide-spotlight={isSlideSpotlight ? 'true' : undefined}
                      onClick={() => emitSearch(tab.value, selectedNode, '', false)}
                      className={`min-h-[36px] sm:min-h-0 px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-semibold rounded-lg border transition-all duration-300 ease-out whitespace-nowrap shrink-0 text-center cursor-pointer inline-flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C89B3C] ${
                        active
                          ? 'bg-[#1B5E3A] hover:bg-[#14452B] text-white border-[#C89B3C]/75 shadow-xs'
                          : isSlideSpotlight
                          ? isOverlayExpanded
                            ? 'bg-[#C89B3C] text-[#141517] border-[#B5892E] shadow-[0_4px_14px_rgba(200,155,60,0.38)]'
                            : 'bg-[#FDF5DE] text-[#141517] border-[#C89B3C] shadow-[0_2px_10px_rgba(200,155,60,0.22)] hover:bg-[#C89B3C] hover:text-[#141517]'
                          : isOverlayExpanded
                          ? 'text-[#141517] bg-[#FFF8E6] border-[#C89B3C]/45 hover:bg-[#C89B3C] hover:text-[#141517] hover:border-[#B5892E] hover:shadow-xs'
                          : 'text-[#43464D] border-transparent hover:text-[#141517] bg-[#FAF9F6] sm:bg-transparent hover:bg-[#FDF5DE] hover:border-[#C89B3C]/65'
                      }`}
                    >
                      {isSlideSpotlight && (
                        <span
                          aria-hidden="true"
                          className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                            isOverlayExpanded ? 'bg-[#141517]' : 'bg-[#C89B3C]'
                          }`}
                        />
                      )}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="hidden sm:flex items-center gap-2 shrink-0">
                {slideSpotlightLabel && (
                  <span
                    aria-hidden="true"
                    className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all duration-300 ${
                      isOverlayExpanded
                        ? 'bg-[#FDF5DE] text-[#6B4E12] border border-[#C89B3C]/55'
                        : 'bg-[#FAF9F6] text-[#54575F] border border-[#E4E2DD]'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C89B3C]" />
                    <span>Showcasing: {slideSpotlightLabel}</span>
                  </span>
                )}

                {isOverlayExpanded ? (
                  <button
                    type="button"
                    onClick={collapseOverlay}
                    aria-label="Collapse filter overlay to view hero media"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#6B4E12] hover:text-[#141517] hover:bg-[#FDF5DE] rounded-md transition-colors shrink-0 cursor-pointer"
                  >
                    <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Minimize</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setHoverSuppressed(false);
                      setIsTappedOpen(true);
                    }}
                    aria-label="Expand filter overlay"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#54575F] hover:text-[#6B4E12] hover:bg-[#FDF5DE] rounded-md transition-colors shrink-0 cursor-pointer"
                  >
                    <Sliders className="w-3 h-3" aria-hidden="true" />
                    <span>Expand</span>
                  </button>
                )}
              </div>
            </div>

            {/* Neighborhood + Bedrooms + Live Result Jump CTA */}
            <div
              className={`${
                isMobileQuickOpen ? 'grid' : 'hidden sm:grid'
              } grid-cols-2 md:grid-cols-12 gap-2 sm:gap-2.5 items-stretch`}
            >
              <div className="col-span-1 md:col-span-4 relative">
                <label htmlFor="hero-quick-node" className="sr-only">
                  Select Nairobi neighborhood
                </label>
                <MapPin
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                    isOverlayExpanded ? 'text-[#B5892E]' : 'text-[#1B5E3A]'
                  }`}
                  aria-hidden="true"
                />
                <select
                  id="hero-quick-node"
                  name="neighborhood"
                  value={selectedNode}
                  onChange={(e) =>
                    emitSearch(intent, e.target.value, specFilterValue, false)
                  }
                  className={`w-full h-11 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm border rounded-xl transition-colors focus:outline-none ${glassSelectClass}`}
                >
                  <option value="">All Nairobi Neighborhoods</option>
                  {visibleNodes.map((node) => (
                    <option key={node} value={node}>
                      {node}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-1 md:col-span-4 relative">
                <label htmlFor="hero-quick-spec" className="sr-only">
                  Minimum bedrooms
                </label>
                <Sliders
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                    isOverlayExpanded ? 'text-[#B5892E]' : 'text-[#C89B3C]'
                  }`}
                  aria-hidden="true"
                />
                <select
                  id="hero-quick-spec"
                  name="minBedrooms"
                  value={specFilterValue}
                  onChange={(e) =>
                    emitSearch(intent, selectedNode, e.target.value, false)
                  }
                  className={`w-full h-11 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm border rounded-xl transition-colors focus:outline-none ${glassSelectClass}`}
                >
                  <option value="">Any Bedrooms</option>
                  <option value="1">1+ Bedroom</option>
                  <option value="2">2+ Bedrooms</option>
                  <option value="3">3+ Bedrooms</option>
                  <option value="4">4+ Bedrooms</option>
                  <option value="5">5+ Bedrooms</option>
                </select>
              </div>

              <div className="hidden sm:block col-span-2 md:col-span-4">
                <button
                  type="submit"
                  className={`w-full h-10 px-4 text-xs sm:text-sm font-semibold rounded-xl transition-all duration-200 whitespace-nowrap tabular-nums cursor-pointer shadow-xs hover:shadow-md hover:-translate-y-[1px] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    isOverlayExpanded
                      ? 'text-[#141517] bg-[#C89B3C] hover:bg-[#D9B45B] border border-[#B5892E] focus-visible:outline-[#C89B3C]'
                      : 'text-white bg-[#1B5E3A] hover:bg-[#C89B3C] hover:text-[#141517] focus-visible:outline-[#1B5E3A]'
                  }`}
                >
                  Show {resultCount} {resultCount === 1 ? 'Property' : 'Properties'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
      )}
    </section>
  );
};
