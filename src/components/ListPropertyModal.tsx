import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Loader2, X } from 'lucide-react';
import { AGENCY_PROFILE } from '../data/agencyContent';
import { KENYAN_NODES } from '../data/properties';
import { DeskControlConfig } from '../types/property';
import { sanitizeWhatsappNumber } from '../utils/propertySearch';
import {
  dispatchLeadSubmission,
  generateInquiryRef,
  validateListPropertyForm,
  ValidationFieldKey,
} from '../utils/validation';
import { useModalAccessibility } from '../utils/useModalAccessibility';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ListPropertyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitRequest?: (payload: Record<string, unknown>) => Promise<void>;
  desks?: DeskControlConfig;
  enabledNodes?: string[];
}

export const ListPropertyModal: React.FC<ListPropertyModalProps> = ({
  isOpen,
  onClose,
  onSubmitRequest,
  desks,
  enabledNodes,
}) => {
  const availableNodes =
    enabledNodes && enabledNodes.length > 0 ? enabledNodes : [...KENYAN_NODES];
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('Villa / Townhouse');
  const [locationNode, setLocationNode] = useState<string>(availableNodes[0]);
  const [purpose, setPurpose] = useState('For Sale');
  const [askingPrice, setAskingPrice] = useState('');
  const [titleStatus, setTitleStatus] = useState('Ready Freehold / Leasehold Title');
  const [furnishingStatus, setFurnishingStatus] = useState('Unfurnished');
  const isSaleMandate = purpose === 'For Sale';
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<ValidationFieldKey | null>(null);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [confirmedPhone, setConfirmedPhone] = useState<string>('');
  const panelRef = useRef<HTMLDivElement>(null);
  const errorId = 'list-property-form-error';

  useModalAccessibility({
    isOpen,
    onClose: () => {
      setSubmittedRef(null);
      setSubmitFailed(false);
      setIsSubmitting(false);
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
    const validation = validateListPropertyForm({
      ownerName,
      phone,
      askingPrice,
    });
    if (!validation.valid) {
      setError(validation.error ?? 'Please check your listing mandate details.');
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
          type: 'list_property_mandate',
          ownerName: ownerName.trim(),
          phone: normalized,
          purpose,
          category,
          locationNode,
          askingPrice: askingPrice.trim(),
          statusDetail: isSaleMandate ? titleStatus : furnishingStatus,
        },
        onSubmitRequest
      );
      setConfirmedPhone(normalized);
      setSubmittedRef(generateInquiryRef('LST'));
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

  const buildMandateWhatsappHref = (refLabel: string, phoneDisplay: string) =>
    `https://wa.me/${sanitizeWhatsappNumber(
      desks?.localWhatsapp ?? AGENCY_PROFILE.localWhatsapp
    )}?text=${encodeURIComponent(
      `Hello Pamaker Homes, listing mandate ${refLabel} for a ${category} (${purpose}) in ${locationNode}. Target: ${askingPrice.trim() || 'TBD'}. ${
        isSaleMandate
          ? `Title status: ${titleStatus}`
          : `Readiness: ${furnishingStatus}`
      }. Owner: ${ownerName.trim()} (${phoneDisplay}).`
    )}`;

  const mandateWhatsappHref = submittedRef
    ? buildMandateWhatsappHref(submittedRef, confirmedPhone)
    : '#';

  const fallbackMandateWhatsappHref = buildMandateWhatsappHref(
    'DIRECT-WA',
    phone.trim() || 'Phone'
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="List a Kenyan Property or Request Valuation"
    >
      <div className="fixed inset-0 bg-black/55" onClick={resetAndClose} />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative z-10 w-full max-w-lg bg-white rounded-xl border border-[#E4E2DD] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col focus:outline-none"
      >
        <div className="px-5 py-4 border-b border-[#E4E2DD] flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#141517]">
              List Your Property / Request Valuation
            </h2>
            <p className="text-xs text-[#54575F]">
              Pamaker Homes Advisory · Property Vetting &amp; Pro Photography
            </p>
          </div>
          <button
            type="button"
            aria-label="Close list property modal"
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
                Mandate Ref: {submittedRef}
              </p>
              <h3 className="text-base font-semibold text-[#141517]">
                Listing Mandate Logged
              </h3>
              <p className="text-sm text-[#54575F]">
                Thank you, {ownerName}. We’ll reply on WhatsApp within 15 minutes
                (typically within 14 minutes during business hours, EAT) on{' '}
                {confirmedPhone} for your {locationNode} property.
              </p>
              <ol className="text-xs text-[#54575F] bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg p-3 text-left space-y-1">
                <li>
                  <strong className="text-[#141517]">1. Pre-Screening:</strong>{' '}
                  {isSaleMandate
                    ? `Ardhisasa title check & ${locationNode} comparable rate review.`
                    : `Landlord mandate check & ${locationNode} rental rate review.`}
                </li>
                <li>
                  <strong className="text-[#141517]">2. Site Visit &amp; Media:</strong>{' '}
                  Photography, laser measurements &amp; formal mandate sign-off.
                </li>
              </ol>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <a
                href={mandateWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                <span>Share Mandate via WhatsApp</span>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="list-owner-name"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Owner / Developer Name <span className="text-[#B91C1C]" aria-hidden="true">*</span>
                </label>
                <input
                  id="list-owner-name"
                  name="ownerName"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="name"
                  value={ownerName}
                  aria-invalid={Boolean(error && errorField === 'ownerName')}
                  aria-describedby={error && errorField === 'ownerName' ? errorId : undefined}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Samuel Karanja"
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                />
              </div>
              <div>
                <label
                  htmlFor="list-owner-phone"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Phone / WhatsApp <span className="text-[#B91C1C]" aria-hidden="true">*</span>
                </label>
                <input
                  id="list-owner-phone"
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="list-purpose"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Mandate Type <span className="text-[#B91C1C]" aria-hidden="true">*</span>
                </label>
                <select
                  id="list-purpose"
                  name="purpose"
                  required
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full min-h-[44px] px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                >
                  <option value="For Sale">For Sale</option>
                  <option value="To Rent">To Rent</option>
                  <option value="Short-Stay / Airbnb">Short-Stay / Airbnb</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="list-category"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Property Type <span className="text-[#B91C1C]" aria-hidden="true">*</span>
                </label>
                <select
                  id="list-category"
                  name="category"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full min-h-[44px] px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                >
                  <option value="Villa / Townhouse">Villa / Townhouse</option>
                  <option value="Apartment / Suite">Apartment / Suite</option>
                  <option value="Penthouse">Penthouse</option>
                  <option value="Airbnb / Short-Stay">Airbnb / Short-Stay</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="list-node"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Location Node <span className="text-[#B91C1C]" aria-hidden="true">*</span>
                </label>
                <select
                  id="list-node"
                  name="locationNode"
                  required
                  value={locationNode}
                  onChange={(e) => setLocationNode(e.target.value)}
                  className="w-full min-h-[44px] px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                >
                  {availableNodes.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="list-asking-price"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Target Price / Monthly Rate (KES or USD) <span className="text-[#B91C1C]" aria-hidden="true">*</span>
                </label>
                <input
                  id="list-asking-price"
                  name="askingPrice"
                  type="text"
                  required
                  maxLength={60}
                  value={askingPrice}
                  aria-invalid={Boolean(error && errorField === 'askingPrice')}
                  aria-describedby={error && errorField === 'askingPrice' ? errorId : undefined}
                  onChange={(e) => setAskingPrice(e.target.value)}
                  placeholder="e.g. KES 45M or KES 180K/mo"
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                />
              </div>
              {isSaleMandate ? (
                <div>
                  <label
                    htmlFor="list-title-status"
                    className="block text-xs font-medium text-[#141517] mb-1"
                  >
                    Title / Ownership Status <span className="text-[#B91C1C]" aria-hidden="true">*</span>
                  </label>
                  <select
                    id="list-title-status"
                    name="titleStatus"
                    required
                    value={titleStatus}
                    onChange={(e) => setTitleStatus(e.target.value)}
                    className="w-full min-h-[44px] px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                  >
                    <option value="Ready Freehold / Leasehold Title">
                      Ready Individual Title
                    </option>
                    <option value="Sectional Title">Sectional Title</option>
                    <option value="Off-Plan / Allotment">
                      Off-Plan / Allotment
                    </option>
                  </select>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="list-furnishing-status"
                    className="block text-xs font-medium text-[#141517] mb-1"
                  >
                    Furnishing &amp; Readiness <span className="text-[#B91C1C]" aria-hidden="true">*</span>
                  </label>
                  <select
                    id="list-furnishing-status"
                    name="furnishingStatus"
                    required
                    value={furnishingStatus}
                    onChange={(e) => setFurnishingStatus(e.target.value)}
                    className="w-full min-h-[44px] px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#1B5E3A]"
                  >
                    <option value="Unfurnished">Unfurnished</option>
                    <option value="Furnished">Furnished</option>
                    <option value="Serviced & Ready to Occupy">
                      Serviced &amp; Ready to Occupy
                    </option>
                  </select>
                </div>
              )}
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
                  Could not log mandate automatically right now.
                </p>
                <p className="text-[#54575F]">
                  Continue directly on WhatsApp with your property details pre-filled:
                </p>
                <a
                  href={fallbackMandateWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 w-full min-h-[40px] px-3 py-2 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                  <span>Send Pre-Filled Listing via WhatsApp</span>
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
                {isSubmitting ? 'Submitting Mandate...' : 'Submit Listing Inquiry'}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
