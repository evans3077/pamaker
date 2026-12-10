import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Check,
  CheckCircle2,
  Loader2,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { buildPublicPageUrl } from '../config/siteConfig';
import { AGENCY_PROFILE } from '../data/agencyContent';
import { CurrencyCode, DeskControlConfig, Property } from '../types/property';
import {
  buildBatchShortlistWhatsAppUrl,
  formatPropertyPrice,
  formatSpecSummary,
} from '../utils/propertySearch';
import {
  dispatchLeadSubmission,
  generateInquiryRef,
  validateCallbackForm,
  ValidationFieldKey,
} from '../utils/validation';
import { useModalAccessibility } from '../utils/useModalAccessibility';
import { OptimizedImage } from './OptimizedImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ShortlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  properties: Property[];
  currency: CurrencyCode;
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onSelectProperty: (property: Property) => void;
  onSubmitRequest?: (payload: Record<string, unknown>) => Promise<void>;
  desks?: DeskControlConfig;
}

export const ShortlistDrawer: React.FC<ShortlistDrawerProps> = ({
  isOpen,
  onClose,
  properties,
  currency,
  onRemove,
  onClearAll,
  onSubmitRequest,
  desks,
}) => {
  const [copiedShare, setCopiedShare] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [showGroupTourForm, setShowGroupTourForm] = useState(false);
  const [tourName, setTourName] = useState('');
  const [tourPhone, setTourPhone] = useState('');
  const [tourError, setTourError] = useState<string | null>(null);
  const [tourErrorField, setTourErrorField] =
    useState<ValidationFieldKey | null>(null);
  const [tourSubmitFailed, setTourSubmitFailed] = useState(false);
  const [isTourSubmitting, setIsTourSubmitting] = useState(false);
  const [tourRef, setTourRef] = useState<string | null>(null);
  const [confirmedTourPhone, setConfirmedTourPhone] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);
  const errorId = 'shortlist-group-tour-error';

  useModalAccessibility({
    isOpen,
    onClose,
    containerRef: panelRef,
  });

  useEffect(() => {
    if (!isOpen) {
      setCopiedShare(false);
      setConfirmClear(false);
      setShowGroupTourForm(false);
      setTourError(null);
      setTourErrorField(null);
      setTourSubmitFailed(false);
      setIsTourSubmitting(false);
      setTourRef(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const batchWhatsappUrl = buildBatchShortlistWhatsAppUrl(
    properties,
    currency,
    desks?.localWhatsapp ?? AGENCY_PROFILE.localWhatsapp,
    desks?.siteOrigin
  );

  const handleCopyShareUrl = () => {
    const ids = properties.map((p) => p.id).join(',');
    const shareUrl = buildPublicPageUrl('/', `saved=${ids}`, desks?.siteOrigin);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Property Shortlist"
    >
      <div className="fixed inset-0 bg-black/45" onClick={onClose} />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col focus:outline-none"
      >
        <div className="px-5 py-4 border-b border-[#E4E2DD] flex items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#141517]">
              Saved Shortlist
            </h2>
            <p className="text-xs text-[#54575F] tabular-nums">
              {properties.length}{' '}
              {properties.length === 1 ? 'property' : 'properties'} saved
            </p>
          </div>
          <div className="flex items-center gap-2">
            {properties.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="text-xs font-medium text-[#54575F] hover:text-red-700 px-2 py-1 rounded"
              >
                Clear All
              </button>
            )}
            {properties.length > 0 && confirmClear && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="text-xs font-semibold text-white bg-red-700 hover:bg-red-800 px-2 py-1 rounded"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-xs text-[#54575F] hover:text-[#141517] px-1.5 py-1"
                >
                  Cancel
                </button>
              </div>
            )}
            <button
              type="button"
              aria-label="Close shortlist drawer"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:p-1.5 inline-flex items-center justify-center text-[#54575F] hover:text-[#141517] rounded-md"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {properties.length > 0 && (
            <p className="text-xs text-[#54575F] bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg px-3 py-2">
              Compare specs side by side, share this curated link with partners,
              or book a combined single-day tour across these properties — zero
              viewing fees.
            </p>
          )}
          {properties.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <p className="text-sm text-[#54575F]">
                Tap the heart icon on any listing to save properties here for
                comparison or group viewings.
              </p>
              <p className="text-xs text-[#6E727B]">
                Saves stay stored in this browser.
              </p>
            </div>
          ) : (
            properties.map((p) => {
              const specs = formatSpecSummary(p).slice(0, 3);
              return (
                <div
                  key={p.id}
                  className="flex gap-3 p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                >
                  <OptimizedImage
                    src={p.imageUrl}
                    sizes="80px"
                    alt={p.title}
                    width={160}
                    height={128}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-20 h-16 object-cover rounded shrink-0 bg-[#F2F0EB]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-mono text-[#54575F]">
                      {p.refCode} · {p.locationNode}
                    </p>
                    <Link
                      to={`/property/${p.slug}`}
                      onClick={onClose}
                      className="text-left text-xs font-semibold text-[#141517] hover:text-[#1B5E3A] line-clamp-1 block"
                    >
                      {p.title}
                    </Link>
                    <p className="text-xs font-bold text-[#1B5E3A] tabular-nums mt-0.5">
                      {formatPropertyPrice(p, currency)}
                    </p>
                    {specs.length > 0 && (
                      <p className="text-[11px] text-[#54575F] truncate mt-0.5 tabular-nums">
                        {specs.join(' · ')}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${p.title} from shortlist`}
                    onClick={() => onRemove(p.id)}
                    className="text-[#54575F] hover:text-red-700 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:p-1 inline-flex items-center justify-center self-start"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {properties.length > 0 && (
          <div className="p-5 border-t border-[#E4E2DD] bg-[#FAF9F6] space-y-2.5">
            {tourRef ? (
              <div className="p-3.5 bg-white border border-[#E4E2DD] rounded-lg text-xs space-y-1.5">
                <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#1B5E3A]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Group Tour Ref: {tourRef}</span>
                </div>
                <p className="text-[#141517] font-semibold">
                  Combined Shortlist Itinerary Logged ({properties.length} properties)
                </p>
                <p className="text-[#54575F]">
                  We’ll reply on WhatsApp within 15 minutes (typically within 14
                  minutes during business hours, EAT) on {confirmedTourPhone} to
                  sequence all viewings cleanly.
                </p>
              </div>
            ) : showGroupTourForm ? (
              <form
                method="post"
                noValidate
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (isTourSubmitting) return;
                  const validation = validateCallbackForm({
                    name: tourName,
                    phone: tourPhone,
                  });
                  if (!validation.valid) {
                    setTourError(
                      validation.error ?? 'Please enter your name and valid phone.'
                    );
                    setTourErrorField(validation.field ?? null);
                    return;
                  }
                  setTourError(null);
                  setTourErrorField(null);
                  setTourSubmitFailed(false);
                  setIsTourSubmitting(true);
                  const normalized = validation.normalizedPhone ?? tourPhone.trim();
                  try {
                    await dispatchLeadSubmission(
                      {
                        type: 'shortlist_group_tour',
                        name: tourName.trim(),
                        phone: normalized,
                        propertyIds: properties.map((p) => p.refCode),
                      },
                      onSubmitRequest
                    );
                    setConfirmedTourPhone(normalized);
                    setTourRef(generateInquiryRef('GRP'));
                  } catch {
                    setTourSubmitFailed(true);
                  } finally {
                    setIsTourSubmitting(false);
                  }
                }}
                className="p-3 bg-white border border-[#E4E2DD] rounded-lg space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#141517]">
                    Book Combined Viewing Tour ({properties.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowGroupTourForm(false);
                      setTourError(null);
                    }}
                    className="text-[11px] text-[#54575F] hover:text-[#141517]"
                  >
                    Cancel
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label
                      htmlFor="shortlist-tour-name"
                      className="block text-[11px] font-medium text-[#43464D] mb-0.5"
                    >
                      Your Name <span className="text-[#B91C1C]" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="shortlist-tour-name"
                      name="fullName"
                      type="text"
                      required
                      maxLength={100}
                      autoComplete="name"
                      value={tourName}
                      aria-invalid={Boolean(tourError && tourErrorField === 'name')}
                      aria-describedby={
                        tourError && tourErrorField === 'name' ? errorId : undefined
                      }
                      onChange={(e) => setTourName(e.target.value)}
                      placeholder="e.g. Grace Mwangi"
                      className="w-full min-h-[44px] px-2.5 py-1.5 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-md"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="shortlist-tour-phone"
                      className="block text-[11px] font-medium text-[#43464D] mb-0.5"
                    >
                      Phone / WhatsApp <span className="text-[#B91C1C]" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="shortlist-tour-phone"
                      name="phone"
                      type="tel"
                      required
                      maxLength={24}
                      autoComplete="tel"
                      value={tourPhone}
                      aria-invalid={Boolean(tourError && tourErrorField === 'phone')}
                      aria-describedby={
                        tourError && tourErrorField === 'phone' ? errorId : undefined
                      }
                      onChange={(e) => setTourPhone(e.target.value)}
                      placeholder="+254 712 942 742"
                      className="w-full min-h-[44px] px-2.5 py-1.5 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-md"
                    />
                  </div>
                </div>
                {tourError && (
                  <p id={errorId} role="alert" className="text-[11px] text-red-700 font-medium">
                    {tourError}
                  </p>
                )}
                {tourSubmitFailed && (
                  <div
                    role="alert"
                    className="p-2.5 rounded-md bg-[#FDF8EC] border border-[#C89B3C]/60 text-[11px] space-y-1.5"
                  >
                    <p className="font-semibold text-[#141517]">
                      Unable to submit right now — send your shortlist via WhatsApp below:
                    </p>
                    <a
                      href={batchWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 px-2.5 font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>Send Pre-Filled Tour via WhatsApp</span>
                    </a>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={isTourSubmitting}
                  aria-busy={isTourSubmitting}
                  className="w-full min-h-[44px] py-2 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-[#141517] hover:bg-[#1B5E3A] disabled:opacity-65 disabled:cursor-not-allowed rounded-lg transition-colors"
                >
                  {isTourSubmitting && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  )}
                  <span>
                    {isTourSubmitting ? 'Logging Itinerary...' : 'Confirm Combined Viewing Request'}
                  </span>
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowGroupTourForm(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 text-xs font-semibold text-white bg-[#141517] hover:bg-[#1B5E3A] rounded-lg transition-colors"
              >
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Book Combined Viewing Tour</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 text-xs font-semibold text-[#141517] bg-white border border-[#E4E2DD] hover:bg-[#F2F0EB] rounded-lg transition-colors"
            >
              {copiedShare ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#1B5E3A]" aria-hidden="true" />
                  <span>Shortlist Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Shareable Shortlist Link</span>
                </>
              )}
            </button>

            <a
              href={batchWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
              <span>Send Shortlist via WhatsApp</span>
            </a>
            <p className="text-[11px] text-center text-[#54575F]">
              Saved locally in this browser. Share the link above to view on another device.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
