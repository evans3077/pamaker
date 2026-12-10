import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  DollarSign,
  Download,
  Edit3,
  ExternalLink,
  ImagePlus,
  KeyRound,
  Layers,
  LayoutTemplate,
  Lock,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Undo2,
  Unlock,
  Wand2,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { KENYAN_NODES } from '../data/properties';
import {
  CorridorConfigItem,
  CurrencyCode,
  CurrencyControlConfig,
  DeskControlConfig,
  FilterControlConfig,
  HeroControlConfig,
  ListingPurpose,
  ListingStatus,
  Property,
  PropertyCategory,
  PropertyImageItem,
  SiteControlConfig,
} from '../types/property';
import {
  buildPropertyFromDraft,
  parseAndSplitCaption,
  ParsedListingDraft,
  slugifyText,
} from '../utils/captionParser';
import { formatPropertyPrice } from '../utils/propertySearch';
import {
  exportPropertiesAsJson,
  exportPropertiesAsTypeScript,
  LISTING_STATUS_META,
  LISTING_STATUSES,
  resolveListingStatus,
  StudioInventoryState,
} from '../utils/propertyStorage';
import { selectAdminStatusSummary } from '../utils/selectors';
import {
  ALL_PROPERTY_CATEGORIES,
  validateSiteControlConfig,
} from '../utils/siteControlStorage';
import {
  claimStudioPasscode,
  getStudioAuthState,
  rotateStudioPasscode,
  StudioAuthMode,
  verifyStudioPasscode,
} from '../utils/adminAuth';
import {
  ALLOWED_UPLOAD_MIME_TYPES,
  isSafeMediaUrl,
  isSafeSiteOrigin,
  MAX_GALLERY_IMAGES,
  MAX_UPLOAD_FILE_BYTES,
  sanitizeMediaUrl,
} from '../utils/urlSecurity';
import {
  DEFAULT_UPLOAD_MAX_DIMENSION,
  DEFAULT_UPLOAD_WEBP_QUALITY,
  optimizeImageFileToWebp,
} from '../utils/imageUploadOptimizer';
import { SeoHead } from '../components/SeoHead';

type AdminTab = 'listings' | 'hero' | 'filters' | 'currency_desks';
type InventoryStatusFilter = 'all' | ListingStatus;

interface AdminStudioPageProps {
  isUnlocked: boolean;
  onUnlockChange: (next: boolean) => void;
  liveProperties: Property[];
  studioState: StudioInventoryState;
  siteControlConfig: SiteControlConfig;
  hasRollback: boolean;
  currency: CurrencyCode;
  onSaveStudioState: (next: StudioInventoryState) => boolean | void;
  onSaveSiteControlConfig: (next: SiteControlConfig) => boolean | void;
  onRollbackSiteControlConfig: () => void;
  onResetAllControlPlane: () => void;
  onBackToProperties: () => void;
}

const SAMPLE_MULTI_UNIT_CAPTION = `Westlands Modern Apartments For Sale!
• 1 Bedroom (58 sqm) – KES 9.6Million
• 2 Bedroom (92 sqm) – KES 14.5Million
• 3 Bedroom + DSQ (142 sqm) – KES 19.02M
Amenities:
• Heated rooftop swimming pool
• Fully equipped gym & high-speed lifts
• Full backup generator & borehole water
Completion Date: Dec 2026
Location: Rhapta Road, Westlands`;

const CATEGORY_OPTIONS: { value: Exclude<PropertyCategory, 'all'>; label: string }[] = [
  { value: 'apartments', label: 'Apartments & Suites' },
  { value: 'penthouses', label: 'Penthouses' },
  { value: 'villas', label: 'Villas & Townhouses' },
  { value: 'short-stay', label: 'Airbnb & Short-Stay' },
  { value: 'land', label: 'Land & Plots' },
  { value: 'offices', label: 'Commercial & Offices' },
  { value: 'warehouses', label: 'Warehouses & Godowns' },
];

const PURPOSE_OPTIONS: { value: Exclude<ListingPurpose, 'all'>; label: string }[] = [
  { value: 'sale', label: 'Buy / For Sale' },
  { value: 'rent', label: 'Rent / To Let' },
  { value: 'short-stay', label: 'Airbnb & Short-Stay' },
];

const MARKETING_TAG_OPTIONS = [
  'Verified Listing',
  'Featured',
  'New',
  'Available',
  'Under Offer',
  'Off-Plan',
  'Furnished',
  'Serviced',
];

function createEmptyDraft(
  refCode = 'PM-NEW',
  kesPerUsd = SITE_CONFIG.kesPerUsd
): ParsedListingDraft {
  const rate = Number.isFinite(kesPerUsd) && kesPerUsd > 0 ? kesPerUsd : SITE_CONFIG.kesPerUsd;
  return {
    refCode,
    title: '',
    slug: '',
    description: '',
    purpose: 'sale',
    category: 'apartments',
    priceKes: 15000000,
    priceUsd: Math.round(15000000 / rate),
    primaryCurrency: 'KES',
    pricingBasis: 'total',
    locationNode: 'Westlands',
    county: 'Nairobi',
    landmarkSummary: 'Westlands, Nairobi',
    bedrooms: 2,
    bathrooms: 2,
    floorAreaSqft: 1200,
    landAcres: undefined,
    allEnsuite: true,
    dsq: false,
    furnished: false,
    offPlan: false,
    paymentPlan: undefined,
    borehole: true,
    backupGenerator: true,
    swimmingPool: false,
    gym: false,
    lift: true,
    gatedCommunity: true,
    tenure: 'Verified Title',
    listingStatus: 'active',
    statusTransitionReason: '',
    bookedUntil: '',
    statusLabel: 'New',
    serviceChargeNote: undefined,
    amenities: ['All Bedrooms En-Suite', 'Borehole Water', 'Full Backup Generator'],
  };
}

function draftFromProperty(p: Property): ParsedListingDraft {
  return {
    refCode: p.refCode,
    title: p.title,
    slug: p.slug,
    description: p.description,
    purpose: p.purpose,
    category: p.category,
    priceKes: p.priceKes,
    priceUsd: p.priceUsd,
    primaryCurrency: p.primaryCurrency ?? 'KES',
    pricingBasis: p.pricingBasis,
    locationNode: p.locationNode,
    county: p.county,
    landmarkSummary: p.landmarkSummary,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    floorAreaSqft: p.floorAreaSqft,
    landAcres: p.landAcres,
    allEnsuite: Boolean(p.allEnsuite),
    dsq: Boolean(p.dsq),
    furnished: Boolean(p.furnished),
    offPlan: Boolean(p.offPlan),
    paymentPlan: p.paymentPlan,
    borehole: Boolean(p.borehole),
    backupGenerator: Boolean(p.backupGenerator),
    swimmingPool: Boolean(p.swimmingPool),
    gym: Boolean(p.gym),
    lift: Boolean(p.lift),
    gatedCommunity: Boolean(p.gatedCommunity),
    tenure: p.tenure,
    listingStatus: resolveListingStatus(p),
    statusTransitionReason: p.statusTransition?.reason ?? '',
    bookedUntil: p.statusTransition?.bookedUntil ?? '',
    statusLabel: p.statusLabel ?? 'Verified Listing',
    serviceChargeNote: p.serviceChargeNote,
    amenities: [...p.amenities],
  };
}

export const AdminStudioPage: React.FC<AdminStudioPageProps> = ({
  isUnlocked,
  onUnlockChange,
  liveProperties,
  studioState,
  siteControlConfig,
  hasRollback,
  currency,
  onSaveStudioState,
  onSaveSiteControlConfig,
  onRollbackSiteControlConfig,
  onResetAllControlPlane,
  onBackToProperties,
}) => {
  const [authMode, setAuthMode] = useState<StudioAuthMode>(
    () => getStudioAuthState().mode
  );
  const [pinInput, setPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Passcode rotation & desk validation state
  const [currentRotatePin, setCurrentRotatePin] = useState('');
  const [nextRotatePin, setNextRotatePin] = useState('');
  const [confirmRotatePin, setConfirmRotatePin] = useState('');
  const [rotateStatus, setRotateStatus] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [desksError, setDesksError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('listings');

  // Smart Caption Parser state
  const [rawCaption, setRawCaption] = useState('');
  const [refPrefix, setRefPrefix] = useState('PM-120');
  const [parsedSplits, setParsedSplits] = useState<ParsedListingDraft[]>([]);
  const [activeSplitIdx, setActiveSplitIdx] = useState(0);

  // Listing Editor state
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ParsedListingDraft>(() =>
    createEmptyDraft('PM-120', siteControlConfig.currency.kesPerUsd)
  );
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [mediaError, setMediaError] = useState('');
  const [mediaOptimizationNote, setMediaOptimizationNote] = useState('');
  const [formFeedback, setFormFeedback] = useState<string>('');

  // Inventory table filters
  const [statusFilter, setStatusFilter] = useState<InventoryStatusFilter>('all');
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategory, setInventoryCategory] = useState<PropertyCategory>('all');
  const [editingTransitionPropId, setEditingTransitionPropId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [exportFeedback, setExportFeedback] = useState('');

  // Control plane local section drafts
  const [heroDraft, setHeroDraft] = useState<HeroControlConfig>(
    () => siteControlConfig.hero
  );
  const [heroQuickFilterDraft, setHeroQuickFilterDraft] = useState<boolean>(
    () => siteControlConfig.filters.showHeroQuickFilter
  );
  const [heroSlideAddId, setHeroSlideAddId] = useState<string>('');

  const [filtersDraft, setFiltersDraft] = useState<FilterControlConfig>(
    () => siteControlConfig.filters
  );
  const [corridorsDraft, setCorridorsDraft] = useState<CorridorConfigItem[]>(
    () => siteControlConfig.corridors
  );

  const [currencyDraft, setCurrencyDraft] = useState<CurrencyControlConfig>(
    () => siteControlConfig.currency
  );
  const [desksDraft, setDesksDraft] = useState<DeskControlConfig>(
    () => siteControlConfig.desks
  );

  useEffect(() => {
    setHeroDraft(siteControlConfig.hero);
    setHeroQuickFilterDraft(siteControlConfig.filters.showHeroQuickFilter);
    setFiltersDraft(siteControlConfig.filters);
    setCorridorsDraft(siteControlConfig.corridors);
    setCurrencyDraft(siteControlConfig.currency);
    setDesksDraft(siteControlConfig.desks);
  }, [siteControlConfig]);

  const statusCounts = useMemo(
    () =>
      selectAdminStatusSummary(
        liveProperties,
        siteControlConfig.visibilityRules
      ),
    [liveProperties, siteControlConfig.visibilityRules]
  );

  const validationWarnings = useMemo(
    () => validateSiteControlConfig(siteControlConfig, liveProperties),
    [siteControlConfig, liveProperties]
  );

  const propertyLookup = useMemo(() => {
    const map = new Map<string, Property>();
    for (const prop of liveProperties) {
      map.set(prop.id, prop);
      map.set(prop.refCode, prop);
    }
    return map;
  }, [liveProperties]);

  const activeAddableHeroProps = useMemo(
    () =>
      liveProperties.filter(
        (p) =>
          resolveListingStatus(p) === 'active' &&
          !heroDraft.slidePropertyIds.includes(p.id) &&
          !heroDraft.slidePropertyIds.includes(p.refCode)
      ),
    [heroDraft.slidePropertyIds, liveProperties]
  );

  const activeHeroSlidesCount = useMemo(() => {
    return siteControlConfig.hero.slidePropertyIds.filter((id) => {
      const prop = propertyLookup.get(id);
      return prop && resolveListingStatus(prop) === 'active';
    }).length;
  }, [propertyLookup, siteControlConfig.hero.slidePropertyIds]);

  const activeRate =
    Number.isFinite(siteControlConfig.currency.kesPerUsd) &&
    siteControlConfig.currency.kesPerUsd > 0
      ? siteControlConfig.currency.kesPerUsd
      : SITE_CONFIG.kesPerUsd;

  const handleSetupPasscode = (e: React.FormEvent) => {
    e.preventDefault();
    const res = claimStudioPasscode(pinInput, confirmPinInput);
    if (res.ok) {
      setPinError('');
      setPinInput('');
      setConfirmPinInput('');
      setAuthMode(getStudioAuthState().mode);
      onUnlockChange(true);
    } else {
      setPinError(res.error ?? 'Unable to initialize Studio passcode.');
    }
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const res = verifyStudioPasscode(pinInput);
    if (res.ok) {
      setPinError('');
      setPinInput('');
      onUnlockChange(true);
    } else {
      setPinError(res.error ?? 'Incorrect Studio passcode.');
    }
  };

  const handleLock = () => {
    onUnlockChange(false);
    setPinInput('');
    setConfirmPinInput('');
    setPinError('');
    setAuthMode(getStudioAuthState().mode);
  };

  const handleRotatePasscode = () => {
    const res = rotateStudioPasscode(
      currentRotatePin,
      nextRotatePin,
      confirmRotatePin
    );
    if (res.ok) {
      setCurrentRotatePin('');
      setNextRotatePin('');
      setConfirmRotatePin('');
      setRotateStatus({
        type: 'ok',
        text: 'Studio passcode rotated and stored securely as a new salted SHA-256 hash.',
      });
    } else {
      setRotateStatus({
        type: 'err',
        text: res.error ?? 'Unable to rotate passcode.',
      });
    }
  };

  const showToastFeedback = (msg: string) => {
    setExportFeedback(msg);
    setTimeout(() => setExportFeedback(''), 3500);
  };

  const persistStudioState = (next: StudioInventoryState): boolean => {
    const ok = onSaveStudioState(next);
    if (ok === false) {
      showToastFeedback(
        'Browser storage quota reached — export your bundle to avoid losing changes.'
      );
      return false;
    }
    return true;
  };

  const persistSiteControlConfig = (next: SiteControlConfig): boolean => {
    const ok = onSaveSiteControlConfig(next);
    if (ok === false) {
      showToastFeedback(
        'Browser storage quota reached — export your configuration bundle.'
      );
      return false;
    }
    return true;
  };

  const handleParseCaption = () => {
    const trimmed = rawCaption.trim();
    if (!trimmed) {
      setFormFeedback('Paste an Instagram caption before running Smart Parse.');
      return;
    }
    const drafts = parseAndSplitCaption(
      trimmed,
      refPrefix.trim() || 'PM-NEW',
      activeRate
    );
    setParsedSplits(drafts);
    setActiveSplitIdx(0);
    if (drafts.length > 0) {
      setEditingPropertyId(null);
      setDraft(drafts[0]);
      setFormFeedback(
        drafts.length > 1
          ? `Detected ${drafts.length} unit/offer splits (${drafts
              .map((d) => d.unitLabel ?? d.refCode)
              .join(', ')}). Review or click "Publish All ${drafts.length} Splits".`
          : `Parsed "${drafts[0].title}" into editor form.`
      );
    }
  };

  const handleSelectSplitDraft = (idx: number) => {
    setActiveSplitIdx(idx);
    const chosen = parsedSplits[idx];
    if (chosen) {
      setEditingPropertyId(null);
      setDraft(chosen);
    }
  };

  const handlePriceKesChange = (val: number) => {
    const cleanKes = Number.isFinite(val) && val >= 0 ? Math.round(val) : 0;
    setDraft((prev) => ({
      ...prev,
      priceKes: cleanKes,
      priceUsd: Math.round(cleanKes / activeRate),
    }));
  };

  const handlePriceUsdChange = (val: number) => {
    const cleanUsd = Number.isFinite(val) && val >= 0 ? Math.round(val) : 0;
    setDraft((prev) => ({
      ...prev,
      priceUsd: cleanUsd,
      priceKes: Math.round(cleanUsd * activeRate),
    }));
  };

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;
    setMediaError('');
    setMediaOptimizationNote('');

    const remainingSlots = Math.max(0, MAX_GALLERY_IMAGES - galleryUrls.length);
    if (remainingSlots === 0) {
      setMediaError(`Maximum of ${MAX_GALLERY_IMAGES} photos reached per listing.`);
      return;
    }

    const rejected: string[] = [];
    const accepted = files.slice(0, remainingSlots).filter((file) => {
      if (!ALLOWED_UPLOAD_MIME_TYPES.has(file.type)) {
        rejected.push(`${file.name} (unsupported file type — raster JPG/PNG/WebP/AVIF/GIF only)`);
        return false;
      }
      if (file.size > MAX_UPLOAD_FILE_BYTES) {
        rejected.push(`${file.name} (exceeds 3 MB size limit)`);
        return false;
      }
      return true;
    });

    if (files.length > remainingSlots) {
      rejected.push(`${files.length - remainingSlots} extra file(s) skipped (max ${MAX_GALLERY_IMAGES} images)`);
    }

    if (rejected.length > 0) {
      setMediaError(`Rejected: ${rejected.join('; ')}`);
    }

    if (accepted.length === 0) return;

    const results = await Promise.all(
      accepted.map(async (file) => {
        try {
          return await optimizeImageFileToWebp(file, {
            maxDimension: DEFAULT_UPLOAD_MAX_DIMENSION,
            quality: DEFAULT_UPLOAD_WEBP_QUALITY,
          });
        } catch {
          return null;
        }
      })
    );

    const safeDataUrls: string[] = [];
    let totalOrigBytes = 0;
    let totalOutBytes = 0;
    let webpCount = 0;

    for (let i = 0; i < accepted.length; i++) {
      const res = results[i];
      if (!res || !isSafeMediaUrl(res.dataUrl)) {
        setMediaError(`File "${accepted[i].name}" failed image safety validation.`);
        continue;
      }
      safeDataUrls.push(res.dataUrl);
      totalOrigBytes += res.originalBytes;
      totalOutBytes += res.outputBytes;
      if (res.convertedToWebp) webpCount += 1;
    }

    if (safeDataUrls.length > 0) {
      setGalleryUrls((prev) =>
        [...prev, ...safeDataUrls].slice(0, MAX_GALLERY_IMAGES)
      );
      if (webpCount > 0 && totalOrigBytes > 0) {
        const origKib = (totalOrigBytes / 1024).toFixed(1);
        const outKib = (totalOutBytes / 1024).toFixed(1);
        const savedPct = Math.max(
          0,
          Math.round(((totalOrigBytes - totalOutBytes) / totalOrigBytes) * 100)
        );
        setMediaOptimizationNote(
          `Optimized ${safeDataUrls.length} photo(s) to WebP (max ${DEFAULT_UPLOAD_MAX_DIMENSION}px): ${origKib} KiB → ${outKib} KiB (${savedPct}% saved).`
        );
      }
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (!isSafeMediaUrl(trimmed)) {
      setMediaError(
        'Only HTTPS image URLs, local /... asset paths, or safe raster images are allowed.'
      );
      return;
    }
    if (galleryUrls.length >= MAX_GALLERY_IMAGES) {
      setMediaError(`Maximum of ${MAX_GALLERY_IMAGES} photos allowed per listing.`);
      return;
    }
    setMediaError('');
    setGalleryUrls((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const moveGalleryImage = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target >= galleryUrls.length) return;
    setGalleryUrls((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const setPrimaryCover = (idx: number) => {
    if (idx === 0 || idx >= galleryUrls.length) return;
    setGalleryUrls((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.unshift(item);
      return next;
    });
  };

  const removeGalleryImage = (idx: number) => {
    setGalleryUrls((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) {
      setFormFeedback('Property title is required.');
      return;
    }

    const computedSlug =
      draft.slug.trim() || slugifyText(`${draft.title}-${draft.refCode}`);

    const resolvedAmenities = Array.from(
      new Set([
        ...(draft.allEnsuite ? ['All Bedrooms En-Suite'] : []),
        ...(draft.dsq ? ['DSQ Included'] : []),
        ...(draft.borehole ? ['Borehole Water'] : []),
        ...(draft.backupGenerator ? ['Full Backup Generator'] : []),
        ...(draft.swimmingPool ? ['Swimming Pool'] : []),
        ...(draft.gym ? ['Equipped Gym'] : []),
        ...(draft.lift ? ['High-Speed Lift'] : []),
        ...(draft.gatedCommunity ? ['Gated Community'] : []),
      ])
    );

    if (editingPropertyId) {
      const safeImages: PropertyImageItem[] =
        galleryUrls.length > 0
          ? galleryUrls.map((url, idx) => ({
              url,
              caption: `${draft.title} — photo ${idx + 1}`,
            }))
          : [];

      const patch: Partial<Property> = {
        refCode: draft.refCode,
        title: draft.title.trim(),
        slug: computedSlug,
        description: draft.description.trim() || draft.title.trim(),
        purpose: draft.purpose,
        category: draft.category,
        priceKes: draft.priceKes,
        priceUsd: draft.priceUsd,
        primaryCurrency: draft.primaryCurrency,
        pricingBasis:
          draft.purpose === 'short-stay'
            ? 'per_night'
            : draft.purpose === 'rent'
            ? 'per_month'
            : 'total',
        locationNode: draft.locationNode,
        county: draft.county,
        landmarkSummary: draft.landmarkSummary,
        bedrooms: draft.bedrooms,
        bathrooms: draft.bathrooms,
        floorAreaSqft: draft.floorAreaSqft,
        landAcres: draft.landAcres,
        allEnsuite: draft.allEnsuite,
        dsq: draft.dsq,
        furnished: draft.furnished,
        offPlan: draft.offPlan,
        borehole: draft.borehole,
        backupGenerator: draft.backupGenerator,
        swimmingPool: draft.swimmingPool,
        gym: draft.gym,
        lift: draft.lift,
        gatedCommunity: draft.gatedCommunity,
        tenure: draft.tenure,
        listingStatus: draft.listingStatus,
        statusTransition: {
          updatedAt: new Date().toISOString(),
          ...(draft.statusTransitionReason?.trim()
            ? { reason: draft.statusTransitionReason.trim() }
            : {}),
          ...(draft.listingStatus === 'booked' && draft.bookedUntil?.trim()
            ? { bookedUntil: draft.bookedUntil.trim() }
            : {}),
        },
        statusLabel: draft.statusLabel,
        amenities: resolvedAmenities.length > 0 ? resolvedAmenities : draft.amenities,
      };

      if (safeImages.length > 0) {
        patch.imageUrl = safeImages[0].url;
        patch.images = safeImages;
        patch.photoCount = safeImages.length;
      }

      persistStudioState({
        ...studioState,
        overrides: {
          ...studioState.overrides,
          [editingPropertyId]: {
            ...(studioState.overrides[editingPropertyId] ?? {}),
            ...patch,
          },
        },
      });
      setFormFeedback(
        `Updated "${draft.title}" (${draft.refCode}) · Status: ${LISTING_STATUS_META[draft.listingStatus].shortLabel}.`
      );
      setEditingPropertyId(null);
      setDraft(createEmptyDraft(`PM-${120 + studioState.customListings.length + 1}`, activeRate));
      setGalleryUrls([]);
      setMediaError('');
      return;
    }

    const built = buildPropertyFromDraft(
      {
        ...draft,
        slug: computedSlug,
        amenities:
          resolvedAmenities.length > 0 ? resolvedAmenities : draft.amenities,
      },
      galleryUrls
    );

    persistStudioState({
      ...studioState,
      customListings: [built, ...studioState.customListings],
    });
    setFormFeedback(
      `Published "${built.title}" (${built.refCode}) · Status: ${LISTING_STATUS_META[built.listingStatus ?? 'active'].shortLabel}.`
    );
    setDraft(createEmptyDraft(`PM-${120 + studioState.customListings.length + 2}`, activeRate));
    setGalleryUrls([]);
    setMediaError('');
  };

  const handlePublishAllSplits = () => {
    if (parsedSplits.length === 0) return;
    const newProperties = parsedSplits.map((split) =>
      buildPropertyFromDraft(split, galleryUrls)
    );
    persistStudioState({
      ...studioState,
      customListings: [...newProperties, ...studioState.customListings],
    });
    setFormFeedback(
      `Published all ${newProperties.length} split units (${newProperties
        .map((p) => p.refCode)
        .join(', ')}) to live inventory.`
    );
    setParsedSplits([]);
    setRawCaption('');
  };

  const handleEditExisting = (prop: Property) => {
    setActiveTab('listings');
    setEditingPropertyId(prop.id);
    setDraft(draftFromProperty(prop));
    setGalleryUrls(
      prop.images.length > 0
        ? prop.images.map((i) => sanitizeMediaUrl(i.url))
        : [sanitizeMediaUrl(prop.imageUrl)]
    );
    setMediaError('');
    setFormFeedback(`Editing ${prop.refCode} — ${prop.title}`);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLifecycleStatusChange = (propId: string, nextStatus: ListingStatus) => {
    const matched = propertyLookup.get(propId);
    const prevTransition =
      studioState.overrides[propId]?.statusTransition ?? matched?.statusTransition;
    const defaultReason =
      nextStatus === 'active'
        ? 'Reactivated for public storefront'
        : prevTransition?.reason;

    persistStudioState({
      ...studioState,
      overrides: {
        ...studioState.overrides,
        [propId]: {
          ...(studioState.overrides[propId] ?? {}),
          listingStatus: nextStatus,
          statusTransition: {
            updatedAt: new Date().toISOString(),
            ...(defaultReason ? { reason: defaultReason } : {}),
            ...(nextStatus === 'booked' && prevTransition?.bookedUntil
              ? { bookedUntil: prevTransition.bookedUntil }
              : {}),
          },
        },
      },
    });
    const meta = LISTING_STATUS_META[nextStatus];
    showToastFeedback(
      `${matched?.refCode ?? propId} marked ${meta.shortLabel} (${
        nextStatus === 'active'
          ? 'visible on public storefront'
          : 'automatically removed from public storefront & hero'
      }).`
    );
  };

  const handleStatusTransitionMetaChange = (
    propId: string,
    updates: { reason?: string; bookedUntil?: string }
  ) => {
    const matched = propertyLookup.get(propId);
    const currentStatus = matched ? resolveListingStatus(matched) : 'active';
    const prevTransition =
      studioState.overrides[propId]?.statusTransition ?? matched?.statusTransition;
    const nextReason =
      updates.reason !== undefined ? updates.reason : prevTransition?.reason;
    const nextBookedUntil =
      updates.bookedUntil !== undefined
        ? updates.bookedUntil
        : prevTransition?.bookedUntil;

    persistStudioState({
      ...studioState,
      overrides: {
        ...studioState.overrides,
        [propId]: {
          ...(studioState.overrides[propId] ?? {}),
          statusTransition: {
            updatedAt: new Date().toISOString(),
            ...(nextReason?.trim() ? { reason: nextReason.trim() } : {}),
            ...(currentStatus === 'booked' && nextBookedUntil?.trim()
              ? { bookedUntil: nextBookedUntil.trim() }
              : {}),
          },
        },
      },
    });
  };

  const handleMarketingTagChange = (propId: string, nextTag: string) => {
    persistStudioState({
      ...studioState,
      overrides: {
        ...studioState.overrides,
        [propId]: {
          ...(studioState.overrides[propId] ?? {}),
          statusLabel: nextTag,
        },
      },
    });
  };

  const handleToggleHeroMembership = (prop: Property) => {
    const isIncluded =
      siteControlConfig.hero.slidePropertyIds.includes(prop.id) ||
      siteControlConfig.hero.slidePropertyIds.includes(prop.refCode);
    const nextIds = isIncluded
      ? siteControlConfig.hero.slidePropertyIds.filter(
          (id) => id !== prop.id && id !== prop.refCode
        )
      : [...siteControlConfig.hero.slidePropertyIds, prop.id];

    persistSiteControlConfig({
      ...siteControlConfig,
      hero: {
        ...siteControlConfig.hero,
        slidePropertyIds: nextIds,
      },
    });
    showToastFeedback(
      isIncluded
        ? `Removed ${prop.refCode} from Hero Showcase slides.`
        : `Added ${prop.refCode} to Hero Showcase slides.`
    );
  };

  const handleDeleteListing = (propId: string) => {
    const isCustom = studioState.customListings.some((c) => c.id === propId);
    if (isCustom) {
      persistStudioState({
        ...studioState,
        customListings: studioState.customListings.filter((c) => c.id !== propId),
      });
    } else {
      persistStudioState({
        ...studioState,
        deletedIds: Array.from(new Set([...studioState.deletedIds, propId])),
      });
    }
    if (editingPropertyId === propId) {
      setEditingPropertyId(null);
      setDraft(createEmptyDraft('PM-NEW', activeRate));
      setGalleryUrls([]);
    }
  };

  const handleExport = (format: 'ts' | 'json') => {
    const content =
      format === 'ts'
        ? exportPropertiesAsTypeScript(liveProperties, siteControlConfig)
        : exportPropertiesAsJson(liveProperties, siteControlConfig);

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(content).catch(() => {});
    }

    if (typeof document !== 'undefined' && typeof Blob !== 'undefined') {
      try {
        const blob = new Blob([content], {
          type: format === 'ts' ? 'text/typescript' : 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download =
          format === 'ts' ? 'properties.ts' : 'pamaker-control-bundle.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch {
        // Ignore blob errors in headless test envs
      }
    }

    showToastFeedback(
      `Exported ${liveProperties.length} properties & full site control config as ${
        format === 'ts' ? 'properties.ts' : 'pamaker-control-bundle.json'
      } & copied to clipboard.`
    );
  };

  // Hero Tab handlers
  const handleMoveHeroSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= heroDraft.slidePropertyIds.length) return;
    setHeroDraft((prev) => {
      const next = [...prev.slidePropertyIds];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...prev, slidePropertyIds: next };
    });
  };

  const handleRemoveHeroSlide = (idx: number) => {
    setHeroDraft((prev) => ({
      ...prev,
      slidePropertyIds: prev.slidePropertyIds.filter((_, i) => i !== idx),
    }));
  };

  const handleAddHeroSlide = () => {
    const candidateId = heroSlideAddId || activeAddableHeroProps[0]?.id;
    if (!candidateId) return;
    setHeroDraft((prev) => ({
      ...prev,
      slidePropertyIds: prev.slidePropertyIds.includes(candidateId)
        ? prev.slidePropertyIds
        : [...prev.slidePropertyIds, candidateId],
    }));
    setHeroSlideAddId('');
  };

  const handleSaveHeroSection = (e: React.FormEvent) => {
    e.preventDefault();
    const syncedHero: HeroControlConfig = {
      ...heroDraft,
      stripBehavior: {
        autoCollapseMs: heroDraft.autoCollapseMs,
        hoverGraceMs: heroDraft.stripBehavior?.hoverGraceMs ?? 350,
        defaultCollapsed: heroDraft.defaultCollapsed,
        collapsedPillLabel: heroDraft.collapsedPillLabel,
      },
    };
    persistSiteControlConfig({
      ...siteControlConfig,
      hero: syncedHero,
      filters: {
        ...siteControlConfig.filters,
        showHeroQuickFilter: heroQuickFilterDraft,
      },
    });
    showToastFeedback('Saved Hero Showcase slides, headline & collapse behavior.');
  };

  // Filters & Corridors handlers
  const togglePurposeEnabled = (purpose: Exclude<ListingPurpose, 'all'>) => {
    setFiltersDraft((prev) => {
      const exists = prev.enabledPurposes.includes(purpose);
      return {
        ...prev,
        enabledPurposes: exists
          ? prev.enabledPurposes.filter((p) => p !== purpose)
          : [...prev.enabledPurposes, purpose],
      };
    });
  };

  const toggleCategoryEnabled = (cat: Exclude<PropertyCategory, 'all'>) => {
    setFiltersDraft((prev) => {
      const exists = prev.enabledCategories.includes(cat);
      return {
        ...prev,
        enabledCategories: exists
          ? prev.enabledCategories.filter((c) => c !== cat)
          : [...prev.enabledCategories, cat],
      };
    });
  };

  const toggleNodeEnabled = (node: string) => {
    setFiltersDraft((prev) => {
      const exists = prev.enabledNodes.includes(node);
      return {
        ...prev,
        enabledNodes: exists
          ? prev.enabledNodes.filter((n) => n !== node)
          : [...prev.enabledNodes, node],
      };
    });
  };

  const updateCorridorField = <K extends keyof CorridorConfigItem>(
    idx: number,
    key: K,
    value: CorridorConfigItem[K]
  ) => {
    setCorridorsDraft((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [key]: value } : item))
    );
  };

  const handleSaveFiltersAndCorridors = (e: React.FormEvent) => {
    e.preventDefault();
    persistSiteControlConfig({
      ...siteControlConfig,
      filters: filtersDraft,
      corridors: corridorsDraft,
    });
    showToastFeedback('Saved storefront filter options and neighborhood corridor presets.');
  };

  const handleSaveCurrencyAndDesks = (e: React.FormEvent) => {
    e.preventDefault();
    const candidateOrigin =
      desksDraft.siteOrigin.trim().replace(/\/+$/, '') || SITE_CONFIG.siteOrigin;
    if (!isSafeSiteOrigin(candidateOrigin)) {
      setDesksError(
        'Production share domain must be a valid https:// origin (for example https://pamakerhomes.co.ke).'
      );
      return;
    }
    if (
      !Number.isFinite(currencyDraft.kesPerUsd) ||
      currencyDraft.kesPerUsd < 50 ||
      currencyDraft.kesPerUsd > 500
    ) {
      setDesksError('Active KES per 1 USD rate must be between 50 and 500.');
      return;
    }
    setDesksError('');
    persistSiteControlConfig({
      ...siteControlConfig,
      currency: {
        ...currencyDraft,
        kesPerUsd: Math.round(currencyDraft.kesPerUsd * 100) / 100,
      },
      desks: {
        ...desksDraft,
        responseSlaMinutes:
          Number.isFinite(desksDraft.responseSlaMinutes) &&
          desksDraft.responseSlaMinutes > 0
            ? Math.min(1440, Math.round(desksDraft.responseSlaMinutes))
            : SITE_CONFIG.responseSlaMinutes,
        siteOrigin: candidateOrigin,
      },
    });
    showToastFeedback('Saved KES/USD exchange rate, WhatsApp desks, and canonical origin.');
  };

  const filteredInventory = useMemo(() => {
    const q = inventorySearch.trim().toLowerCase();
    return liveProperties.filter((p) => {
      const pStatus = resolveListingStatus(p);
      if (statusFilter !== 'all' && pStatus !== statusFilter) {
        return false;
      }
      if (inventoryCategory !== 'all' && p.category !== inventoryCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.refCode.toLowerCase().includes(q) ||
        p.locationNode.toLowerCase().includes(q) ||
        p.landmarkSummary.toLowerCase().includes(q)
      );
    });
  }, [inventoryCategory, inventorySearch, liveProperties, statusFilter]);

  if (!isUnlocked) {
    const isSetup = authMode === 'setup';
    return (
      <main id="main-content" className="flex-1 bg-[#FAF9F6] py-16 px-4">
        <SeoHead noIndex />
        <div className="max-w-md mx-auto bg-white border border-[#E4E2DD] rounded-2xl p-7 shadow-xs space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#1B5E3A] text-white flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-[#C89B3C]" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-editorial text-2xl font-semibold text-[#141517]">
                Pamaker Agent Studio
              </h1>
              <p className="text-xs text-[#54575F]">
                Production Control Plane &amp; Listing Management
              </p>
            </div>
          </div>

          {isSetup ? (
            <form method="post" onSubmit={handleSetupPasscode} className="space-y-4">
              <p className="text-xs text-[#43464D] bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg p-3 leading-relaxed">
                No hardcoded access codes are shipped in this workspace. Choose a
                Studio passcode (at least 4 characters) to initialize this
                control plane — only its salted SHA-256 hash is stored locally.
              </p>
              <div>
                <label
                  htmlFor="admin-studio-pin"
                  className="block text-xs font-semibold text-[#141517] mb-1.5"
                >
                  Create Studio Passcode
                </label>
                <div className="relative">
                  <KeyRound
                    className="w-4 h-4 text-[#54575F] absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-studio-pin"
                    name="studioPin"
                    type="password"
                    required
                    minLength={4}
                    maxLength={32}
                    autoComplete="new-password"
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      setPinError('');
                    }}
                    placeholder="Choose Studio passcode (min 4 chars)"
                    className="w-full h-10 pl-9 pr-3 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="admin-studio-pin-confirm"
                  className="block text-xs font-semibold text-[#141517] mb-1.5"
                >
                  Confirm Studio Passcode
                </label>
                <div className="relative">
                  <KeyRound
                    className="w-4 h-4 text-[#54575F] absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-studio-pin-confirm"
                    name="confirmStudioPin"
                    type="password"
                    required
                    minLength={4}
                    maxLength={32}
                    autoComplete="new-password"
                    value={confirmPinInput}
                    onChange={(e) => {
                      setConfirmPinInput(e.target.value);
                      setPinError('');
                    }}
                    placeholder="Re-enter Studio passcode"
                    className="w-full h-10 pl-9 pr-3 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                  />
                </div>
                {pinError && (
                  <p role="alert" className="text-xs text-red-700 mt-1.5">
                    {pinError}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
                >
                  <Unlock className="w-4 h-4" aria-hidden="true" />
                  <span>Set Passcode &amp; Open Studio</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToProperties}
                  className="px-4 py-2.5 text-sm font-medium text-[#141517] bg-[#F2F0EB] hover:bg-[#E4E2DD] rounded-lg transition-colors"
                >
                  Back
                </button>
              </div>
            </form>
          ) : (
            <form method="post" onSubmit={handleUnlock} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-studio-pin"
                  className="block text-xs font-semibold text-[#141517] mb-1.5"
                >
                  Enter Studio Passcode
                </label>
                <div className="relative">
                  <KeyRound
                    className="w-4 h-4 text-[#54575F] absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-studio-pin"
                    name="studioPin"
                    type="password"
                    required
                    minLength={4}
                    maxLength={32}
                    autoComplete="current-password"
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      setPinError('');
                    }}
                    placeholder="Enter Studio passcode"
                    className="w-full h-10 pl-9 pr-3 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                  />
                </div>
                {pinError && (
                  <p role="alert" className="text-xs text-red-700 mt-1.5">
                    {pinError}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
                >
                  <Unlock className="w-4 h-4" aria-hidden="true" />
                  <span>Unlock Control Plane</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToProperties}
                  className="px-4 py-2.5 text-sm font-medium text-[#141517] bg-[#F2F0EB] hover:bg-[#E4E2DD] rounded-lg transition-colors"
                >
                  Back
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    );
  }

  const jumpToWarningSection = (
    section: 'listings' | 'hero' | 'filters' | 'currency' | 'desks'
  ) => {
    if (section === 'listings') setActiveTab('listings');
    else if (section === 'hero') setActiveTab('hero');
    else if (section === 'filters') setActiveTab('filters');
    else setActiveTab('currency_desks');
  };

  return (
    <main id="main-content" className="flex-1 bg-[#FAF9F6] pb-16">
      <SeoHead noIndex />

      {/* Control Plane Summary Header */}
      <section className="bg-[#14452B] text-white border-b border-[#C89B3C]/35 py-6 sm:py-7">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <button
                type="button"
                onClick={onBackToProperties}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9B45B] hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to Public Search</span>
              </button>
              <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-white">
                Pamaker Homes Control Plane
              </h1>
              <p className="text-xs text-[#C9D8CE] tabular-nums">
                {statusCounts.active} public active · {statusCounts.total} total inventory ·{' '}
                {studioState.customListings.length} studio-added ·{' '}
                {Object.keys(studioState.overrides).length} modified
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleExport('ts')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#141517] bg-[#C89B3C] hover:bg-[#D9B45B] rounded-lg transition-colors"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export Control TS</span>
              </button>
              <button
                type="button"
                onClick={() => handleExport('json')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-colors"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                disabled={!hasRollback}
                onClick={() => {
                  onRollbackSiteControlConfig();
                  showToastFeedback(
                    'Rolled back site configuration to previous saved snapshot.'
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#E7EFEA] bg-white/5 hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed border border-white/15 rounded-lg transition-colors"
              >
                <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Rollback Config</span>
              </button>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#E7EFEA] bg-white/5 hover:bg-white/15 border border-white/15 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Defaults</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onResetAllControlPlane();
                    setConfirmReset(false);
                    setFormFeedback(
                      'Reset inventory and site controls back to repository defaults.'
                    );
                    showToastFeedback(
                      'Reset inventory and site configuration to defaults.'
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Confirm Reset All</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleLock}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#E7EFEA] hover:text-white rounded-lg"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lock</span>
              </button>
            </div>
          </div>

          {/* Live Portfolio Status & Config KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            <div className="bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#C9D8CE]">
                Active Public
              </p>
              <p className="text-lg font-bold text-[#7FD1B9] tabular-nums">
                {statusCounts.active}
              </p>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#C9D8CE]">
                Sold
              </p>
              <p className="text-lg font-bold text-white tabular-nums">
                {statusCounts.sold}
              </p>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#C9D8CE]">
                Rented
              </p>
              <p className="text-lg font-bold text-white tabular-nums">
                {statusCounts.rented}
              </p>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#C9D8CE]">
                Booked
              </p>
              <p className="text-lg font-bold text-white tabular-nums">
                {statusCounts.booked}
              </p>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#C9D8CE]">
                Draft
              </p>
              <p className="text-lg font-bold text-white tabular-nums">
                {statusCounts.draft}
              </p>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#C9D8CE]">
                Hero Slides
              </p>
              <p className="text-lg font-bold text-[#D9B45B] tabular-nums">
                {activeHeroSlidesCount} active
              </p>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5 col-span-2 sm:col-span-2 lg:col-span-1">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#C9D8CE]">
                FX Rate
              </p>
              <p className="text-sm font-bold text-white tabular-nums mt-0.5">
                1 USD = KES {activeRate}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 pt-5 space-y-6">
        {/* Validation Warnings Banner */}
        {validationWarnings.length > 0 && (
          <section
            aria-label="Configuration validation warnings"
            className="bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-950">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
              <span>
                {validationWarnings.length} Control Plane Validation{' '}
                {validationWarnings.length === 1 ? 'Warning' : 'Warnings'}
              </span>
            </div>
            <ul className="space-y-1.5 text-xs">
              {validationWarnings.map((w) => (
                <li
                  key={w.id}
                  className="flex flex-wrap items-center justify-between gap-2 text-amber-900"
                >
                  <span>
                    <strong className="uppercase font-mono text-[10px] mr-1.5">
                      [{w.severity}]
                    </strong>
                    {w.message}
                  </span>
                  <button
                    type="button"
                    onClick={() => jumpToWarningSection(w.section)}
                    className="text-[11px] font-semibold text-[#1B5E3A] hover:underline shrink-0"
                  >
                    Review in {w.section}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {exportFeedback && (
          <div
            role="status"
            className="p-3 bg-[#F3F8F5] border border-[#1B5E3A]/30 rounded-xl text-xs font-medium text-[#14452B] flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-[#1B5E3A] shrink-0" aria-hidden="true" />
            <span>{exportFeedback}</span>
          </div>
        )}

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="Control plane sections"
          className="flex flex-wrap items-center gap-2 border-b border-[#E4E2DD] pb-3"
        >
          {(
            [
              {
                id: 'listings',
                label: 'Listings & Statuses',
                icon: <Layers className="w-4 h-4" aria-hidden="true" />,
              },
              {
                id: 'hero',
                label: 'Hero & Copy',
                icon: <LayoutTemplate className="w-4 h-4" aria-hidden="true" />,
              },
              {
                id: 'filters',
                label: 'Filters & Corridors',
                icon: <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />,
              },
              {
                id: 'currency_desks',
                label: 'Currency & Desks',
                icon: <DollarSign className="w-4 h-4" aria-hidden="true" />,
              },
            ] as const
          ).map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#14452B] text-white border-[#14452B]'
                    : 'bg-white text-[#141517] border-[#E4E2DD] hover:border-[#1B5E3A]/50 hover:bg-[#F3F8F5]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: LISTINGS & STATUSES */}
        {activeTab === 'listings' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Smart Caption Parser + Multi-Image Gallery Curator */}
              <div className="lg:col-span-5 space-y-6">
                <section className="bg-white border border-[#E4E2DD] rounded-xl p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-editorial text-xl font-semibold text-[#141517] flex items-center gap-2">
                        <Wand2 className="w-4 h-4 text-[#1B5E3A]" aria-hidden="true" />
                        <span>Smart Instagram Caption Parser</span>
                      </h2>
                      <p className="text-xs text-[#54575F] mt-0.5">
                        Paste raw <code className="font-mono">listing.txt</code> captions. Multi-unit bedroom tiers and Rent+Sale offers split automatically.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRawCaption(SAMPLE_MULTI_UNIT_CAPTION)}
                      className="text-[11px] font-semibold text-[#1B5E3A] hover:underline shrink-0"
                    >
                      Load Sample
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor="admin-ref-prefix"
                        className="block text-[11px] font-medium text-[#54575F] mb-1"
                      >
                        Reference Code Prefix
                      </label>
                      <input
                        id="admin-ref-prefix"
                        name="refPrefix"
                        type="text"
                        value={refPrefix}
                        onChange={(e) => setRefPrefix(e.target.value)}
                        className="w-full h-9 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-caption-input"
                        className="block text-[11px] font-medium text-[#54575F] mb-1"
                      >
                        Raw Caption (KES / USD / Location / Amenities)
                      </label>
                      <textarea
                        id="admin-caption-input"
                        name="rawCaption"
                        rows={6}
                        value={rawCaption}
                        onChange={(e) => setRawCaption(e.target.value)}
                        placeholder="Paste Instagram caption here..."
                        className="w-full p-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A] leading-relaxed"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleParseCaption}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#C89B3C]" aria-hidden="true" />
                      <span>Auto-Parse &amp; Fill Form</span>
                    </button>
                  </div>

                  {parsedSplits.length > 1 && (
                    <div className="p-3.5 bg-[#F3F8F5] border border-[#1B5E3A]/25 rounded-xl space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#14452B] inline-flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{parsedSplits.length} Split Units Detected</span>
                        </span>
                        <button
                          type="button"
                          onClick={handlePublishAllSplits}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-[#1B5E3A] text-white rounded-md hover:bg-[#14452B]"
                        >
                          Publish All {parsedSplits.length} Splits
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {parsedSplits.map((split, idx) => (
                          <button
                            key={split.refCode}
                            type="button"
                            onClick={() => handleSelectSplitDraft(idx)}
                            className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors ${
                              idx === activeSplitIdx
                                ? 'bg-[#1B5E3A] text-white border-[#1B5E3A]'
                                : 'bg-white text-[#141517] border-[#E4E2DD] hover:border-[#1B5E3A]'
                            }`}
                          >
                            {split.refCode} ·{' '}
                            {split.unitLabel ?? `${split.bedrooms ?? ''} Bed`}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                {/* Multi-Image Upload & Cover Curator */}
                <section className="bg-white border border-[#E4E2DD] rounded-xl p-5 space-y-4">
                  <div>
                    <h2 className="font-editorial text-xl font-semibold text-[#141517] flex items-center gap-2">
                      <ImagePlus className="w-4 h-4 text-[#1B5E3A]" aria-hidden="true" />
                      <span>Gallery Uploader &amp; Cover Curator</span>
                    </h2>
                    <p className="text-xs text-[#54575F] mt-0.5">
                      Upload local photos or paste URLs. Index 0 is used as the primary card thumbnail.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-[#D5D2CA] hover:border-[#1B5E3A] rounded-xl bg-[#FAF9F6] text-xs font-semibold text-[#1B5E3A] cursor-pointer transition-colors">
                      <ImagePlus className="w-4 h-4" aria-hidden="true" />
                      <span>Upload Property Images (.webp, .jpg, .png)</span>
                      <input
                        name="galleryFiles"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                        multiple
                        onChange={handleUploadFiles}
                        className="sr-only"
                      />
                    </label>

                    <div className="flex gap-2">
                      <input
                        name="imageUrl"
                        type="url"
                        value={imageUrlInput}
                        onChange={(e) => {
                          setImageUrlInput(e.target.value);
                          setMediaError('');
                        }}
                        placeholder="Or paste HTTPS image URL or /asset/path..."
                        aria-label="Paste image path or URL"
                        className="flex-1 h-9 px-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                      />
                      <button
                        type="button"
                        onClick={handleAddImageUrl}
                        className="px-3 h-9 text-xs font-semibold bg-[#F2F0EB] hover:bg-[#E4E2DD] text-[#141517] rounded-lg transition-colors"
                      >
                        Add URL
                      </button>
                    </div>
                    {mediaError && (
                      <p role="alert" className="text-[11px] text-red-700 font-medium">
                        {mediaError}
                      </p>
                    )}
                    {mediaOptimizationNote && (
                      <p className="text-[11px] text-[#14452B] font-medium">
                        {mediaOptimizationNote}
                      </p>
                    )}
                  </div>

                  {galleryUrls.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      {galleryUrls.map((url, idx) => (
                        <div
                          key={`${url.slice(0, 32)}-${idx}`}
                          className={`border rounded-lg overflow-hidden bg-[#FAF9F6] ${
                            idx === 0
                              ? 'border-[#C89B3C] ring-1 ring-[#C89B3C]'
                              : 'border-[#E4E2DD]'
                          }`}
                        >
                          <div className="relative aspect-[16/10] bg-[#EFECE4]">
                            <img
                              src={sanitizeMediaUrl(url)}
                              alt={`Listing upload ${idx + 1}`}
                              width={320}
                              height={200}
                              className="w-full h-full object-cover"
                            />
                            {idx === 0 && (
                              <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 text-[10px] font-semibold bg-[#C89B3C] text-[#141517] rounded">
                                Primary Cover
                              </span>
                            )}
                          </div>
                          <div className="p-1.5 flex items-center justify-between gap-1">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => moveGalleryImage(idx, -1)}
                                disabled={idx === 0}
                                aria-label={`Move photo ${idx + 1} left`}
                                className="p-1 rounded hover:bg-[#E4E2DD] disabled:opacity-35"
                              >
                                <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveGalleryImage(idx, 1)}
                                disabled={idx === galleryUrls.length - 1}
                                aria-label={`Move photo ${idx + 1} right`}
                                className="p-1 rounded hover:bg-[#E4E2DD] disabled:opacity-35"
                              >
                                <ArrowRight className="w-3 h-3" aria-hidden="true" />
                              </button>
                              {idx !== 0 && (
                                <button
                                  type="button"
                                  onClick={() => setPrimaryCover(idx)}
                                  aria-label={`Set photo ${idx + 1} as cover`}
                                  title="Set as primary cover"
                                  className="p-1 rounded text-[#1B5E3A] hover:bg-[#E4E2DD]"
                                >
                                  <Star className="w-3 h-3" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => removeGalleryImage(idx)}
                              aria-label={`Remove photo ${idx + 1}`}
                              className="p-1 rounded text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#54575F] italic">
                      No custom photos staged yet. If publishing new without uploads, a fallback placeholder is attached until photos are added.
                    </p>
                  )}
                </section>
              </div>

              {/* Right Column: Listing Editor Form */}
              <form
                method="post"
                onSubmit={handleSaveListing}
                className="lg:col-span-7 bg-white border border-[#E4E2DD] rounded-xl p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E2DD] pb-3">
                  <div>
                    <h2 className="font-editorial text-xl font-semibold text-[#141517]">
                      {editingPropertyId
                        ? `Editing Listing (${draft.refCode})`
                        : 'Publish New Property Listing'}
                    </h2>
                    <p className="text-xs text-[#54575F]">
                      Active listings sync immediately across Search, Map, Hero, and SEO JSON-LD; Sold/Rented/Booked/Draft listings stay hidden publicly.
                    </p>
                  </div>
                  {editingPropertyId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPropertyId(null);
                        setDraft(createEmptyDraft('PM-NEW', activeRate));
                        setGalleryUrls([]);
                      }}
                      className="text-xs font-semibold text-[#1B5E3A] hover:underline"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                {formFeedback && (
                  <div
                    role="status"
                    className="p-3 bg-[#F3F8F5] border border-[#1B5E3A]/25 rounded-lg text-xs font-medium text-[#14452B]"
                  >
                    {formFeedback}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                  <div className="sm:col-span-8">
                    <label
                      htmlFor="studio-title"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Property Headline *
                    </label>
                    <input
                      id="studio-title"
                      name="title"
                      type="text"
                      required
                      value={draft.title}
                      onChange={(e) => {
                        const nextTitle = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          title: nextTitle,
                          slug: editingPropertyId
                            ? prev.slug
                            : slugifyText(`${nextTitle}-${prev.refCode}`),
                        }));
                      }}
                      placeholder="e.g. 4-Bedroom All En-Suite Villa to Let in Old Kitisuru"
                      className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label
                      htmlFor="studio-ref"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Reference Code
                    </label>
                    <input
                      id="studio-ref"
                      name="refCode"
                      type="text"
                      value={draft.refCode}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, refCode: e.target.value }))
                      }
                      className="w-full h-10 px-3 text-sm font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="studio-purpose"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Transaction Type
                    </label>
                    <select
                      id="studio-purpose"
                      name="purpose"
                      value={draft.purpose}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          purpose: e.target.value as Exclude<ListingPurpose, 'all'>,
                        }))
                      }
                      className="w-full h-10 px-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                    >
                      <option value="sale">For Sale</option>
                      <option value="rent">To Let / Rent</option>
                      <option value="short-stay">Airbnb / Short-Stay</option>
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="studio-category"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Property Vertical
                    </label>
                    <select
                      id="studio-category"
                      name="category"
                      value={draft.category}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          category: e.target.value as Exclude<PropertyCategory, 'all'>,
                        }))
                      }
                      className="w-full h-10 px-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                    >
                      {CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="studio-lifecycle-status"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Lifecycle Status
                    </label>
                    <select
                      id="studio-lifecycle-status"
                      name="listingStatus"
                      value={draft.listingStatus}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          listingStatus: e.target.value as ListingStatus,
                        }))
                      }
                      className="w-full h-10 px-3 text-xs font-semibold bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                    >
                      {LISTING_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {LISTING_STATUS_META[status].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="studio-status"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Marketing Tag
                    </label>
                    <select
                      id="studio-status"
                      name="statusLabel"
                      value={draft.statusLabel}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, statusLabel: e.target.value }))
                      }
                      className="w-full h-10 px-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                    >
                      {MARKETING_TAG_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  {draft.listingStatus !== 'active' && (
                    <>
                      <div
                        className={
                          draft.listingStatus === 'booked'
                            ? 'sm:col-span-8'
                            : 'sm:col-span-12'
                        }
                      >
                        <label
                          htmlFor="studio-status-reason"
                          className="block text-[11px] font-medium text-[#54575F] mb-1"
                        >
                          Status Transition Reason (Internal Audit Note)
                        </label>
                        <input
                          id="studio-status-reason"
                          name="statusTransitionReason"
                          type="text"
                          maxLength={200}
                          value={draft.statusTransitionReason ?? ''}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              statusTransitionReason: e.target.value,
                            }))
                          }
                          placeholder="e.g. Booking deposit cleared via escrow, Sold to private buyer..."
                          className="w-full h-10 px-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                        />
                      </div>

                      {draft.listingStatus === 'booked' && (
                        <div className="sm:col-span-4">
                          <label
                            htmlFor="studio-booked-until"
                            className="block text-[11px] font-medium text-[#54575F] mb-1"
                          >
                            Booked Until (Optional)
                          </label>
                          <input
                            id="studio-booked-until"
                            name="bookedUntil"
                            type="date"
                            value={draft.bookedUntil ?? ''}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                bookedUntil: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                          />
                        </div>
                      )}
                    </>
                  )}

                  <div className="sm:col-span-6">
                    <label
                      htmlFor="studio-node"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Neighborhood Node
                    </label>
                    <select
                      id="studio-node"
                      name="locationNode"
                      value={
                        (KENYAN_NODES as readonly string[]).includes(draft.locationNode)
                          ? draft.locationNode
                          : 'Westlands'
                      }
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, locationNode: e.target.value }))
                      }
                      className="w-full h-10 px-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                    >
                      {KENYAN_NODES.map((node) => (
                        <option key={node} value={node}>
                          {node}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-6">
                    <label
                      htmlFor="studio-landmark"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Landmark / Road Summary
                    </label>
                    <input
                      id="studio-landmark"
                      name="landmarkSummary"
                      type="text"
                      value={draft.landmarkSummary}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          landmarkSummary: e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label
                      htmlFor="studio-currency"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Native Listing Currency
                    </label>
                    <select
                      id="studio-currency"
                      name="primaryCurrency"
                      value={draft.primaryCurrency}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          primaryCurrency: e.target.value as CurrencyCode,
                        }))
                      }
                      className="w-full h-10 px-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                    >
                      <option value="KES">KES (Kenyan Shilling)</option>
                      <option value="USD">USD (US Dollar Native)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-4">
                    <label
                      htmlFor="studio-price-kes"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Price (KES) · FX 1 USD = {activeRate}
                    </label>
                    <input
                      id="studio-price-kes"
                      name="priceKes"
                      type="number"
                      min={0}
                      value={draft.priceKes}
                      onChange={(e) => handlePriceKesChange(Number(e.target.value))}
                      className="w-full h-10 px-3 text-xs font-mono tabular-nums bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label
                      htmlFor="studio-price-usd"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Price (USD)
                    </label>
                    <input
                      id="studio-price-usd"
                      name="priceUsd"
                      type="number"
                      min={0}
                      value={draft.priceUsd}
                      onChange={(e) => handlePriceUsdChange(Number(e.target.value))}
                      className="w-full h-10 px-3 text-xs font-mono tabular-nums bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="studio-beds"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Bedrooms
                    </label>
                    <input
                      id="studio-beds"
                      name="bedrooms"
                      type="number"
                      min={0}
                      value={draft.bedrooms ?? ''}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          bedrooms: e.target.value ? Number(e.target.value) : undefined,
                        }))
                      }
                      className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="studio-baths"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Bathrooms
                    </label>
                    <input
                      id="studio-baths"
                      name="bathrooms"
                      type="number"
                      min={0}
                      value={draft.bathrooms ?? ''}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          bathrooms: e.target.value ? Number(e.target.value) : undefined,
                        }))
                      }
                      className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="studio-sqft"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Area (Sq. Ft.)
                    </label>
                    <input
                      id="studio-sqft"
                      name="floorAreaSqft"
                      type="number"
                      min={0}
                      value={draft.floorAreaSqft ?? ''}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          floorAreaSqft: e.target.value
                            ? Number(e.target.value)
                            : undefined,
                        }))
                      }
                      className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="studio-acres"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Land (Acres)
                    </label>
                    <input
                      id="studio-acres"
                      name="landAcres"
                      type="number"
                      step="0.05"
                      min={0}
                      value={draft.landAcres ?? ''}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          landAcres: e.target.value
                            ? Number(e.target.value)
                            : undefined,
                        }))
                      }
                      className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-12">
                    <p className="text-[11px] font-medium text-[#54575F] mb-2">
                      Kenyan Infrastructure &amp; Estate Features
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                      {(
                        [
                          ['allEnsuite', 'All En-Suite'],
                          ['dsq', 'DSQ Included'],
                          ['borehole', 'Borehole'],
                          ['backupGenerator', 'Backup Gen'],
                          ['swimmingPool', 'Pool'],
                          ['gym', 'Gym'],
                          ['lift', 'High-Speed Lift'],
                          ['gatedCommunity', 'Gated Estate'],
                          ['furnished', 'Furnished'],
                          ['offPlan', 'Off-Plan'],
                        ] as const
                      ).map(([key, label]) => (
                        <label
                          key={key}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            name={key}
                            checked={Boolean(draft[key])}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                [key]: e.target.checked,
                              }))
                            }
                            className="accent-[#1B5E3A]"
                          />
                          <span className="text-[11px] text-[#141517]">{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="sm:col-span-12">
                    <label
                      htmlFor="studio-description"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Editorial Description (Clean Copy)
                    </label>
                    <textarea
                      id="studio-description"
                      name="description"
                      rows={4}
                      value={draft.description}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, description: e.target.value }))
                      }
                      placeholder="Write concise architectural & investment summary..."
                      className="w-full p-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A] leading-relaxed"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#E4E2DD]">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {editingPropertyId
                        ? 'Save Listing Changes'
                        : 'Publish Listing Live'}
                    </span>
                  </button>
                </div>
              </form>
            </div>

            {/* Live Inventory Management Table with Status Tabs & Inline Lifecycle Controls */}
            <section className="bg-white border border-[#E4E2DD] rounded-xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-editorial text-xl font-semibold text-[#141517]">
                    Portfolio Inventory &amp; Lifecycle Controls ({filteredInventory.length})
                  </h2>
                  <p className="text-xs text-[#54575F]">
                    Mark listings Sold, Rented, Booked, or Draft to automatically hide them from public grids, maps, corridors &amp; hero, or reactivate anytime.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    name="inventorySearch"
                    type="search"
                    value={inventorySearch}
                    onChange={(e) => setInventorySearch(e.target.value)}
                    placeholder="Filter ref, location, title..."
                    aria-label="Filter inventory table"
                    className="h-9 px-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                  />
                  <select
                    name="inventoryCategory"
                    value={inventoryCategory}
                    onChange={(e) =>
                      setInventoryCategory(e.target.value as PropertyCategory)
                    }
                    aria-label="Filter inventory by vertical"
                    className="h-9 px-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                  >
                    <option value="all">All Verticals</option>
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Status Filter Tabs */}
              <div
                role="group"
                aria-label="Filter inventory by lifecycle status"
                className="flex flex-wrap items-center gap-1.5 pt-1"
              >
                {(
                  [
                    { key: 'all', label: `All (${statusCounts.total})` },
                    { key: 'active', label: `Active (${statusCounts.active})` },
                    { key: 'sold', label: `Sold (${statusCounts.sold})` },
                    { key: 'rented', label: `Rented (${statusCounts.rented})` },
                    { key: 'booked', label: `Booked (${statusCounts.booked})` },
                    { key: 'draft', label: `Draft (${statusCounts.draft})` },
                  ] as const
                ).map((tab) => {
                  const pressed = statusFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      aria-pressed={pressed}
                      onClick={() => setStatusFilter(tab.key)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                        pressed
                          ? 'bg-[#1B5E3A] text-white border-[#1B5E3A]'
                          : 'bg-[#FAF9F6] text-[#141517] border-[#E4E2DD] hover:border-[#1B5E3A]/45'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E4E2DD] text-[11px] font-mono uppercase text-[#54575F]">
                      <th className="py-2.5 pr-3">Property</th>
                      <th className="py-2.5 px-3">Ref</th>
                      <th className="py-2.5 px-3">Location</th>
                      <th className="py-2.5 px-3">Price</th>
                      <th className="py-2.5 px-3">Lifecycle Status</th>
                      <th className="py-2.5 px-3">Tag</th>
                      <th className="py-2.5 px-3">Hero</th>
                      <th className="py-2.5 pl-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2F0EB]">
                    {filteredInventory.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="py-8 text-center text-xs text-[#54575F]"
                        >
                          No listings match the selected status tab and search filters.
                        </td>
                      </tr>
                    ) : (
                      filteredInventory.map((prop) => {
                        const status = resolveListingStatus(prop);
                        const statusMeta = LISTING_STATUS_META[status];
                        const inHero =
                          siteControlConfig.hero.slidePropertyIds.includes(prop.id) ||
                          siteControlConfig.hero.slidePropertyIds.includes(
                            prop.refCode
                          );
                        return (
                          <tr key={prop.id} className="hover:bg-[#FAF9F6]">
                            <td className="py-2.5 pr-3">
                              <div className="flex items-center gap-2.5 min-w-[210px]">
                                <img
                                  src={sanitizeMediaUrl(prop.imageUrl)}
                                  alt=""
                                  width={48}
                                  height={36}
                                  className="w-12 h-9 object-cover rounded bg-[#EFECE4] shrink-0"
                                />
                                <div className="min-w-0">
                                  <span className="font-semibold text-[#141517] line-clamp-1 block">
                                    {prop.title}
                                  </span>
                                  <span className="text-[10px] uppercase tracking-wide text-[#54575F]">
                                    {prop.category} · {prop.purpose}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[#1B5E3A] whitespace-nowrap">
                              {prop.refCode}
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              {prop.locationNode}
                            </td>
                            <td className="py-2.5 px-3 font-semibold tabular-nums whitespace-nowrap">
                              {formatPropertyPrice(prop, currency)}
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              <div className="space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`px-2 py-0.5 text-[10px] font-semibold rounded border ${statusMeta.badgeClass}`}
                                  >
                                    {statusMeta.shortLabel}
                                  </span>
                                  <select
                                    name={`lifecycle-${prop.refCode}`}
                                    value={status}
                                    onChange={(e) =>
                                      handleLifecycleStatusChange(
                                        prop.id,
                                        e.target.value as ListingStatus
                                      )
                                    }
                                    aria-label={`Lifecycle status for ${prop.refCode}`}
                                    className="h-7 px-1.5 text-[11px] bg-white border border-[#E4E2DD] rounded cursor-pointer"
                                  >
                                    {LISTING_STATUSES.map((st) => (
                                      <option key={st} value={st}>
                                        {LISTING_STATUS_META[st].shortLabel}
                                      </option>
                                    ))}
                                  </select>
                                  {status !== 'active' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setEditingTransitionPropId((prev) =>
                                          prev === prop.id ? null : prop.id
                                        )
                                      }
                                      aria-expanded={editingTransitionPropId === prop.id}
                                      aria-label={`Transition note for ${prop.refCode}`}
                                      className="px-1.5 py-0.5 text-[10px] font-medium text-[#1B5E3A] bg-[#F3F8F5] hover:bg-[#E4EFE8] border border-[#1B5E3A]/25 rounded cursor-pointer"
                                    >
                                      Note
                                    </button>
                                  )}
                                </div>
                                {prop.statusTransition && (
                                  <p className="text-[10px] text-[#54575F] max-w-[220px] whitespace-normal leading-tight">
                                    <span>
                                      Updated {prop.statusTransition.updatedAt.slice(0, 10)}
                                    </span>
                                    {prop.statusTransition.bookedUntil && (
                                      <span className="font-mono text-[#14452B]">
                                        {' '}
                                        · Until {prop.statusTransition.bookedUntil}
                                      </span>
                                    )}
                                    {prop.statusTransition.reason && (
                                      <span> · {prop.statusTransition.reason}</span>
                                    )}
                                  </p>
                                )}
                                {editingTransitionPropId === prop.id && (
                                  <div className="pt-1 flex flex-col gap-1 min-w-[200px]">
                                    <input
                                      type="text"
                                      maxLength={200}
                                      aria-label={`Transition reason for ${prop.refCode}`}
                                      value={prop.statusTransition?.reason ?? ''}
                                      onChange={(e) =>
                                        handleStatusTransitionMetaChange(prop.id, {
                                          reason: e.target.value,
                                        })
                                      }
                                      placeholder="Transition reason..."
                                      className="h-7 px-2 text-[11px] bg-[#FAF9F6] border border-[#E4E2DD] rounded"
                                    />
                                    {status === 'booked' && (
                                      <input
                                        type="date"
                                        aria-label={`Booked until for ${prop.refCode}`}
                                        value={prop.statusTransition?.bookedUntil ?? ''}
                                        onChange={(e) =>
                                          handleStatusTransitionMetaChange(prop.id, {
                                            bookedUntil: e.target.value,
                                          })
                                        }
                                        className="h-7 px-2 text-[11px] font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded"
                                      />
                                    )}
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="py-2.5 px-3">
                              <select
                                name={`status-${prop.refCode}`}
                                value={prop.statusLabel ?? 'Verified Listing'}
                                onChange={(e) =>
                                  handleMarketingTagChange(prop.id, e.target.value)
                                }
                                aria-label={`Marketing tag for ${prop.refCode}`}
                                className="h-7 px-2 text-[11px] bg-white border border-[#E4E2DD] rounded"
                              >
                                {MARKETING_TAG_OPTIONS.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              <button
                                type="button"
                                disabled={status !== 'active' && !inHero}
                                onClick={() => handleToggleHeroMembership(prop)}
                                aria-label={
                                  inHero
                                    ? `Remove ${prop.refCode} from hero slides`
                                    : `Add ${prop.refCode} to hero slides`
                                }
                                className={`px-2 py-1 text-[11px] font-semibold rounded border transition-colors ${
                                  inHero
                                    ? 'bg-[#C89B3C] text-[#141517] border-[#C89B3C]'
                                    : 'bg-white text-[#54575F] border-[#E4E2DD] hover:border-[#1B5E3A] hover:text-[#1B5E3A] disabled:opacity-40'
                                }`}
                              >
                                {inHero ? 'In Hero' : '+ Hero'}
                              </button>
                            </td>
                            <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <Link
                                  to={`/property/${prop.slug}`}
                                  aria-label={`View ${prop.refCode}`}
                                  className="p-1.5 text-[#54575F] hover:text-[#1B5E3A] rounded hover:bg-[#F2F0EB]"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => handleEditExisting(prop)}
                                  aria-label={`Edit ${prop.refCode}`}
                                  className="p-1.5 text-[#1B5E3A] rounded hover:bg-[#F2F0EB]"
                                >
                                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteListing(prop.id)}
                                  aria-label={`Delete ${prop.refCode}`}
                                  className="p-1.5 text-red-700 rounded hover:bg-red-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: HERO & COPY */}
        {activeTab === 'hero' && (
          <form
            method="post"
            onSubmit={handleSaveHeroSection}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            {/* Left: Ordered Hero Showcase Slides */}
            <section className="lg:col-span-6 bg-white border border-[#E4E2DD] rounded-xl p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-editorial text-xl font-semibold text-[#141517]">
                  Hero Showcase Listings ({heroDraft.slidePropertyIds.length})
                </h2>
                <p className="text-xs text-[#54575F] mt-0.5">
                  Select and order active properties featured in the public hero spotlight. Non-active properties are filtered out automatically.
                </p>
              </div>

              <div className="space-y-2.5">
                {heroDraft.slidePropertyIds.length === 0 ? (
                  <p className="text-xs text-[#54575F] p-4 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg">
                    No explicit slides selected — public hero will display the top active properties.
                  </p>
                ) : (
                  heroDraft.slidePropertyIds.map((idOrRef, idx) => {
                    const matched = propertyLookup.get(idOrRef);
                    const matchedStatus = matched
                      ? resolveListingStatus(matched)
                      : 'draft';
                    const isInactive = !matched || matchedStatus !== 'active';

                    return (
                      <div
                        key={`${idOrRef}-${idx}`}
                        className={`flex items-center justify-between gap-3 p-2.5 rounded-lg border ${
                          isInactive
                            ? 'bg-amber-50 border-amber-300'
                            : 'bg-[#FAF9F6] border-[#E4E2DD]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-xs font-mono text-[#54575F] w-5 text-center shrink-0">
                            {idx + 1}
                          </span>
                          {matched && (
                            <img
                              src={sanitizeMediaUrl(matched.imageUrl)}
                              alt=""
                              width={48}
                              height={36}
                              className="w-12 h-9 object-cover rounded shrink-0 bg-[#EFECE4]"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#141517] truncate">
                              {matched
                                ? `${matched.refCode} · ${matched.title}`
                                : `Missing ID: ${idOrRef}`}
                            </p>
                            <p className="text-[11px] text-[#54575F]">
                              {matched
                                ? `${matched.locationNode} · ${
                                    isInactive
                                      ? `Hidden publicly (${LISTING_STATUS_META[matchedStatus].shortLabel})`
                                      : 'Active in Hero'
                                  }`
                                : 'Listing not found in inventory'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveHeroSlide(idx, -1)}
                            aria-label={`Move hero slide ${idx + 1} up`}
                            className="p-1.5 rounded border border-[#E4E2DD] bg-white hover:bg-[#F2F0EB] disabled:opacity-40"
                          >
                            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === heroDraft.slidePropertyIds.length - 1}
                            onClick={() => handleMoveHeroSlide(idx, 1)}
                            aria-label={`Move hero slide ${idx + 1} down`}
                            className="p-1.5 rounded border border-[#E4E2DD] bg-white hover:bg-[#F2F0EB] disabled:opacity-40"
                          >
                            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveHeroSlide(idx)}
                            aria-label={`Remove hero slide ${idx + 1}`}
                            className="p-1.5 rounded border border-red-200 bg-white text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="pt-2 border-t border-[#E4E2DD] flex flex-wrap gap-2">
                <select
                  aria-label="Select active listing to add to hero"
                  value={heroSlideAddId || activeAddableHeroProps[0]?.id || ''}
                  onChange={(e) => setHeroSlideAddId(e.target.value)}
                  className="flex-1 min-w-[200px] h-9 px-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                >
                  {activeAddableHeroProps.length === 0 ? (
                    <option value="">All active listings already added</option>
                  ) : (
                    activeAddableHeroProps.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.refCode} · {p.locationNode} — {p.title}
                      </option>
                    ))
                  )}
                </select>
                <button
                  type="button"
                  disabled={activeAddableHeroProps.length === 0}
                  onClick={handleAddHeroSlide}
                  className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] disabled:opacity-40 rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Slide</span>
                </button>
              </div>
            </section>

            {/* Right: Hero Editorial Copy & Collapse Settings */}
            <section className="lg:col-span-6 bg-white border border-[#E4E2DD] rounded-xl p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-editorial text-xl font-semibold text-[#141517]">
                  Hero Editorial Copy &amp; Dock Behavior
                </h2>
                <p className="text-xs text-[#54575F] mt-0.5">
                  Customize the headline, corridor summary, mobile auto-collapse timing, and hero quick-filter dock.
                </p>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label
                    htmlFor="hero-eyebrow-input"
                    className="block text-[11px] font-medium text-[#54575F] mb-1"
                  >
                    Eyebrow Brand Label
                  </label>
                  <input
                    id="hero-eyebrow-input"
                    type="text"
                    value={heroDraft.eyebrowLabel}
                    onChange={(e) =>
                      setHeroDraft((prev) => ({
                        ...prev,
                        eyebrowLabel: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                  />
                </div>

                <div>
                  <label
                    htmlFor="hero-headline-input"
                    className="block text-[11px] font-medium text-[#54575F] mb-1"
                  >
                    Hero Headline
                  </label>
                  <input
                    id="hero-headline-input"
                    type="text"
                    value={heroDraft.headline}
                    onChange={(e) =>
                      setHeroDraft((prev) => ({ ...prev, headline: e.target.value }))
                    }
                    className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                  />
                </div>

                <div>
                  <label
                    htmlFor="hero-summary-input"
                    className="block text-[11px] font-medium text-[#54575F] mb-1"
                  >
                    Neighborhood Corridor Summary
                  </label>
                  <textarea
                    id="hero-summary-input"
                    rows={3}
                    value={heroDraft.summary}
                    onChange={(e) =>
                      setHeroDraft((prev) => ({ ...prev, summary: e.target.value }))
                    }
                    className="w-full p-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="hero-collapsed-pill-input"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Mobile Collapsed Pill Label
                    </label>
                    <input
                      id="hero-collapsed-pill-input"
                      type="text"
                      value={heroDraft.collapsedPillLabel}
                      onChange={(e) =>
                        setHeroDraft((prev) => ({
                          ...prev,
                          collapsedPillLabel: e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="hero-autocollapse-input"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Auto-Collapse Delay (ms, 0 = manual only)
                    </label>
                    <input
                      id="hero-autocollapse-input"
                      type="number"
                      min={0}
                      step={500}
                      value={heroDraft.autoCollapseMs}
                      onChange={(e) =>
                        setHeroDraft((prev) => ({
                          ...prev,
                          autoCollapseMs: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                      className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="hero-hovergrace-input"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Unhover Grace Delay (ms)
                    </label>
                    <input
                      id="hero-hovergrace-input"
                      type="number"
                      min={0}
                      max={5000}
                      step={50}
                      value={heroDraft.stripBehavior?.hoverGraceMs ?? 350}
                      onChange={(e) =>
                        setHeroDraft((prev) => ({
                          ...prev,
                          stripBehavior: {
                            autoCollapseMs: prev.autoCollapseMs,
                            hoverGraceMs: Math.max(0, Number(e.target.value) || 0),
                            defaultCollapsed: prev.defaultCollapsed,
                            collapsedPillLabel: prev.collapsedPillLabel,
                          },
                        }))
                      }
                      className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <label className="flex items-center gap-2 p-2.5 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={heroDraft.defaultCollapsed}
                      onChange={(e) =>
                        setHeroDraft((prev) => ({
                          ...prev,
                          defaultCollapsed: e.target.checked,
                        }))
                      }
                      className="accent-[#1B5E3A]"
                    />
                    <span>Start editorial copy collapsed</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={heroQuickFilterDraft}
                      onChange={(e) => setHeroQuickFilterDraft(e.target.checked)}
                      className="accent-[#1B5E3A]"
                    />
                    <span>Show Hero Quick-Filter Dock</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E4E2DD] flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Apply Hero Settings</span>
                </button>
              </div>
            </section>
          </form>
        )}

        {/* TAB 3: FILTERS & CORRIDORS */}
        {activeTab === 'filters' && (
          <form
            method="post"
            onSubmit={handleSaveFiltersAndCorridors}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Filter Options Controls */}
              <section className="lg:col-span-5 bg-white border border-[#E4E2DD] rounded-xl p-5 sm:p-6 space-y-5">
                <div>
                  <h2 className="font-editorial text-xl font-semibold text-[#141517]">
                    Storefront Filter Options
                  </h2>
                  <p className="text-xs text-[#54575F] mt-0.5">
                    Control which transaction intents, property categories, and Nairobi hubs appear in public search filters.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#141517]">
                    Enabled Transaction Intents
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {PURPOSE_OPTIONS.map((p) => (
                      <label
                        key={p.value}
                        className="flex items-center gap-2 px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={filtersDraft.enabledPurposes.includes(p.value)}
                          onChange={() => togglePurposeEnabled(p.value)}
                          className="accent-[#1B5E3A]"
                        />
                        <span>{p.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#141517]">
                    Enabled Property Categories
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {CATEGORY_OPTIONS.map((c) => (
                      <label
                        key={c.value}
                        className="flex items-center gap-2 px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={filtersDraft.enabledCategories.includes(c.value)}
                          onChange={() => toggleCategoryEnabled(c.value)}
                          className="accent-[#1B5E3A]"
                        />
                        <span>{c.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#141517]">
                      Enabled Nairobi Neighborhood Nodes ({filtersDraft.enabledNodes.length}/{KENYAN_NODES.length})
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setFiltersDraft((prev) => ({
                          ...prev,
                          enabledNodes: [...KENYAN_NODES],
                          enabledCategories: [...ALL_PROPERTY_CATEGORIES],
                          enabledPurposes: ['sale', 'rent', 'short-stay'],
                        }))
                      }
                      className="text-[11px] font-semibold text-[#1B5E3A] hover:underline"
                    >
                      Enable All
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {KENYAN_NODES.map((node) => (
                      <label
                        key={node}
                        className="flex items-center gap-2 px-2.5 py-1.5 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-md cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={filtersDraft.enabledNodes.includes(node)}
                          onChange={() => toggleNodeEnabled(node)}
                          className="accent-[#1B5E3A]"
                        />
                        <span className="truncate">{node}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </section>

              {/* Corridor Landing Presets */}
              <section className="lg:col-span-7 bg-white border border-[#E4E2DD] rounded-xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-editorial text-xl font-semibold text-[#141517]">
                      Neighborhood Corridor Presets ({corridorsDraft.filter((c) => c.enabled).length} enabled)
                    </h2>
                    <p className="text-xs text-[#54575F] mt-0.5">
                      Toggle corridor routes or refine headings, benchmark notes, and SEO titles for dedicated neighborhood landing pages.
                    </p>
                  </div>
                </div>

                <div className="space-y-3.5">
                  {corridorsDraft.map((corridor, idx) => (
                    <div
                      key={corridor.path}
                      className="p-4 bg-[#FAF9F6] border border-[#E4E2DD] rounded-xl space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#1B5E3A]">
                            {corridor.path}
                          </span>
                          <span className="text-xs text-[#54575F]">
                            ({corridor.locationNode} · {corridor.category})
                          </span>
                        </div>
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141517] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={corridor.enabled}
                            onChange={(e) =>
                              updateCorridorField(idx, 'enabled', e.target.checked)
                            }
                            className="accent-[#1B5E3A]"
                          />
                          <span>{corridor.enabled ? 'Enabled' : 'Disabled'}</span>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[10px] font-medium text-[#54575F] mb-0.5">
                            Corridor Heading
                          </label>
                          <input
                            type="text"
                            value={corridor.heading}
                            onChange={(e) =>
                              updateCorridorField(idx, 'heading', e.target.value)
                            }
                            aria-label={`Heading for ${corridor.path}`}
                            className="w-full h-9 px-2.5 text-xs bg-white border border-[#E4E2DD] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-medium text-[#54575F] mb-0.5">
                            Benchmark Note
                          </label>
                          <input
                            type="text"
                            value={corridor.benchmarkNote}
                            onChange={(e) =>
                              updateCorridorField(idx, 'benchmarkNote', e.target.value)
                            }
                            aria-label={`Benchmark note for ${corridor.path}`}
                            className="w-full h-9 px-2.5 text-xs bg-white border border-[#E4E2DD] rounded-lg"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] font-medium text-[#54575F] mb-0.5">
                            SEO Page Title
                          </label>
                          <input
                            type="text"
                            value={corridor.seoTitle}
                            onChange={(e) =>
                              updateCorridorField(idx, 'seoTitle', e.target.value)
                            }
                            aria-label={`SEO title for ${corridor.path}`}
                            className="w-full h-9 px-2.5 text-xs bg-white border border-[#E4E2DD] rounded-lg"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#E4E2DD] flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
                  >
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Apply Filters &amp; Corridors</span>
                  </button>
                </div>
              </section>
            </div>
          </form>
        )}

        {/* TAB 4: CURRENCY & DESKS */}
        {activeTab === 'currency_desks' && (
          <form
            method="post"
            onSubmit={handleSaveCurrencyAndDesks}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            {/* Currency & Exchange Rate */}
            <section className="lg:col-span-6 bg-white border border-[#E4E2DD] rounded-xl p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-editorial text-xl font-semibold text-[#141517]">
                  KES / USD Exchange Rate &amp; Storefront Currency
                </h2>
                <p className="text-xs text-[#54575F] mt-0.5">
                  Adjusting the active KES per 1 USD exchange rate dynamically updates converted prices across property cards, filters, dossiers, and calculators.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="control-default-currency"
                    className="block text-[11px] font-medium text-[#54575F] mb-1"
                  >
                    Default Storefront Currency
                  </label>
                  <select
                    id="control-default-currency"
                    value={currencyDraft.defaultCurrency}
                    onChange={(e) =>
                      setCurrencyDraft((prev) => ({
                        ...prev,
                        defaultCurrency: e.target.value as CurrencyCode,
                      }))
                    }
                    className="w-full h-10 px-3 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                  >
                    <option value="KES">KES (Kenyan Shilling)</option>
                    <option value="USD">USD (US Dollar)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="control-kes-per-usd"
                    className="block text-[11px] font-medium text-[#54575F] mb-1"
                  >
                    Active KES per 1 USD Rate
                  </label>
                  <input
                    id="control-kes-per-usd"
                    type="number"
                    min={1}
                    step="0.5"
                    value={currencyDraft.kesPerUsd}
                    onChange={(e) => {
                      setDesksError('');
                      setCurrencyDraft((prev) => ({
                        ...prev,
                        kesPerUsd: Number(e.target.value) || 0,
                      }));
                    }}
                    className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={currencyDraft.autoConvertFromKes}
                  onChange={(e) =>
                    setCurrencyDraft((prev) => ({
                      ...prev,
                      autoConvertFromKes: e.target.checked,
                    }))
                  }
                  className="accent-[#1B5E3A]"
                />
                <span>
                  Dynamically recalculate USD/KES equivalents across all public listings when FX rate changes
                </span>
              </label>

              <div className="p-3.5 bg-[#F3F8F5] border border-[#1B5E3A]/20 rounded-xl text-xs space-y-1 tabular-nums">
                <p className="font-semibold text-[#14452B]">Live FX Preview</p>
                <p className="text-[#54575F]">
                  KES 15,000,000 → USD{' '}
                  {currencyDraft.kesPerUsd > 0
                    ? Math.round(15000000 / currencyDraft.kesPerUsd).toLocaleString()
                    : '—'}
                  {' · '}
                  USD 5,500 → KES{' '}
                  {currencyDraft.kesPerUsd > 0
                    ? Math.round(5500 * currencyDraft.kesPerUsd).toLocaleString()
                    : '—'}
                </p>
              </div>
            </section>

            {/* WhatsApp Desks & Production Origin */}
            <section className="lg:col-span-6 bg-white border border-[#E4E2DD] rounded-xl p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-editorial text-xl font-semibold text-[#141517]">
                  WhatsApp Desks &amp; Canonical Domain
                </h2>
                <p className="text-xs text-[#54575F] mt-0.5">
                  Update viewing/diaspora WhatsApp numbers, response SLA, and the production origin used across share links and JSON-LD schema.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="desk-local-phone"
                    className="block text-[11px] font-medium text-[#54575F] mb-1"
                  >
                    Primary Viewing Phone Display
                  </label>
                  <input
                    id="desk-local-phone"
                    type="text"
                    value={desksDraft.localPhone}
                    onChange={(e) =>
                      setDesksDraft((prev) => ({ ...prev, localPhone: e.target.value }))
                    }
                    className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="desk-local-wa"
                    className="block text-[11px] font-medium text-[#54575F] mb-1"
                  >
                    Primary Viewing WhatsApp (2547...)
                  </label>
                  <input
                    id="desk-local-wa"
                    type="text"
                    value={desksDraft.localWhatsapp}
                    onChange={(e) =>
                      setDesksDraft((prev) => ({
                        ...prev,
                        localWhatsapp: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="desk-diaspora-phone"
                    className="block text-[11px] font-medium text-[#54575F] mb-1"
                  >
                    Diaspora Advisory Phone Display
                  </label>
                  <input
                    id="desk-diaspora-phone"
                    type="text"
                    value={desksDraft.diasporaPhone}
                    onChange={(e) =>
                      setDesksDraft((prev) => ({
                        ...prev,
                        diasporaPhone: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="desk-diaspora-wa"
                    className="block text-[11px] font-medium text-[#54575F] mb-1"
                  >
                    Diaspora Advisory WhatsApp (2547...)
                  </label>
                  <input
                    id="desk-diaspora-wa"
                    type="text"
                    value={desksDraft.diasporaWhatsapp}
                    onChange={(e) =>
                      setDesksDraft((prev) => ({
                        ...prev,
                        diasporaWhatsapp: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="desk-sla-minutes"
                    className="block text-[11px] font-medium text-[#54575F] mb-1"
                  >
                    Response SLA (minutes)
                  </label>
                  <input
                    id="desk-sla-minutes"
                    type="number"
                    min={1}
                    value={desksDraft.responseSlaMinutes}
                    onChange={(e) =>
                      setDesksDraft((prev) => ({
                        ...prev,
                        responseSlaMinutes: Number(e.target.value) || 1,
                      }))
                    }
                    className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="desk-site-origin"
                    className="block text-[11px] font-medium text-[#54575F] mb-1"
                  >
                    Production Share Domain
                  </label>
                  <input
                    id="desk-site-origin"
                    type="url"
                    value={desksDraft.siteOrigin}
                    onChange={(e) => {
                      setDesksError('');
                      setDesksDraft((prev) => ({ ...prev, siteOrigin: e.target.value }));
                    }}
                    className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                  />
                </div>
              </div>

              {desksError && (
                <p
                  role="alert"
                  className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                >
                  {desksError}
                </p>
              )}

              <div className="pt-3 border-t border-[#E4E2DD] flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Apply Currency &amp; Desks</span>
                </button>
              </div>
            </section>

            {authMode !== 'env' && (
              <section className="lg:col-span-12 bg-white border border-[#E4E2DD] rounded-xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-editorial text-xl font-semibold text-[#141517]">
                      Rotate Studio Passcode
                    </h2>
                    <p className="text-xs text-[#54575F] mt-0.5">
                      Update the Studio access passcode stored as a salted SHA-256 hash in this browser.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#F3F8F5] text-[#14452B] border border-[#1B5E3A]/20">
                    <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Salted SHA-256 Active</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label
                      htmlFor="rotate-current-pin"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Current Passcode
                    </label>
                    <input
                      id="rotate-current-pin"
                      type="password"
                      autoComplete="current-password"
                      maxLength={32}
                      value={currentRotatePin}
                      onChange={(e) => {
                        setCurrentRotatePin(e.target.value);
                        setRotateStatus(null);
                      }}
                      className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rotate-next-pin"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      New Passcode (4–32 chars)
                    </label>
                    <input
                      id="rotate-next-pin"
                      type="password"
                      autoComplete="new-password"
                      maxLength={32}
                      value={nextRotatePin}
                      onChange={(e) => {
                        setNextRotatePin(e.target.value);
                        setRotateStatus(null);
                      }}
                      className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rotate-confirm-pin"
                      className="block text-[11px] font-medium text-[#54575F] mb-1"
                    >
                      Confirm New Passcode
                    </label>
                    <input
                      id="rotate-confirm-pin"
                      type="password"
                      autoComplete="new-password"
                      maxLength={32}
                      value={confirmRotatePin}
                      onChange={(e) => {
                        setConfirmRotatePin(e.target.value);
                        setRotateStatus(null);
                      }}
                      className="w-full h-10 px-3 text-xs font-mono bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                    />
                  </div>
                </div>

                {rotateStatus && (
                  <p
                    role="status"
                    className={`text-xs px-3 py-2 rounded-lg border ${
                      rotateStatus.type === 'ok'
                        ? 'text-[#14452B] bg-[#F3F8F5] border-[#1B5E3A]/20'
                        : 'text-red-700 bg-red-50 border-red-200'
                    }`}
                  >
                    {rotateStatus.text}
                  </p>
                )}

                <div className="pt-3 border-t border-[#E4E2DD] flex justify-end">
                  <button
                    type="button"
                    onClick={handleRotatePasscode}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#141517] bg-[#FAF9F6] hover:bg-[#EFECE4] border border-[#E4E2DD] rounded-lg transition-colors"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#1B5E3A]" aria-hidden="true" />
                    <span>Update Passcode</span>
                  </button>
                </div>
              </section>
            )}
          </form>
        )}
      </div>
    </main>
  );
};
