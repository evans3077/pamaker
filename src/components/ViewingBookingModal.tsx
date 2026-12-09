import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  LockOpen,
  MapPin,
  Navigation,
  Video,
  X,
} from 'lucide-react';
import { AGENCY_PROFILE } from '../data/agencyContent';
import { CurrencyCode, DeskControlConfig, Property } from '../types/property';
import {
  buildBookingWhatsAppUrl,
  buildGoogleMapsDirectionsUrl,
  buildViewingCalendarUrl,
  isTitleEligibleListing,
} from '../utils/propertySearch';
import {
  dispatchLeadSubmission,
  generateInquiryRef,
  getTodayIsoDate,
  validateViewingBookingForm,
  ValidationFieldKey,
} from '../utils/validation';
import { useModalAccessibility } from '../utils/useModalAccessibility';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ViewingBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: Property | null;
  currency: CurrencyCode;
  onSubmitRequest?: (payload: Record<string, unknown>) => Promise<void>;
  desks?: DeskControlConfig;
}

export const ViewingBookingModal: React.FC<ViewingBookingModalProps> = ({
  isOpen,
  onClose,
  property,
  currency,
  onSubmitRequest,
  desks,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [tourMode, setTourMode] = useState<'in_person' | 'live_video'>(
    'in_person'
  );
  const [preferredDate, setPreferredDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<ValidationFieldKey | null>(null);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [confirmedPhone, setConfirmedPhone] = useState<string>('');
  const panelRef = useRef<HTMLDivElement>(null);
  const errorId = 'booking-form-error';

  const minDate = getTodayIsoDate();

  useModalAccessibility({
    isOpen,
    onClose: () => {
      setSubmittedRef(null);
      setIsSubmitting(false);
      setSubmitFailed(false);
      setError(null);
      setErrorField(null);
      onClose();
    },
    containerRef: panelRef,
  });

  useEffect(() => {
    if (!isOpen) {
      setError(null);
      setErrorField(null);
      setSubmitFailed(false);
      setIsSubmitting(false);
      setSubmittedRef(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const validation = validateViewingBookingForm({
      fullName,
      phone,
      email,
      preferredDate,
      todayIso: minDate,
    });
    if (!validation.valid) {
      setError(validation.error ?? 'Please check your viewing request details.');
      setErrorField(validation.field ?? null);
      return;
    }
    setError(null);
    setErrorField(null);
    setSubmitFailed(false);
    setIsSubmitting(true);
    const normalized = validation.normalizedPhone ?? phone.trim();
    try {
      await dispatchLeadSubmission(
        {
          type: 'viewing_booking',
          fullName: fullName.trim(),
          phone: normalized,
          email: email.trim(),
          preferredDate,
          tourMode,
          propertyRef: property?.refCode ?? null,
        },
        onSubmitRequest
      );
      setConfirmedPhone(normalized);
      setSubmittedRef(generateInquiryRef('VW'));
    } catch {
      setSubmitFailed(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setSubmittedRef(null);
    setSubmitFailed(false);
    setError(null);
    setErrorField(null);
    onClose();
  };

  const deskWhatsapp = desks?.localWhatsapp ?? AGENCY_PROFILE.localWhatsapp;
  const whatsappBookingHref = submittedRef
    ? buildBookingWhatsAppUrl({
        property,
        currency,
        deskWhatsapp,
        bookingRef: submittedRef,
        fullName: fullName.trim(),
        preferredDate,
        tourMode,
        siteOrigin: desks?.siteOrigin,
      })
    : '#';

  const fallbackWhatsappHref = buildBookingWhatsAppUrl({
    property,
    currency,
    deskWhatsapp,
    bookingRef: 'DIRECT-WA',
    fullName: `${fullName.trim() || 'Client'} (${phone.trim() || 'Phone'})`,
    preferredDate: preferredDate || minDate,
    tourMode,
    siteOrigin: desks?.siteOrigin,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Schedule a Property Viewing"
    >
      <div className="fixed inset-0 bg-black/50" onClick={resetAndClose} />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative z-10 w-full max-w-md bg-white rounded-xl border border-[#E4E2DD] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col focus:outline-none"
      >
        <div className="px-5 py-4 border-b border-[#E4E2DD] flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#141517]">
              Schedule a Viewing
            </h2>
            <p className="text-xs text-[#54575F]">
              {property
                ? `${property.refCode} · ${property.locationNode}`
                : 'Pamaker Homes Advisory · Zero Viewing Fees'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close viewing booking modal"
            onClick={resetAndClose}
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center text-[#54575F] hover:text-[#141517] rounded-lg"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {submittedRef ? (
          <div className="p-6 text-center space-y-4 overflow-y-auto">
            <CheckCircle2
              className="w-10 h-10 text-[#1B5E3A] mx-auto"
              aria-hidden="true"
            />
            <div className="space-y-1.5">
              <p className="text-xs font-mono uppercase tracking-wider text-[#1B5E3A]">
                Booking Ref: {submittedRef}
              </p>
              <h3 className="text-base font-semibold text-[#141517]">
                Viewing Request Confirmed
              </h3>
              <p className="text-sm text-[#54575F]">
                {tourMode === 'in_person'
                  ? `Confirmed for ${preferredDate}. We’ll reply on WhatsApp within 15 minutes (typically within 14 minutes during business hours, Mon–Sat 8am–6pm EAT) on ${confirmedPhone}.`
                  : `Live WhatsApp/Zoom walkthrough logged for ${preferredDate} on ${confirmedPhone}. We’ll reply on WhatsApp within 15 minutes (typically within 14 minutes during business hours, EAT).`}
              </p>
              <ol className="text-xs text-[#54575F] bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg p-3 text-left space-y-1">
                <li>
                  <strong className="text-[#141517]">1. Availability &amp; Docket:</strong>{' '}
                  {property && !isTitleEligibleListing(property)
                    ? 'Advisor confirms caretaker slot and shares verified tenancy terms.'
                    : 'Advisor confirms caretaker slot and brings the Ardhisasa summary.'}
                </li>
                <li>
                  <strong className="text-[#141517]">2. Pin &amp; Entry Code:</strong>{' '}
                  Exact WhatsApp drop pin sent ahead of your viewing — zero viewing fees.
                </li>
              </ol>
            </div>

            {property?.locationPrecision === 'approximate_radius' && (
              <div className="p-3.5 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg text-left space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1B5E3A]">
                  <LockOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Privacy Zone Unlocked — Gate Pin &amp; Directions</span>
                </div>
                <p className="text-xs text-[#54575F] leading-relaxed">
                  {property.lastMileDirections}
                </p>
                <a
                  href={buildGoogleMapsDirectionsUrl(property)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141517] hover:text-[#1B5E3A]"
                >
                  <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open Meeting Point Directions</span>
                </a>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <a
                href={whatsappBookingHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                <span>Continue on WhatsApp</span>
              </a>
              <a
                href={buildViewingCalendarUrl({
                  property,
                  preferredDate,
                  tourMode,
                  bookingRef: submittedRef,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#141517] bg-white border border-[#E4E2DD] hover:bg-[#F2F0EB] rounded-lg transition-colors"
              >
                <span>Add to Calendar</span>
              </a>
              <button
                type="button"
                onClick={resetAndClose}
                className="px-4 py-2.5 text-xs font-semibold text-[#141517] bg-[#F2F0EB] hover:bg-[#E4E2DD] rounded-lg transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form
            method="post"
            noValidate
            onSubmit={handleSubmit}
            className="p-5 space-y-4 overflow-y-auto"
          >
            <input type="hidden" name="tourMode" value={tourMode} />
            {property && (
              <input type="hidden" name="propertyRef" value={property.refCode} />
            )}
            {/* Tour Mode Selector */}
            <div>
              <span className="block text-xs font-semibold text-[#141517] mb-1.5">
                Viewing Format
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={tourMode === 'in_person'}
                  onClick={() => setTourMode('in_person')}
                  className={`min-h-[44px] flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-lg border ${
                    tourMode === 'in_person'
                      ? 'bg-[#1B5E3A] text-white border-[#1B5E3A]'
                      : 'bg-[#FAF9F6] text-[#141517] border-[#E4E2DD]'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>In-Person Visit</span>
                </button>
                <button
                  type="button"
                  aria-pressed={tourMode === 'live_video'}
                  onClick={() => setTourMode('live_video')}
                  className={`min-h-[44px] flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-lg border ${
                    tourMode === 'live_video'
                      ? 'bg-[#1B5E3A] text-white border-[#1B5E3A]'
                      : 'bg-[#FAF9F6] text-[#141517] border-[#E4E2DD]'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Live Video (Diaspora)</span>
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-name"
                className="block text-xs font-medium text-[#141517] mb-1"
              >
                Full Name <span className="text-[#B91C1C]" aria-hidden="true">*</span>
              </label>
              <input
                id="booking-name"
                name="fullName"
                type="text"
                required
                maxLength={100}
                autoComplete="name"
                value={fullName}
                aria-invalid={Boolean(error && errorField === 'fullName')}
                aria-describedby={error && errorField === 'fullName' ? errorId : undefined}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Grace Mwangi"
                className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="booking-phone"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Phone / WhatsApp <span className="text-[#B91C1C]" aria-hidden="true">*</span>
                </label>
                <input
                  id="booking-phone"
                  name="phone"
                  type="tel"
                  required
                  maxLength={24}
                  autoComplete="tel"
                  value={phone}
                  aria-invalid={Boolean(error && errorField === 'phone')}
                  aria-describedby={error && errorField === 'phone' ? errorId : undefined}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+254 712 942 742"
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                />
              </div>
              <div>
                <label
                  htmlFor="booking-date"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Preferred Date <span className="text-[#B91C1C]" aria-hidden="true">*</span>
                </label>
                <input
                  id="booking-date"
                  name="preferredDate"
                  type="date"
                  required
                  min={minDate}
                  value={preferredDate}
                  aria-invalid={Boolean(error && errorField === 'preferredDate')}
                  aria-describedby={error && errorField === 'preferredDate' ? errorId : undefined}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-email"
                className="block text-xs font-medium text-[#141517] mb-1"
              >
                Email Address <span className="text-[#B91C1C]" aria-hidden="true">*</span>
              </label>
              <input
                id="booking-email"
                name="email"
                type="email"
                required
                maxLength={160}
                autoComplete="email"
                value={email}
                aria-invalid={Boolean(error && errorField === 'email')}
                aria-describedby={error && errorField === 'email' ? errorId : undefined}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.co.ke"
                className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
              />
            </div>

            {error && (
              <p id={errorId} role="alert" className="text-xs text-red-700 font-medium">
                {error}
              </p>
            )}

            {submitFailed && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-[#FDF8EC] border border-[#C89B3C]/60 text-xs space-y-2"
              >
                <p className="font-semibold text-[#141517]">
                  Could not reach the booking server right now.
                </p>
                <p className="text-[#54575F]">
                  Continue directly on WhatsApp with your viewing details pre-filled:
                </p>
                <a
                  href={fallbackWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 w-full min-h-[40px] px-3 py-2 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                  <span>Send Pre-Filled Request via WhatsApp</span>
                </a>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="w-full min-h-[44px] py-2.5 px-4 inline-flex items-center justify-center gap-2 text-sm font-medium text-white bg-[#1B5E3A] hover:bg-[#14452B] disabled:opacity-65 disabled:cursor-not-allowed rounded-lg transition-colors"
            >
              {isSubmitting && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              <span>
                {isSubmitting ? 'Submitting Viewing Request...' : 'Confirm Viewing Request'}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
