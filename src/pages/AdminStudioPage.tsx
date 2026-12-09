import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  ImagePlus,
  KeyRound,
  Layers,
  Lock,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Unlock,
  Wand2,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { KENYAN_NODES } from '../data/properties';
import {
  CurrencyCode,
  ListingPurpose,
  Property,
  PropertyCategory,
  PropertyImageItem,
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
  StudioInventoryState,
} from '../utils/propertyStorage';
import { SeoHead } from '../components/SeoHead';

const ADMIN_SESSION_KEY = 'pamaker_admin_unlocked_v1';

interface AdminStudioPageProps {
  liveProperties: Property[];
  studioState: StudioInventoryState;
  currency: CurrencyCode;
  onSaveStudioState: (next: StudioInventoryState) => void;
  onResetStudioState: () => void;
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

const STATUS_OPTIONS = [
  'Verified Listing',
  'Featured',
  'New',
  'Available',
  'Under Offer',
  'Off-Plan',
  'Furnished',
  'Sold / Leased',
];

function createEmptyDraft(refCode = 'PM-NEW'): ParsedListingDraft {
  return {
    refCode,
    title: '',
    slug: '',
    description: '',
    purpose: 'sale',
    category: 'apartments',
    priceKes: 15000000,
    priceUsd: Math.round(15000000 / SITE_CONFIG.kesPerUsd),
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
    statusLabel: p.statusLabel ?? 'Verified Listing',
    serviceChargeNote: p.serviceChargeNote,
    amenities: [...p.amenities],
  };
}

export const AdminStudioPage: React.FC<AdminStudioPageProps> = ({
  liveProperties,
  studioState,
  currency,
  onSaveStudioState,
  onResetStudioState,
  onBackToProperties,
}) => {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    try {
      return (
        typeof window !== 'undefined' &&
        window.sessionStorage?.getItem(ADMIN_SESSION_KEY) === '1'
      );
    } catch {
      return false;
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Smart Caption Parser state
  const [rawCaption, setRawCaption] = useState('');
  const [refPrefix, setRefPrefix] = useState('PM-120');
  const [parsedSplits, setParsedSplits] = useState<ParsedListingDraft[]>([]);
  const [activeSplitIdx, setActiveSplitIdx] = useState(0);

  // Listing Editor state
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ParsedListingDraft>(() =>
    createEmptyDraft('PM-120')
  );
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [formFeedback, setFormFeedback] = useState<string>('');

  // Inventory table filters
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategory, setInventoryCategory] = useState<PropertyCategory>('all');
  const [confirmReset, setConfirmReset] = useState(false);
  const [exportFeedback, setExportFeedback] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === SITE_CONFIG.adminPin) {
      setPinError('');
      setIsUnlocked(true);
      try {
        window.sessionStorage?.setItem(ADMIN_SESSION_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    } else {
      setPinError('Incorrect Studio PIN. Check with Pamaker Advisory desk.');
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);
    setPinInput('');
    try {
      window.sessionStorage?.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore
    }
  };

  const handleParseCaption = () => {
    const trimmed = rawCaption.trim();
    if (!trimmed) {
      setFormFeedback('Paste an Instagram caption before running Smart Parse.');
      return;
    }
    const drafts = parseAndSplitCaption(trimmed, refPrefix.trim() || 'PM-NEW');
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
      priceUsd: Math.round(cleanKes / SITE_CONFIG.kesPerUsd),
    }));
  };

  const handlePriceUsdChange = (val: number) => {
    const cleanUsd = Number.isFinite(val) && val >= 0 ? Math.round(val) : 0;
    setDraft((prev) => ({
      ...prev,
      priceUsd: cleanUsd,
      priceKes: Math.round(cleanUsd * SITE_CONFIG.kesPerUsd),
    }));
  };

  const handleUploadFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setGalleryUrls((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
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
        statusLabel: draft.statusLabel,
        amenities: resolvedAmenities.length > 0 ? resolvedAmenities : draft.amenities,
      };

      if (safeImages.length > 0) {
        patch.imageUrl = safeImages[0].url;
        patch.images = safeImages;
        patch.photoCount = safeImages.length;
      }

      onSaveStudioState({
        ...studioState,
        overrides: {
          ...studioState.overrides,
          [editingPropertyId]: {
            ...(studioState.overrides[editingPropertyId] ?? {}),
            ...patch,
          },
        },
      });
      setFormFeedback(`Updated listing "${draft.title}" (${draft.refCode}).`);
      setEditingPropertyId(null);
      setDraft(createEmptyDraft(`PM-${120 + studioState.customListings.length + 1}`));
      setGalleryUrls([]);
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

    onSaveStudioState({
      ...studioState,
      customListings: [built, ...studioState.customListings],
    });
    setFormFeedback(
      `Published "${built.title}" (${built.refCode}) to live storefront inventory.`
    );
    setDraft(createEmptyDraft(`PM-${120 + studioState.customListings.length + 2}`));
    setGalleryUrls([]);
  };

  const handlePublishAllSplits = () => {
    if (parsedSplits.length === 0) return;
    const newProperties = parsedSplits.map((split) =>
      buildPropertyFromDraft(split, galleryUrls)
    );
    onSaveStudioState({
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
    setEditingPropertyId(prop.id);
    setDraft(draftFromProperty(prop));
    setGalleryUrls(
      prop.images.length > 0 ? prop.images.map((i) => i.url) : [prop.imageUrl]
    );
    setFormFeedback(`Editing ${prop.refCode} — ${prop.title}`);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleInlineStatusChange = (propId: string, nextStatus: string) => {
    onSaveStudioState({
      ...studioState,
      overrides: {
        ...studioState.overrides,
        [propId]: {
          ...(studioState.overrides[propId] ?? {}),
          statusLabel: nextStatus,
        },
      },
    });
  };

  const handleDeleteListing = (propId: string) => {
    const isCustom = studioState.customListings.some((c) => c.id === propId);
    if (isCustom) {
      onSaveStudioState({
        ...studioState,
        customListings: studioState.customListings.filter((c) => c.id !== propId),
      });
    } else {
      onSaveStudioState({
        ...studioState,
        deletedIds: Array.from(new Set([...studioState.deletedIds, propId])),
      });
    }
    if (editingPropertyId === propId) {
      setEditingPropertyId(null);
      setDraft(createEmptyDraft());
      setGalleryUrls([]);
    }
  };

  const handleExport = (format: 'ts' | 'json') => {
    const content =
      format === 'ts'
        ? exportPropertiesAsTypeScript(liveProperties)
        : exportPropertiesAsJson(liveProperties);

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
        a.download = format === 'ts' ? 'properties.ts' : 'pamaker-properties.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch {
        // Ignore blob errors in headless test envs
      }
    }

    setExportFeedback(
      `Exported ${liveProperties.length} properties as ${
        format === 'ts' ? 'properties.ts' : 'pamaker-properties.json'
      } & copied to clipboard.`
    );
    setTimeout(() => setExportFeedback(''), 3500);
  };

  const filteredInventory = useMemo(() => {
    const q = inventorySearch.trim().toLowerCase();
    return liveProperties.filter((p) => {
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
  }, [inventoryCategory, inventorySearch, liveProperties]);

  if (!isUnlocked) {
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
                Internal Listing &amp; Smart Caption Management Portal
              </p>
            </div>
          </div>

          <form method="post" onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label
                htmlFor="admin-studio-pin"
                className="block text-xs font-semibold text-[#141517] mb-1.5"
              >
                Enter Studio Access PIN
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
                  inputMode="numeric"
                  autoComplete="off"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError('');
                  }}
                  placeholder="4-digit agency PIN"
                  className="w-full h-10 pl-9 pr-3 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                />
              </div>
              {pinError && (
                <p role="alert" className="text-xs text-red-700 mt-1.5">
                  {pinError}
                </p>
              )}
              <p className="text-[11px] text-[#54575F] mt-2">
                Default demo PIN: <code className="font-mono text-[#1B5E3A]">{SITE_CONFIG.adminPin}</code>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
              >
                <Unlock className="w-4 h-4" aria-hidden="true" />
                <span>Unlock Listing Studio</span>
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
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" className="flex-1 bg-[#FAF9F6] pb-16">
      <SeoHead noIndex />

      {/* Studio Header */}
      <section className="bg-[#14452B] text-white border-b border-[#C89B3C]/35 py-7">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-6 flex flex-wrap items-center justify-between gap-4">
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
              Pamaker Homes Listing Studio
            </h1>
            <p className="text-xs text-[#C9D8CE] tabular-nums">
              {liveProperties.length} live listings · {studioState.customListings.length}{' '}
              studio-added · {Object.keys(studioState.overrides).length} modified
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleExport('ts')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#141517] bg-[#C89B3C] hover:bg-[#D9B45B] rounded-lg transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export properties.ts</span>
            </button>
            <button
              type="button"
              onClick={() => handleExport('json')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-colors"
            >
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export JSON</span>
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
                  onResetStudioState();
                  setConfirmReset(false);
                  setFormFeedback('Reset live inventory back to synced repository assets.');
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
      </section>

      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 pt-6 space-y-8">
        {exportFeedback && (
          <div
            role="status"
            className="p-3 bg-[#F3F8F5] border border-[#1B5E3A]/30 rounded-xl text-xs font-medium text-[#14452B] flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-[#1B5E3A] shrink-0" aria-hidden="true" />
            <span>{exportFeedback}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Smart Caption Parser + Multi-Image Gallery Curator */}
          <div className="lg:col-span-5 space-y-6">
            {/* Smart Instagram Caption Parser */}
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
                        {split.refCode} · {split.unitLabel ?? `${split.bedrooms ?? ''} Bed`}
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
                    accept="image/*"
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
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Or paste image path / URL..."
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
              </div>

              {galleryUrls.length > 0 ? (
                <div className="grid grid-cols-2 gap-2.5">
                  {galleryUrls.map((url, idx) => (
                    <div
                      key={`${url.slice(0, 32)}-${idx}`}
                      className={`border rounded-lg overflow-hidden bg-[#FAF9F6] ${
                        idx === 0 ? 'border-[#C89B3C] ring-1 ring-[#C89B3C]' : 'border-[#E4E2DD]'
                      }`}
                    >
                      <div className="relative aspect-[16/10] bg-[#EFECE4]">
                        <img
                          src={url}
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
                  Saved directly to browser persistence and immediately live across Search, Map, and SEO JSON-LD.
                </p>
              </div>
              {editingPropertyId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingPropertyId(null);
                    setDraft(createEmptyDraft('PM-NEW'));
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

              <div className="sm:col-span-4">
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

              <div className="sm:col-span-4">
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

              <div className="sm:col-span-4">
                <label
                  htmlFor="studio-status"
                  className="block text-[11px] font-medium text-[#54575F] mb-1"
                >
                  Availability Status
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
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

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
                  Price (KES)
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
                      landAcres: e.target.value ? Number(e.target.value) : undefined,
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
                  {editingPropertyId ? 'Save Listing Changes' : 'Publish Listing Live'}
                </span>
              </button>
            </div>
          </form>
        </div>

        {/* Live Inventory Management Table */}
        <section className="bg-white border border-[#E4E2DD] rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-xl font-semibold text-[#141517]">
                Live Portfolio Inventory ({filteredInventory.length})
              </h2>
              <p className="text-xs text-[#54575F]">
                Manage status tags, edit pricing or photography, or inspect live SEO pages.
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

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E4E2DD] text-[11px] font-mono uppercase text-[#54575F]">
                  <th className="py-2.5 pr-3">Property</th>
                  <th className="py-2.5 px-3">Ref</th>
                  <th className="py-2.5 px-3">Location</th>
                  <th className="py-2.5 px-3">Vertical</th>
                  <th className="py-2.5 px-3">Price</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F0EB]">
                {filteredInventory.map((prop) => (
                  <tr key={prop.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2.5 min-w-[220px]">
                        <img
                          src={prop.imageUrl}
                          alt=""
                          width={48}
                          height={36}
                          className="w-12 h-9 object-cover rounded bg-[#EFECE4] shrink-0"
                        />
                        <span className="font-semibold text-[#141517] line-clamp-1">
                          {prop.title}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[#1B5E3A] whitespace-nowrap">
                      {prop.refCode}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {prop.locationNode}
                    </td>
                    <td className="py-2.5 px-3 capitalize whitespace-nowrap">
                      {prop.category}
                    </td>
                    <td className="py-2.5 px-3 font-semibold tabular-nums whitespace-nowrap">
                      {formatPropertyPrice(prop, currency)}
                    </td>
                    <td className="py-2.5 px-3">
                      <select
                        name={`status-${prop.refCode}`}
                        value={prop.statusLabel ?? 'Verified Listing'}
                        onChange={(e) =>
                          handleInlineStatusChange(prop.id, e.target.value)
                        }
                        aria-label={`Availability status for ${prop.refCode}`}
                        className="h-7 px-2 text-[11px] bg-white border border-[#E4E2DD] rounded"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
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
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
};
