import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Heart,
  ShieldCheck,
} from 'lucide-react';
import { CurrencyCode, Property } from '../types/property';
import { KENYAN_TRUST_SIGNALS } from '../data/trustSignals';
import {
  buildWhatsAppInquiryUrl,
  formatNativeCurrencyBadge,
  formatPropertyPrice,
  formatSpecSummary,
  isTitleEligibleListing,
} from '../utils/propertySearch';
import { preloadImageUrls } from '../utils/imagePreload';
import { useViewportAutoSlider } from '../utils/useViewportAutoSlider';
import { OptimizedImage } from './OptimizedImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface PropertyCardProps {
  property: Property;
  currency: CurrencyCode;
  isShortlisted: boolean;
  isHighlighted: boolean;
  onToggleShortlist: (id: string) => void;
  onHoverChange: (id: string | null) => void;
  onSelectProperty: (property: Property) => void;
  siteOrigin?: string;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  currency,
  isShortlisted,
  isHighlighted,
  onToggleShortlist,
  onHoverChange,
  siteOrigin,
}) => {
  const location = useLocation();
  const mediaRef = useRef<HTMLDivElement>(null);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const galleryImages =
    property.images.length > 0
      ? property.images
      : [{ url: property.imageUrl, caption: property.title }];

  const [hasCardInteracted, setHasCardInteracted] = useState(false);

  const {
    activeIndex,
    isIntersecting,
    isAutoPlaying,
    goNext,
    goPrev,
    containerHandlers,
  } = useViewportAutoSlider({
    itemCount: galleryImages.length,
    containerRef: mediaRef,
    intervalMs: 4200,
    resetKey: property.id,
  });

  // Defer warming adjacent card slide until the card enters viewport or user interacts
  useEffect(() => {
    const len = galleryImages.length;
    if (len <= 1) return;
    if (!isIntersecting && !hasCardInteracted) return;
    preloadImageUrls([galleryImages[(activeIndex + 1) % len]?.url]);
  }, [activeIndex, galleryImages, hasCardInteracted, isIntersecting]);

  const activeImage = galleryImages[activeIndex] ?? galleryImages[0];
  const imgFailed = Boolean(failedUrls[activeImage.url]);
  const specs = formatSpecSummary(property);
  const priceDisplay = formatPropertyPrice(property, currency);
  const nativeRateNote = formatNativeCurrencyBadge(property, currency);
  const whatsappUrl = buildWhatsAppInquiryUrl(property, currency, siteOrigin);
  const detailPath = `/property/${property.slug}`;
  const returnSearch = `${location.pathname}${location.search}`;
  const titleEligible = isTitleEligibleListing(property);
  const statusTooltip = titleEligible
    ? property.statusLabel?.toLowerCase().includes('sectional')
      ? KENYAN_TRUST_SIGNALS.sectional.explanation
      : property.verifiedTitle
      ? KENYAN_TRUST_SIGNALS.ardhisasa.explanation
      : KENYAN_TRUST_SIGNALS.pamaker_advisory.explanation
    : KENYAN_TRUST_SIGNALS.tenancy_verified.explanation;

  return (
    <article
      onMouseEnter={() => onHoverChange(property.id)}
      onMouseLeave={() => onHoverChange(null)}
      className={`group bg-white rounded-xl border transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col overflow-hidden ${
        isHighlighted
          ? 'border-[#1B5E3A] shadow-[0_14px_30px_-10px_rgba(20,69,43,0.18)] -translate-y-1'
          : 'border-[#E4E2DD] hover:border-[#1B5E3A]/45 hover:shadow-[0_14px_30px_-10px_rgba(20,69,43,0.14)] hover:-translate-y-1'
      }`}
    >
      {/* 1. Taller Balanced Image Stage with Side Arrow Controls & Viewport-Gated Auto-Slider */}
      <div
        ref={mediaRef}
        {...containerHandlers}
        data-auto-playing={isAutoPlaying ? 'true' : 'false'}
        className="relative aspect-[10/11] sm:aspect-square max-h-[300px] sm:max-h-[320px] xl:max-h-[340px] w-full bg-[#F2F0EB] overflow-hidden"
      >
        {!imgFailed ? (
          <OptimizedImage
            src={activeImage.url}
            sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1279px) 46vw, 340px"
            alt={`${property.title} in ${property.locationNode} — ${activeImage.caption}`}
            width={800}
            height={800}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedUrls((prev) => ({ ...prev, [activeImage.url]: true }))
            }
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EFECE4] to-[#E3DFD4] text-[#54575F] p-4 text-center">
            <Building2 className="w-8 h-8 mb-2 text-[#1B5E3A]" aria-hidden="true" />
            <span className="text-xs font-medium">{property.locationNode}</span>
          </div>
        )}

        {/* Single subtle status text marker */}
        {property.statusLabel && (
          <span
            title={statusTooltip}
            className="absolute top-3 left-3 inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-[#14452B]/90 border border-[#C89B3C]/40 text-white rounded backdrop-blur-xs"
          >
            <ShieldCheck className="w-3 h-3 text-[#D9B45B]" aria-hidden="true" />
            <span>{property.statusLabel}</span>
          </span>
        )}

        {/* Shortlist Heart Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleShortlist(property.id);
          }}
          aria-pressed={isShortlisted}
          aria-label={
            isShortlisted
              ? `Remove ${property.title} from saved shortlist`
              : `Save ${property.title} to shortlist`
          }
          className="absolute top-2.5 right-2.5 z-10 w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center text-[#141517] transition-colors shadow-xs"
        >
          <Heart
            className={`w-4 h-4 ${
              isShortlisted ? 'fill-[#1B5E3A] text-[#1B5E3A]' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {/* Inline Side Carousel Controls */}
        {galleryImages.length > 1 && (
          <>
            <button
              type="button"
              onMouseEnter={() => setHasCardInteracted(true)}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setHasCardInteracted(true);
                goPrev(true);
              }}
              aria-label={`Previous photo of ${property.title}`}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-11 h-11 sm:w-8 sm:h-8 rounded-full bg-[#141517]/65 hover:bg-[#1B5E3A] text-white border border-white/25 backdrop-blur-xs flex items-center justify-center transition-all duration-150 opacity-90 sm:opacity-75 sm:group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-white"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onMouseEnter={() => setHasCardInteracted(true)}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setHasCardInteracted(true);
                goNext(true);
              }}
              aria-label={`Next photo of ${property.title}`}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-11 h-11 sm:w-8 sm:h-8 rounded-full bg-[#141517]/65 hover:bg-[#1B5E3A] text-white border border-white/25 backdrop-blur-xs flex items-center justify-center transition-all duration-150 opacity-90 sm:opacity-75 sm:group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-white"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </>
        )}

        <span className="absolute bottom-2.5 right-3 px-2 py-0.5 text-[11px] font-mono tabular-nums bg-[#141517]/75 text-white rounded">
          {property.refCode} · {activeIndex + 1}/{galleryImages.length} photos
        </span>
      </div>

      {/* 2–5. Clean 5-Row Editorial Content */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          {/* Row 2: Unboxed Location & Landmark Kicker */}
          <p className="text-xs text-[#54575F] truncate">
            <span>{property.locationNode}</span>
            <span aria-hidden="true"> · </span>
            <span>{property.landmarkSummary}</span>
          </p>

          {/* Row 3: Property Title */}
          <h3 className="text-[15px] font-semibold text-[#141517] leading-snug line-clamp-2">
            <Link
              to={detailPath}
              state={{ returnSearch }}
              className="text-left hover:text-[#1B5E3A] transition-colors focus-visible:outline-2 focus-visible:outline-[#1B5E3A] rounded block"
            >
              {property.title}
            </Link>
          </h3>

          {/* Row 4: Price + Unit / Service Charge Note */}
          <div className="pt-0.5">
            <p className="text-base font-bold text-[#141517] tabular-nums">
              {priceDisplay}
            </p>
            {(nativeRateNote || property.serviceChargeNote) && (
              <p className="text-[11px] text-[#54575F] tabular-nums line-clamp-1">
                {nativeRateNote ?? property.serviceChargeNote}
              </p>
            )}
          </div>

          {/* Row 5: Unboxed Spec Summary */}
          <div className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#54575F] tabular-nums">
            {specs.map((spec, idx) => (
              <React.Fragment key={spec}>
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span>{spec}</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Dual Card Footer Actions */}
        <div className="pt-3 border-t border-[#E4E2DD] flex items-center justify-between gap-1 min-w-0">
          <Link
            to={detailPath}
            state={{ returnSearch }}
            aria-label={`View Details: ${property.title} (${property.refCode})`}
            className="inline-flex items-center gap-1 text-[11px] 2xl:text-xs font-semibold text-[#141517] hover:text-[#1B5E3A] transition-colors whitespace-nowrap min-h-[44px] sm:min-h-0 py-1 shrink-0"
          >
            <span>View Details</span>
            <ArrowRight className="w-3 h-3 2xl:w-3.5 2xl:h-3.5" aria-hidden="true" />
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Inquire about ${property.refCode} on WhatsApp`}
            className="inline-flex items-center gap-1 px-2.5 min-h-[44px] sm:min-h-0 sm:px-2 py-1 text-[11px] 2xl:text-xs font-medium text-[#1B5E3A] bg-[#F2F0EB] hover:bg-[#1B5E3A] hover:text-white rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <WhatsAppIcon className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
};
