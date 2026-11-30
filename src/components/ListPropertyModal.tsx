import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, MessageCircle, X } from 'lucide-react';
import { AGENCY_PROFILE } from '../data/agencyContent';
import { KENYAN_NODES } from '../data/properties';
import { sanitizeWhatsappNumber } from '../utils/propertySearch';
import {
  generateInquiryRef,
  validateListPropertyForm,
  ValidationFieldKey,
} from '../utils/validation';
import { useModalAccessibility } from '../utils/useModalAccessibility';

interface ListPropertyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ListPropertyModal: React.FC<ListPropertyModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('House / Villa');
  const [locationNode, setLocationNode] = useState<string>(KENYAN_NODES[0]);
  const [purpose, setPurpose] = useState('For Sale');
  const [askingPrice, setAskingPrice] = useState('');
  const [titleStatus, setTitleStatus] = useState('Ready Freehold / Leasehold Title');
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<ValidationFieldKey | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [confirmedPhone, setConfirmedPhone] = useState<string>('');
  const panelRef = useRef<HTMLDivElement>(null);
  const errorId = 'list-property-form-error';

  useModalAccessibility({
    isOpen,
    onClose: () => {
      setSubmittedRef(null);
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
      setSubmittedRef(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
    setConfirmedPhone(validation.normalizedPhone ?? phone.trim());
    setSubmittedRef(generateInquiryRef('LST'));
  };

  const resetAndClose = () => {
    setSubmittedRef(null);
    setError(null);
    setErrorField(null);
    onClose();
  };

  const mandateWhatsappHref = submittedRef
    ? `https://wa.me/${sanitizeWhatsappNumber(
        AGENCY_PROFILE.localWhatsapp
      )}?text=${encodeURIComponent(
        `Hello Savanna Estates, I logged listing mandate ${submittedRef} for a ${category} (${purpose}) in ${locationNode}. Target: ${askingPrice}. Title status: ${titleStatus}. Owner: ${ownerName.trim()} (${confirmedPhone}).`
      )}`
    : '#';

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
              EARB Cap 533 Mandate · Ardhisasa Screening &amp; Pro Photography
            </p>
          </div>
          <button
            type="button"
            aria-label="Close list property modal"
            onClick={resetAndClose}
            className="p-1 text-[#54575F] hover:text-[#141517]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {submittedRef ? (
          <div className="p-6 text-center space-y-4 overflow-y-auto">
            <CheckCircle2
              className="w-10 h-10 text-[#0F4C3A] mx-auto"
              aria-hidden="true"
            />
            <div className="space-y-1.5">
              <p className="text-xs font-mono uppercase tracking-wider text-[#0F4C3A]">
                Mandate Ref: {submittedRef}
              </p>
              <h3 className="text-base font-semibold text-[#141517]">
                Listing Mandate Logged
              </h3>
              <p className="text-sm text-[#54575F]">
                Thank you, {ownerName}. Our {locationNode} valuation advisor will
                contact {confirmedPhone} within 14 minutes during business hours (EAT).
              </p>
              <ol className="text-xs text-[#54575F] bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg p-3 text-left space-y-1">
                <li>
                  <strong className="text-[#141517]">1. Pre-Screening:</strong>{' '}
                  Ardhisasa title check &amp; {locationNode} comparable rate review.
                </li>
                <li>
                  <strong className="text-[#141517]">2. Site Visit &amp; Media:</strong>{' '}
                  Photography, laser measurements &amp; Cap 533 mandate sign-off.
                </li>
              </ol>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <a
                href={mandateWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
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
                  Owner / Developer Name
                </label>
                <input
                  id="list-owner-name"
                  type="text"
                  value={ownerName}
                  aria-invalid={Boolean(error && errorField === 'ownerName')}
                  aria-describedby={error && errorField === 'ownerName' ? errorId : undefined}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Samuel Karanja"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
                />
              </div>
              <div>
                <label
                  htmlFor="list-owner-phone"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Phone / WhatsApp
                </label>
                <input
                  id="list-owner-phone"
                  type="tel"
                  value={phone}
                  aria-invalid={Boolean(error && errorField === 'phone')}
                  aria-describedby={error && errorField === 'phone' ? errorId : undefined}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+254 712 345 678"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="list-purpose"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Mandate Type
                </label>
                <select
                  id="list-purpose"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
                >
                  <option value="For Sale">For Sale</option>
                  <option value="To Rent / Lease">To Rent / Lease</option>
                  <option value="Property Management">Management</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="list-category"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Property Type
                </label>
                <select
                  id="list-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
                >
                  <option value="House / Villa">House / Villa</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Commercial Office">Commercial Office</option>
                  <option value="Warehouse / Godown">Warehouse / Godown</option>
                  <option value="Land / Plot">Land / Plot</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="list-node"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Location Node
                </label>
                <select
                  id="list-node"
                  value={locationNode}
                  onChange={(e) => setLocationNode(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
                >
                  {KENYAN_NODES.map((n) => (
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
                  Target Price / Monthly Rate (KES or USD)
                </label>
                <input
                  id="list-asking-price"
                  type="text"
                  value={askingPrice}
                  aria-invalid={Boolean(error && errorField === 'askingPrice')}
                  aria-describedby={error && errorField === 'askingPrice' ? errorId : undefined}
                  onChange={(e) => setAskingPrice(e.target.value)}
                  placeholder="e.g. KES 65M or KES 45/psf"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
                />
              </div>
              <div>
                <label
                  htmlFor="list-title-status"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Title / Ownership Status
                </label>
                <select
                  id="list-title-status"
                  value={titleStatus}
                  onChange={(e) => setTitleStatus(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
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
            </div>

            {error && (
              <p id={errorId} role="alert" className="text-xs text-red-700 font-medium">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg transition-colors"
            >
              Submit Listing Inquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
