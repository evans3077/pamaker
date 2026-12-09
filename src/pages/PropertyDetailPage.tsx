import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  Images,
  Lock,
  Navigation,
  Printer,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { CurrencyCode, DeskControlConfig, Property } from '../types/property';
import {
  buildGoogleMapsDirectionsUrl,
  buildPropertyCanonicalUrl,
  buildWhatsAppInquiryUrl,
  formatNativeCurrencyBadge,
  formatPropertyPrice,
  formatSpecSummary,
  isTitleEligibleListing,
} from '../utils/propertySearch';
import {
  isPubliclyVisibleListing,
  LISTING_STATUS_META,
  resolveListingStatus,
} from '../utils/propertyStorage';
import { useViewportAutoSlider } from '../utils/useViewportAutoSlider';
import { preloadImageUrls } from '../utils/imagePreload';
import { PropertyDossierContent } from '../components/PropertyDossierContent';
import { PropertyCard } from '../components/PropertyCard';
import { FaqSection } from '../components/FaqSection';
import { PropertyGalleryLightbox } from '../components/PropertyGalleryLightbox';
import { OptimizedImage } from '../components/OptimizedImage';
import { SeoHead } from '../components/SeoHead';
import { WhatsAppIcon } from '../components/WhatsAppIcon';

interface PropertyDetailPageProps {
  properties: Property[];
  currency: CurrencyCode;
  shortlistIds: string[];
  onToggleShortlist: (id: string) => void;
  onBookViewing: (property: Property) => void;
  onSelectProperty: (property: Property) => void;
  desks?: DeskControlConfig;
}

interface LocationState {
  returnSearch?: string;
}

export const PropertyDetailPage: React.FC<PropertyDetailPageProps> = ({
  properties,
  currency,
  shortlistIds,
  onToggleShortlist,
  onBookViewing,
  onSelectProperty,
  desks,
}) => {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const heroMediaRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [copiedLink, setCopiedLink] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxInitialIndex, setLightboxInitialIndex] = useState(0);

  const property = useMemo(
    () => properties.find((p) => p.slug === slug) ?? null,
    [properties, slug]
  );

  const galleryImages = useMemo(
    () =>
      property
        ? property.images.length > 0
          ? property.images
          : [{ url: property.imageUrl, caption: property.title }]
        : [],
    [property]
  );

  const {
    activeIndex: activeImageIndex,
    goNext,
    goPrev,
    selectIndex: setActiveImageIndex,
    containerHandlers,
  } = useViewportAutoSlider({
    itemCount: galleryImages.length,
    containerRef: heroMediaRef,
    intervalMs: 4800,
    resetKey: property?.id ?? slug,
    externalPause: isLightboxOpen,
  });

  const returnSearch = (location.state as LocationState | null)?.returnSearch;
  const backTarget =
    returnSearch && returnSearch.startsWith('/') ? returnSearch : '/';

  useEffect(() => {
    setFailedUrls({});
    setCopiedLink(false);
    setIsLightboxOpen(false);
    setLightboxInitialIndex(0);
  }, [location.pathname, property]);

  useEffect(() => {
    const len = galleryImages.length;
    if (len <= 1) return;
    preloadImageUrls([
      galleryImages[1]?.url,
      galleryImages[2]?.url,
      galleryImages[(activeImageIndex + 1) % len]?.url,
      galleryImages[(activeImageIndex + 2) % len]?.url,
    ]);
  }, [activeImageIndex, galleryImages]);

  const openLightboxAt = (index: number) => {
    setLightboxInitialIndex(index);
    setIsLightboxOpen(true);
  };

  const listingStatus = property ? resolveListingStatus(property) : 'active';
  const siteOrigin = desks?.siteOrigin;
  const localPhone = desks?.localPhone ?? SITE_CONFIG.localPhone;
  const diasporaPhone = desks?.diasporaPhone ?? SITE_CONFIG.diasporaPhone;

  if (!property) {
    return (
      <main id="main-content" tabIndex={-1} className="flex-1 bg-[#FAF9F6] py-16 px-4 focus:outline-none">
        <SeoHead
          titleOverride="Property Not Found — Pamaker Homes & Properties Kenya"
          descriptionOverride="This Nairobi residence may have been leased or sold. Explore active verified homes across Nairobi and surrounding residential neighborhoods."
          siteOrigin={siteOrigin}
          phone={localPhone}
          noIndex
        />
        <div className="max-w-xl mx-auto bg-white border border-[#E4E2DD] rounded-xl p-8 text-center space-y-4">
          <Building2
            className="w-10 h-10 text-[#1B5E3A] mx-auto"
            aria-hidden="true"
          />
          <h1 className="font-editorial text-3xl font-semibold text-[#141517]">
            Property Listing Not Found
          </h1>
          <p className="text-sm text-[#54575F]">
            The property reference you followed may have been sold, leased, or
            moved. Browse active verified inventory across Kenya below.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Property Search</span>
          </Link>
        </div>
      </main>
    );
  }

  if (listingStatus !== 'active') {
    const statusMeta = LISTING_STATUS_META[listingStatus];
    return (
      <main id="main-content" tabIndex={-1} className="flex-1 bg-[#FAF9F6] py-16 px-4 focus:outline-none">
        <SeoHead
          titleOverride={`${property.title} (${statusMeta.shortLabel}) — Pamaker Homes & Properties Kenya`}
          descriptionOverride="This property listing is currently off-market. Explore active verified Nairobi homes and residences."
          siteOrigin={siteOrigin}
          phone={localPhone}
          noIndex
        />
        <div className="max-w-xl mx-auto bg-white border border-[#E4E2DD] rounded-xl p-8 text-center space-y-4">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${statusMeta.badgeClass}`}
          >
            Status: {statusMeta.shortLabel}
          </span>
          <h1 className="font-editorial text-3xl font-semibold text-[#141517]">
            This Residence Is Marked {statusMeta.shortLabel}
          </h1>
          <p className="text-sm text-[#54575F]">
            {property.refCode} · {property.title} in {property.locationNode} is
            no longer active on the public market. Browse comparable available
            residences across Nairobi below.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Explore Active Residences</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isShortlisted = shortlistIds.includes(property.id);
  const specs = formatSpecSummary(property);
  const priceDisplay = formatPropertyPrice(property, currency);
  const whatsappUrl = buildWhatsAppInquiryUrl(property, currency, siteOrigin);
  const directionsUrl = buildGoogleMapsDirectionsUrl(property);
  const currentHero = galleryImages[activeImageIndex] ?? galleryImages[0];
  const imgFailed = Boolean(failedUrls[currentHero.url]);

  const relatedProperties = properties
    .filter(
      (p) =>
        p.id !== property.id &&
        isPubliclyVisibleListing(p) &&
        (p.category === property.category ||
          p.locationNode === property.locationNode)
    )
    .slice(0, 3);

  const handleCopyShareLink = () => {
    const shareUrl = buildPropertyCanonicalUrl(property, siteOrigin);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const nativeBadge = formatNativeCurrencyBadge(property, currency);
  const altPriceDisplay = formatPropertyPrice(
    property,
    currency === 'KES' ? 'USD' : 'KES'
  );
  const unitBenchmark =
    property.floorAreaSqft && property.purpose === 'sale'
      ? `KES ${Math.round(property.priceKes / property.floorAreaSqft).toLocaleString()} / Sq. Ft.`
      : property.landAcres && property.purpose === 'sale'
      ? `KES ${Math.round(property.priceKes / property.landAcres).toLocaleString()} / Acre`
      : property.floorAreaSqft
      ? `${property.floorAreaSqft.toLocaleString()} Sq. Ft.`
      : property.landAcres
      ? `${property.landAcres} Acre Parcel`
      : 'Full Compound / Turnkey';

  return (
    <main id="main-content" tabIndex={-1} className="flex-1 bg-[#FAF9F6] pb-24 lg:pb-12 focus:outline-none">
      <SeoHead
        property={property}
        currency={currency}
        siteOrigin={siteOrigin}
        phone={localPhone}
      />
      {/* Print-Only Client Dossier Letterhead */}
      <div className="hidden print:flex items-center justify-between border-b-2 border-[#1B5E3A] pb-3 mb-4 px-4">
        <div>
          <p className="font-editorial text-2xl font-semibold text-[#141517]">
            {SITE_CONFIG.legalName} · Client Property Dossier
          </p>
          <p className="text-xs text-[#54575F]">
            {SITE_CONFIG.socialHandle} · {SITE_CONFIG.officeAddress} · {localPhone}
          </p>
        </div>
        <div className="text-right text-xs font-mono tabular-nums">
          <p className="font-semibold text-[#1B5E3A]">Ref: {property.refCode}</p>
          <p>{priceDisplay}</p>
        </div>
      </div>

      {/* Top Breadcrumb & Action Bar */}
      <div className="bg-white border-b border-[#E4E2DD] no-print">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link
              to={backTarget}
              className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-semibold text-[#141517] hover:text-[#1B5E3A] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Search Results</span>
            </Link>
            <span aria-hidden="true" className="hidden sm:inline text-[#D5D2CA]">|</span>
            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-xs text-[#54575F]">
              <Link to="/" className="hover:text-[#1B5E3A] hover:underline">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link
                to={`/properties?nodes=${encodeURIComponent(property.locationNode)}`}
                className="hover:text-[#1B5E3A] hover:underline"
              >
                {property.locationNode}
              </Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="font-mono text-[#141517] font-medium">
                {property.refCode}
              </span>
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-[#141517] border border-[#E4E2DD] hover:bg-[#F2F0EB] rounded-lg transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-[#1B5E3A]" aria-hidden="true" />
              <span>Print / Save PDF Dossier</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleShortlist(property.id)}
              aria-pressed={isShortlisted}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                isShortlisted
                  ? 'bg-[#1B5E3A] text-white border-[#1B5E3A]'
                  : 'bg-white text-[#141517] border-[#E4E2DD] hover:bg-[#F2F0EB]'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${isShortlisted ? 'fill-white' : ''}`}
                aria-hidden="true"
              />
              <span>{isShortlisted ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-[#141517] border border-[#E4E2DD] hover:bg-[#F2F0EB] rounded-lg transition-colors"
            >
              {copiedLink ? (
                <>
                  <Check
                    className="w-3.5 h-3.5 text-[#1B5E3A]"
                    aria-hidden="true"
                  />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Share Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Dossier Layout */}
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 pt-6 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 Columns: Media + Title + Modular Dossier Tabs */}
          <div className="lg:col-span-8 space-y-6">
            {/* Taller Balanced Hero Image Frame + Inline Side Arrows + Thumbnail Strip */}
            <div className="space-y-2.5">
              <div
                ref={heroMediaRef}
                {...containerHandlers}
                onTouchStart={(e) => {
                  touchStartXRef.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  const startX = touchStartXRef.current;
                  touchStartXRef.current = null;
                  if (startX === null || galleryImages.length <= 1) return;
                  const endX = e.changedTouches[0]?.clientX;
                  if (typeof endX !== 'number') return;
                  const delta = endX - startX;
                  if (delta > 40) goPrev(true);
                  else if (delta < -40) goNext(true);
                }}
                className="relative aspect-[4/3] sm:aspect-[3/2] max-h-[540px] w-full rounded-xl overflow-hidden bg-[#F2F0EB] border border-[#E4E2DD] group"
              >
                {!imgFailed ? (
                  <OptimizedImage
                    src={currentHero.url}
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    alt={`${property.title} — ${currentHero.caption}`}
                    width={960}
                    height={717}
                    loading="eager"
                    decoding="sync"
                    fetchPriority="high"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedUrls((prev) => ({
                        ...prev,
                        [currentHero.url]: true,
                      }))
                    }
                    className="w-full h-full object-cover object-center cursor-pointer transition-transform duration-300 group-hover:scale-[1.01]"
                    onClick={() => openLightboxAt(activeImageIndex)}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EFECE4] to-[#E3DFD4] text-[#54575F]">
                    <Building2
                      className="w-10 h-10 mb-2 text-[#1B5E3A]"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-medium">
                      {property.locationNode}, {property.county}
                    </span>
                  </div>
                )}

                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        goPrev(true);
                      }}
                      aria-label="Previous property photo"
                      className="no-print absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#141517]/65 hover:bg-[#1B5E3A] text-white border border-white/25 backdrop-blur-xs flex items-center justify-center transition-all duration-150 opacity-90 sm:opacity-80 sm:group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-white"
                    >
                      <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        goNext(true);
                      }}
                      aria-label="Next property photo"
                      className="no-print absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#141517]/65 hover:bg-[#1B5E3A] text-white border border-white/25 backdrop-blur-xs flex items-center justify-center transition-all duration-150 opacity-90 sm:opacity-80 sm:group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-white"
                    >
                      <ChevronRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </>
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#141517]/80 to-transparent pointer-events-none"
                />
                <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2.5 text-white">
                  <span className="text-[11px] sm:text-xs font-mono tabular-nums truncate min-w-0">
                    {property.refCode} · {currentHero.caption}
                  </span>
                  <button
                    type="button"
                    onClick={() => openLightboxAt(activeImageIndex)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] sm:text-xs font-mono tabular-nums bg-[#141517]/80 hover:bg-[#1B5E3A] text-white rounded border border-white/20 transition-colors shrink-0 cursor-pointer"
                  >
                    <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View all {galleryImages.length} photos</span>
                  </button>
                </div>
              </div>

              {galleryImages.length > 1 && (
                <div
                  role="group"
                  aria-label="Property gallery filmstrip"
                  className="grid grid-cols-5 gap-1.5 sm:gap-2.5 no-print"
                >
                  {galleryImages.slice(0, 5).map((img, idx) => {
                    const hasOverflowTile =
                      idx === 4 && galleryImages.length > 5;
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
                            setActiveImageIndex(idx, true);
                          }
                        }}
                        aria-label={
                          hasOverflowTile
                            ? `Open full-screen gallery for ${remainingCount} more photos (${galleryImages.length} total)`
                            : `Preview photo ${idx + 1}: ${img.caption}`
                        }
                        aria-pressed={hasOverflowTile ? undefined : isSelected}
                        className={`relative aspect-[4/3] sm:aspect-[16/10] rounded-lg overflow-hidden border transition-all text-left cursor-pointer ${
                          isSelected
                            ? 'border-[#1B5E3A] ring-2 ring-[#1B5E3A]/35 opacity-100'
                            : 'border-[#E4E2DD] opacity-85 hover:opacity-100'
                        }`}
                      >
                        <OptimizedImage
                          src={img.url}
                          sizes="180px"
                          alt=""
                          width={320}
                          height={200}
                          loading="eager"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover bg-[#F2F0EB]"
                        />
                        {hasOverflowTile && (
                          <span className="absolute inset-0 bg-[#141517]/65 hover:bg-[#141517]/50 backdrop-blur-[1px] flex flex-col items-center justify-center text-white transition-colors">
                            <span className="text-xs sm:text-sm font-semibold tabular-nums leading-none">
                              +{remainingCount}
                            </span>
                            <span className="hidden sm:inline text-[10px] font-medium text-white/85 mt-0.5">
                              More
                            </span>
                          </span>
                        )}
                        <span className="sr-only">{img.caption}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-[#54575F] px-0.5 no-print">
                <span className="inline-flex items-center gap-1.5">
                  <Images className="w-3.5 h-3.5 text-[#1B5E3A]" aria-hidden="true" />
                  <span>
                    Photo {activeImageIndex + 1} of {galleryImages.length} ·{' '}
                    {property.locationNode}, {property.county}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => openLightboxAt(activeImageIndex)}
                  className="font-medium text-[#1B5E3A] hover:underline cursor-pointer"
                >
                  Open Full-Screen Lightbox
                </button>
              </div>
            </div>

            {/* Title, Price (Mobile/Tablet) & Unboxed Specs */}
            <div className="bg-white border border-[#E4E2DD] rounded-xl p-5 sm:p-6 space-y-5">
              <div className="border-b border-[#E4E2DD] pb-4 flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <p className="text-xs font-medium text-[#1B5E3A] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {property.statusLabel ?? 'Verified Listing'} ·{' '}
                      {property.landmarkSummary}
                    </span>
                  </p>
                  <h1 className="font-editorial text-2xl sm:text-4xl font-semibold text-[#141517] leading-tight">
                    {property.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#54575F] tabular-nums">
                    {specs.map((s, idx) => (
                      <React.Fragment key={s}>
                        {idx > 0 && <span aria-hidden="true">·</span>}
                        <span>{s}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="lg:hidden text-left">
                  <p className="text-2xl font-bold text-[#1B5E3A] tabular-nums">
                    {priceDisplay}
                  </p>
                  {property.serviceChargeNote && (
                    <p className="text-xs text-[#54575F] tabular-nums">
                      {property.serviceChargeNote}
                    </p>
                  )}
                </div>
              </div>

              {/* AEO Direct-Answer & Investment Snapshot */}
              <section
                aria-label="Direct-answer and investment snapshot"
                className="p-4 bg-[#FAF9F6] border border-[#E4E2DD] rounded-xl space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xs font-mono uppercase tracking-wider text-[#14452B] font-semibold">
                    Key Facts &amp; Investment Snapshot · {property.refCode}
                  </h2>
                  <span className="text-[11px] font-medium text-[#1B5E3A]">
                    Zero Viewing Fees · Instant WhatsApp Desk
                  </span>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-3 text-xs">
                  <div>
                    <dt className="text-[11px] text-[#54575F]">
                      Location &amp; Landmark
                    </dt>
                    <dd className="font-semibold text-[#141517] mt-0.5">
                      {property.locationNode}, {property.county} ({property.landmarkSummary})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#54575F]">
                      {property.purpose === 'sale'
                        ? 'Asking Price'
                        : property.purpose === 'short-stay'
                        ? 'Nightly Rate'
                        : 'Monthly Rent'}
                    </dt>
                    <dd className="font-semibold text-[#1B5E3A] tabular-nums mt-0.5">
                      {priceDisplay} ({altPriceDisplay}
                      {nativeBadge ? ` · ${nativeBadge}` : ''})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#54575F]">
                      Size &amp; Benchmark
                    </dt>
                    <dd className="font-semibold text-[#141517] tabular-nums mt-0.5">
                      {property.floorAreaSqft
                        ? `${property.floorAreaSqft.toLocaleString()} Sq. Ft. · `
                        : property.landAcres
                        ? `${property.landAcres} Acres · `
                        : ''}
                      {unitBenchmark}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#54575F]">
                      {isTitleEligibleListing(property)
                        ? 'Configuration & Tenure'
                        : 'Configuration & Terms'}
                    </dt>
                    <dd className="font-semibold text-[#141517] mt-0.5">
                      {specs.length > 0 ? specs.join(' · ') : property.category} ·{' '}
                      {isTitleEligibleListing(property)
                        ? property.tenure ?? 'Verified Title'
                        : property.depositMonths
                        ? `${property.depositMonths} Mo Deposit`
                        : 'Standard Tenancy Agreement'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#54575F]">
                      Verification &amp; Policy
                    </dt>
                    <dd className="font-semibold text-[#141517] mt-0.5">
                      {isTitleEligibleListing(property)
                        ? property.verifiedTitle
                          ? 'Ardhisasa Title Screened'
                          : 'Documentation in Progress'
                        : 'Vetted Landlord Mandate'}{' '}
                      · Zero Viewing Fees
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#54575F]">
                      {property.siblingUnits && property.siblingUnits.length > 0
                        ? 'Development Unit Options'
                        : 'Advisory Desk'}
                    </dt>
                    <dd className="font-semibold text-[#141517] mt-0.5">
                      {property.siblingUnits && property.siblingUnits.length > 0
                        ? `${property.siblingUnits.length + 1} tiers available in complex`
                        : `${localPhone} / ${diasporaPhone}`}
                    </dd>
                  </div>
                </dl>
              </section>

              <PropertyDossierContent property={property} siteOrigin={siteOrigin} />
            </div>
          </div>

          {/* Right 4 Columns: Sticky Advisory & Booking Conversion Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4 print-avoid-break">
            <div className="bg-white border border-[#E4E2DD] rounded-xl p-5 space-y-4">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#54575F]">
                  {property.purpose === 'sale'
                    ? 'Asking Sale Price'
                    : property.purpose === 'short-stay'
                    ? 'Nightly Short-Stay Rate'
                    : 'Monthly Rental Rate'}
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-[#1B5E3A] tabular-nums mt-1">
                  {priceDisplay}
                </p>
                {property.serviceChargeNote && (
                  <p className="text-xs text-[#54575F] tabular-nums mt-0.5">
                    {property.serviceChargeNote}
                  </p>
                )}
              </div>

              {property.locationPrecision === 'approximate_radius' && (
                <div className="p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg flex items-start gap-2 text-xs text-[#54575F]">
                  <Lock
                    className="w-4 h-4 text-[#1B5E3A] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="text-[#141517]">400m Privacy Zone:</strong>{' '}
                    Book a viewing to unlock exact gate pin &amp; estate entry.
                  </span>
                </div>
              )}

              <div className="space-y-2.5 pt-1 no-print">
                <button
                  type="button"
                  onClick={() => onBookViewing(property)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
                >
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  <span>Schedule Viewing</span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#1B5E3A] bg-[#F2F0EB] hover:bg-[#E4E2DD] rounded-lg transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>WhatsApp Agent</span>
                </a>

                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-[#141517] bg-white border border-[#E4E2DD] hover:bg-[#FAF9F6] rounded-lg transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {property.locationPrecision === 'approximate_radius'
                      ? 'Navigate to Zone Pin'
                      : 'Open Google Maps Directions'}
                  </span>
                </a>
              </div>

              <div className="pt-3 border-t border-[#E4E2DD] text-xs text-[#54575F] space-y-1">
                <p className="font-semibold text-[#141517]">
                  {property.agentName} · {property.agentTitle}
                </p>
                <p>
                  {property.agentCredential} ·{' '}
                  {isTitleEligibleListing(property)
                    ? 'Ardhisasa Title Screened'
                    : 'Vetted Landlord Mandate'}{' '}
                  · Zero Viewing Fees
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Kenyan Properties */}
        {relatedProperties.length > 0 && (
          <section aria-label="Comparable verified Kenyan properties" className="space-y-4 no-print">
            <div className="flex items-end justify-between border-b border-[#E4E2DD] pb-3">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#141517]">
                  Comparable Properties Nearby
                </h2>
                <p className="text-xs text-[#54575F]">
                  Similar vetted inventory in {property.locationNode} or matching
                  asset class
                </p>
              </div>
              <Link
                to="/"
                className="text-xs font-semibold text-[#1B5E3A] hover:underline"
              >
                Explore All Inventory
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedProperties.map((rel) => (
                <PropertyCard
                  key={rel.id}
                  property={rel}
                  currency={currency}
                  isShortlisted={shortlistIds.includes(rel.id)}
                  isHighlighted={false}
                  onToggleShortlist={onToggleShortlist}
                  onHoverChange={() => {}}
                  onSelectProperty={onSelectProperty}
                  siteOrigin={siteOrigin}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="mt-12 no-print">
        <FaqSection pageContext="properties" />
      </div>

      <PropertyGalleryLightbox
        images={galleryImages}
        title={property.title}
        refCode={property.refCode}
        initialIndex={lightboxInitialIndex}
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
      />

      {/* Mobile & Tablet Sticky Conversion Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E4E2DD] px-3.5 py-2 flex items-center justify-between gap-2 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] no-print">
        <div className="min-w-0">
          <p className="text-[10px] font-mono text-[#54575F] truncate">
            {property.refCode} · {property.locationNode}
          </p>
          <p className="text-sm font-bold text-[#1B5E3A] tabular-nums truncate">
            {priceDisplay}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp agent about ${property.refCode}`}
            className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold text-[#1B5E3A] bg-[#F2F0EB] hover:bg-[#E4E2DD] rounded-lg whitespace-nowrap"
          >
            <WhatsAppIcon className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => onBookViewing(property)}
            className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3.5 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg whitespace-nowrap"
          >
            <Calendar className="w-4 h-4" aria-hidden="true" />
            <span>Book Viewing</span>
          </button>
        </div>
      </div>
    </main>
  );
};
