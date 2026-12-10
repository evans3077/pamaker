import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  Building2,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  Navigation,
  Share2,
  X,
} from 'lucide-react';
import { CurrencyCode, Property } from '../types/property';
import {
  buildGoogleMapsDirectionsUrl,
  buildPropertyCanonicalUrl,
  buildWhatsAppInquiryUrl,
  formatPropertyPrice,
  formatSpecSummary,
} from '../utils/propertySearch';
import { DossierTab, PropertyDossierContent } from './PropertyDossierContent';
import { PropertyGalleryLightbox } from './PropertyGalleryLightbox';
import { preloadImageUrls } from '../utils/imagePreload';
import { useModalAccessibility } from '../utils/useModalAccessibility';
import { OptimizedImage } from './OptimizedImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface PropertyDetailModalProps {
  property: Property | null;
  currency: CurrencyCode;
  onClose: () => void;
  onBookViewing: (property: Property) => void;
  siteOrigin?: string;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  currency,
  onClose,
  onBookViewing,
  siteOrigin,
}) => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<DossierTab>('overview');
  const [copiedRef, setCopiedRef] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxInitialIndex, setLightboxInitialIndex] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);

  useModalAccessibility({
    isOpen: Boolean(property),
    onClose,
    containerRef: panelRef,
    paused: isLightboxOpen,
  });

  useEffect(() => {
    if (!property) return;
    setActiveTab('overview');
    setCopiedRef(false);
    setImgFailed(false);
    setActiveImageIndex(0);
    setIsLightboxOpen(false);
    setLightboxInitialIndex(0);
  }, [property]);

  const galleryImages =
    property?.images.length
      ? property.images
      : property
      ? [{ url: property.imageUrl, caption: property.title }]
      : [];

  useEffect(() => {
    if (!property || galleryImages.length <= 1) return;
    const len = galleryImages.length;
    preloadImageUrls([
      galleryImages[1]?.url,
      galleryImages[2]?.url,
      galleryImages[(activeImageIndex + 1) % len]?.url,
      galleryImages[(activeImageIndex + 2) % len]?.url,
    ]);
  }, [property, activeImageIndex, galleryImages]);

  const openLightboxAt = (index: number) => {
    setLightboxInitialIndex(index);
    setIsLightboxOpen(true);
  };

  if (!property) return null;

  const specs = formatSpecSummary(property);
  const returnSearch = `${location.pathname}${location.search}`;
  const currentHero = galleryImages[activeImageIndex] ?? galleryImages[0];

  const handleCopyLink = () => {
    const shareUrl = buildPropertyCanonicalUrl(property, siteOrigin);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={property.title}
    >
      <div className="fixed inset-0 bg-black/55" onClick={onClose} />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative z-10 w-full max-w-3xl bg-white rounded-xl border border-[#E4E2DD] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col focus:outline-none"
      >
        {/* Top Hero Image Frame */}
        <div
          className={`relative bg-[#F2F0EB] shrink-0 transition-[height] duration-200 group ${
            activeTab === 'overview' ? 'h-60 sm:h-72' : 'h-32 sm:h-36'
          }`}
        >
          {!imgFailed ? (
            <OptimizedImage
              src={currentHero.url}
              sizes="(max-width: 768px) 100vw, 768px"
              alt={`${property.title} — ${currentHero.caption}`}
              width={960}
              height={717}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              onClick={() => openLightboxAt(activeImageIndex)}
              className="w-full h-full object-cover object-center cursor-pointer"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EFECE4] to-[#E3DFD4] text-[#54575F]">
              <Building2 className="w-8 h-8 mb-1 text-[#1B5E3A]" aria-hidden="true" />
              <span className="text-xs font-medium">{property.locationNode}</span>
            </div>
          )}

          {galleryImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setImgFailed(false);
                  setActiveImageIndex(
                    (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
                  );
                }}
                aria-label="Previous modal photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-[#141517]/65 hover:bg-[#1B5E3A] text-white border border-white/25 flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setImgFailed(false);
                  setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
                }}
                aria-label="Next modal photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-[#141517]/65 hover:bg-[#1B5E3A] text-white border border-white/25 flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          )}

          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#141517]/75 to-transparent pointer-events-none"
          />
          <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between gap-2 text-white">
            <span className="text-xs font-mono tabular-nums truncate">
              {property.refCode} · {currentHero.caption}
            </span>
            <button
              type="button"
              onClick={() => openLightboxAt(activeImageIndex)}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-mono tabular-nums bg-[#141517]/75 hover:bg-[#1B5E3A] rounded border border-white/20 shrink-0 transition-colors cursor-pointer"
            >
              <Expand className="w-3 h-3" aria-hidden="true" />
              <span>
                {activeImageIndex + 1}/{galleryImages.length} photos
              </span>
            </button>
          </div>
          <div className="absolute top-3 right-3 flex items-center gap-2">
            <Link
              to={`/property/${property.slug}`}
              state={{ returnSearch }}
              onClick={onClose}
              className="h-9 px-3 rounded-full bg-white/90 hover:bg-white inline-flex items-center gap-1.5 text-xs font-medium text-[#141517]"
            >
              <span>Full Page</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label="Copy property share link"
              className="h-9 px-3 rounded-full bg-white/90 hover:bg-white inline-flex items-center gap-1.5 text-xs font-medium text-[#141517]"
            >
              {copiedRef ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#1B5E3A]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Share</span>
                </>
              )}
            </button>
            <button
              type="button"
              aria-label="Close property details"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center text-[#141517]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 5-Image Filmstrip Row */}
        {galleryImages.length > 1 && (
          <div className="px-4 sm:px-6 py-2 bg-[#FAF9F6] border-b border-[#E4E2DD] grid grid-cols-5 gap-1.5 sm:gap-2 shrink-0">
            {galleryImages.slice(0, 5).map((img, idx) => {
              const hasOverflowTile = idx === 4 && galleryImages.length > 5;
              const remainingCount = galleryImages.length - 4;
              const isSelected = hasOverflowTile
                ? activeImageIndex >= 4
                : idx === activeImageIndex;

              return (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => {
                    if (hasOverflowTile) {
                      openLightboxAt(
                        activeImageIndex >= 4 ? activeImageIndex : 4
                      );
                    } else {
                      setImgFailed(false);
                      setActiveImageIndex(idx);
                    }
                  }}
                  aria-label={
                    hasOverflowTile
                      ? `Open full-screen gallery for ${remainingCount} more photos (${galleryImages.length} total)`
                      : `Select photo ${idx + 1}: ${img.caption}`
                  }
                  aria-pressed={hasOverflowTile ? undefined : isSelected}
                  className={`relative aspect-[16/10] rounded-md overflow-hidden border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#1B5E3A] ring-2 ring-[#1B5E3A]/35 opacity-100'
                      : 'border-[#E4E2DD] opacity-80 hover:opacity-100'
                  }`}
                >
                  <OptimizedImage
                    src={img.url}
                    sizes="140px"
                    alt=""
                    width={160}
                    height={100}
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {hasOverflowTile && (
                    <span className="absolute inset-0 bg-[#141517]/65 hover:bg-[#141517]/50 backdrop-blur-[1px] flex items-center justify-center text-white text-xs font-semibold tabular-nums transition-colors">
                      +{remainingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Header */}
        <div className="px-6 pt-4 pb-3 border-b border-[#E4E2DD] bg-white shrink-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="max-w-xl">
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#141517] leading-tight">
                {property.title}
              </h2>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#54575F] mt-1.5">
                {specs.map((s, idx) => (
                  <React.Fragment key={s}>
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <span>{s}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xl font-bold text-[#1B5E3A] tabular-nums">
                {formatPropertyPrice(property, currency)}
              </p>
              {property.serviceChargeNote && (
                <p className="text-[11px] text-[#54575F] tabular-nums">
                  {property.serviceChargeNote}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Modular Dossier Body */}
        <div className="p-6 overflow-y-auto flex-1">
          <PropertyDossierContent
            property={property}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            siteOrigin={siteOrigin}
          />
        </div>

        {/* Sticky Modal Footer */}
        <div className="px-6 py-4 bg-[#FAF9F6] border-t border-[#E4E2DD] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <a
            href={buildGoogleMapsDirectionsUrl(property)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#141517] bg-white border border-[#E4E2DD] hover:bg-[#F2F0EB] rounded-lg"
          >
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {property.locationPrecision === 'approximate_radius'
                ? 'Zone Directions'
                : 'Get Directions'}
            </span>
          </a>

          <div className="flex items-center gap-2">
            <a
              href={buildWhatsAppInquiryUrl(property, currency, siteOrigin)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#1B5E3A] bg-[#F2F0EB] hover:bg-[#E4E2DD] rounded-lg"
            >
              <WhatsAppIcon className="w-3.5 h-3.5" />
              <span>WhatsApp Agent</span>
            </a>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookViewing(property);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg"
            >
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Schedule Viewing</span>
            </button>
          </div>
        </div>
      </div>

      <PropertyGalleryLightbox
        images={galleryImages}
        title={property.title}
        refCode={property.refCode}
        initialIndex={lightboxInitialIndex}
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
      />
    </div>
  );
};
