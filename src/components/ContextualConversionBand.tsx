import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react';
import { getCanonicalCurrentUrl } from '../config/siteConfig';
import { AGENCY_PROFILE } from '../data/agencyContent';
import {
  AppPage,
  DeskControlConfig,
  Property,
  PropertyCategory,
  SearchFilters,
} from '../types/property';
import {
  buildPropertyCanonicalUrl,
  isTitleEligibleListing,
  sanitizeWhatsappNumber,
} from '../utils/propertySearch';
import {
  dispatchLeadSubmission,
  generateInquiryRef,
  validateCallbackForm,
  ValidationFieldKey,
} from '../utils/validation';
import { WhatsAppIcon } from './WhatsAppIcon';

export type ConversionPageContext = AppPage | 'property_detail';

interface ContextualConversionBandProps {
  pageContext: ConversionPageContext;
  activeProperty?: Property | null;
  filters?: SearchFilters;
  currentPageUrl?: string;
  onSubmitRequest?: (payload: Record<string, unknown>) => Promise<void>;
  desks?: DeskControlConfig;
}

interface ContextPreset {
  eyebrow: string;
  heading: string;
  description: string;
  ctaLabel: string;
  messagePlaceholder: string;
  trustPoints: string[];
  options: string[];
  defaultOption: string;
}

function getCategoryDefaultOption(category?: PropertyCategory): string {
  switch (category) {
    case 'apartments':
    case 'penthouses':
      return 'Buy an Apartment / Penthouse';
    case 'short-stay':
      return 'Furnished / Airbnb Short-Stay';
    case 'land':
    case 'offices':
    case 'warehouses':
      return 'Diaspora Property Investment';
    case 'villas':
    default:
      return 'Buy a Villa / Townhouse';
  }
}

function getContextPreset(
  pageContext: ConversionPageContext,
  activeProperty?: Property | null,
  filters?: SearchFilters
): ContextPreset {
  if (pageContext === 'property_detail' && activeProperty) {
    const titleEligible = isTitleEligibleListing(activeProperty);
    return {
      eyebrow: `Direct Listing Desk · ${activeProperty.refCode}`,
      heading: titleEligible
        ? `Request Title Verification or Callback for ${activeProperty.locationNode}`
        : `Request Viewing or Tenancy Terms for ${activeProperty.locationNode}`,
      description: titleEligible
        ? `Connect directly with ${activeProperty.agentName} (${activeProperty.agentCredential}) regarding "${activeProperty.title}". Receive the Ardhisasa summary, floorplan notes, or schedule an accompanied tour.`
        : `Connect directly with ${activeProperty.agentName} (${activeProperty.agentCredential}) regarding "${activeProperty.title}". Receive verified tenancy terms, utility breakdowns, or schedule an accompanied tour.`,
      ctaLabel: 'Request Property Callback',
      messagePlaceholder: `Preferred viewing time or questions for ${activeProperty.refCode}...`,
      trustPoints: [
        `${activeProperty.agentName} · ${activeProperty.agentCredential}`,
        activeProperty.locationPrecision === 'approximate_radius'
          ? 'Gate pin unlocked on confirmation'
          : 'Exact Google Maps coordinates ready',
        'Zero viewing or inspection fees',
      ],
      options: [
        `Schedule Inspection (${activeProperty.refCode})`,
        titleEligible
          ? `Request Ardhisasa Title Search (${activeProperty.refCode})`
          : `Request Tenancy Terms & Deposit Breakdown (${activeProperty.refCode})`,
        titleEligible
          ? `Negotiate Sale / Lease Terms (${activeProperty.refCode})`
          : `Negotiate Rental Terms (${activeProperty.refCode})`,
        `Live Video Walkthrough (${activeProperty.refCode})`,
      ],
      defaultOption: `Schedule Inspection (${activeProperty.refCode})`,
    };
  }

  switch (pageContext) {
    case 'locations':
      return {
        eyebrow: 'Nairobi Neighborhood & Investment Advisory',
        heading: 'Compare Kilimani, Westlands, Runda or Karen Benchmarks',
        description:
          'Tell us your preferred neighborhood, school run radius, or rental yield goal. We compile a verified residential shortlist with exact commute and utility benchmarks.',
        ctaLabel: 'Request Neighborhood Shortlist',
        messagePlaceholder:
          'Target neighborhoods (e.g. Runda vs. Karen, or Kilimani vs. Kileleshwa)...',
        trustPoints: [
          '12 vetted Nairobi & satellite hubs',
          'Borehole & backup power screened',
          '15-min EAT advisor response',
        ],
        options: [
          'Urban Apartments & Penthouses (Kilimani / Westlands)',
          'Family Villas & Townhouses (Karen / Runda / Ridgeways)',
          'Furnished & Airbnb Investment Units',
          'Kiambu Road & Kitengela Growth Estates',
        ],
        defaultOption: 'Urban Apartments & Penthouses (Kilimani / Westlands)',
      };

    case 'services':
      return {
        eyebrow: 'Pamaker Homes Mandate & Advisory Desk',
        heading: 'Instruct an Advisor or Request a Sale / Letting Proposal',
        description:
          'Whether selling a villa, letting a portfolio of apartments, or appointing diaspora property advisory, receive a clear written mandate plan.',
        ctaLabel: 'Request Advisory Proposal',
        messagePlaceholder:
          'Property location, bedroom count, title status, or diaspora investment goal...',
        trustPoints: [
          '19.5K+ Community · 18,700+ Properties Marketed',
          'Ardhisasa pre-listing screening',
          'Dedicated diaspora investment desk',
        ],
        options: [
          'List Residential Property for Sale or Rent',
          'Diaspora Property Investment Advisory',
          'Executive Rental & Short-Stay Placement',
          'Ardhisasa Title & Valuation Due Diligence',
        ],
        defaultOption: 'List Residential Property for Sale or Rent',
      };

    case 'reviews':
      return {
        eyebrow: '4.9★ Verified Client Advisory',
        heading: 'Work With Pamaker Homes Recommended by Nairobi Homeowners & Investors',
        description:
          'Experience transparent KES/USD pricing, vetted Ardhisasa titles, and zero upfront viewing fees across sales, rentals, short-stays, and diaspora deals.',
        ctaLabel: 'Connect with an Advisor',
        messagePlaceholder:
          'How can our residential sales, rentals, or diaspora team help you?',
        trustPoints: [
          '4.9 / 5.0 verified client rating',
          'Zero viewing or facilitation fees',
          'Physical & live-video viewings',
        ],
        options: [
          'Book a Zero-Fee Viewing',
          'Speak with Diaspora Investment Desk',
          'Executive Apartment / Penthouse Tour',
          'Owner Listing Consultation',
        ],
        defaultOption: 'Book a Zero-Fee Viewing',
      };

    case 'guides':
      return {
        eyebrow: '2026 Nairobi Yield & Closing Cost Desk',
        heading: 'Request a Custom Stamp Duty, Mortgage or Rental Yield Sheet',
        description:
          'Turn our 2026 market tables into a tailored acquisition or rental budget—including urban/rural stamp duty, Airbnb net yields, and Ardhisasa closing timelines.',
        ctaLabel: 'Request Custom Yield Sheet',
        messagePlaceholder:
          'Target neighborhood, bedroom count, off-plan deposit, or financing question...',
        trustPoints: [
          '4% urban vs 2% rural stamp duty',
          'Airbnb & long-term yield models',
          'Ardhisasa completion checklist',
        ],
        options: [
          'Residential Mortgage & Stamp Duty Model',
          'Kilimani & Westlands Airbnb Yield Sheet',
          'Ardhisasa Title & Sectional Verification',
          'Diaspora Power-of-Attorney Closing',
        ],
        defaultOption: 'Residential Mortgage & Stamp Duty Model',
      };

    case 'properties':
    default: {
      const nodeContext =
        filters?.locationNodes && filters.locationNodes.length > 0
          ? ` in ${filters.locationNodes.join(', ')}`
          : '';
      return {
        eyebrow: 'Bespoke Nairobi Property Match',
        heading: `Need Curated Options${nodeContext || ' Beyond the Live Grid'}?`,
        description:
          'Share your target neighborhood, bedroom count, and KES/USD budget. A Pamaker Homes advisor sends vetted homes, penthouses, and villas—including quiet off-market stock—within 15 minutes.',
        ctaLabel: 'Request Matched Options',
        messagePlaceholder:
          'Preferred estate, bedrooms, DSQ, backup generator, or move-in date...',
        trustPoints: [
          'Off-market Nairobi residential inventory',
          'KES & USD benchmark quotes',
          'Zero viewing fees · Nairobi, Kenya',
        ],
        options: [
          'Buy a Villa / Townhouse',
          'Buy an Apartment / Penthouse',
          'Rent an Apartment / Villa',
          'Furnished / Airbnb Short-Stay',
          'Diaspora Property Investment',
        ],
        defaultOption: getCategoryDefaultOption(filters?.category),
      };
    }
  }
}

export const ContextualConversionBand: React.FC<ContextualConversionBandProps> = ({
  pageContext,
  activeProperty = null,
  filters,
  currentPageUrl,
  onSubmitRequest,
  desks,
}) => {
  const preset = useMemo(
    () => getContextPreset(pageContext, activeProperty, filters),
    [pageContext, activeProperty, filters]
  );

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [interest, setInterest] = useState(preset.defaultOption);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<ValidationFieldKey | null>(null);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [confirmedPhone, setConfirmedPhone] = useState<string>('');
  const errorId = 'conversion-band-error';

  useEffect(() => {
    setInterest(preset.defaultOption);
    setSubmittedRef(null);
    setSubmitFailed(false);
    setIsSubmitting(false);
    setError(null);
    setErrorField(null);
  }, [pageContext, activeProperty?.id, preset.defaultOption]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validation = validateCallbackForm({ name, phone });
    if (!validation.valid) {
      setError(
        validation.error ?? 'Please provide your name and valid phone number.'
      );
      setErrorField(validation.field ?? null);
      return;
    }
    if (!interest.trim()) {
      setError('Please select an inquiry focus.');
      setErrorField(null);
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
          type: 'advisory_callback',
          name: name.trim(),
          phone: normalized,
          interest,
          message: message.trim(),
          propertyRef: activeProperty?.refCode ?? null,
        },
        onSubmitRequest
      );
      setConfirmedPhone(normalized);
      setSubmittedRef(generateInquiryRef('CB'));
    } catch {
      setSubmitFailed(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setName('');
    setPhone('');
    setMessage('');
    setSubmittedRef(null);
    setSubmitFailed(false);
    setIsSubmitting(false);
    setError(null);
    setErrorField(null);
  };

  const targetWhatsapp = sanitizeWhatsappNumber(
    activeProperty?.agentWhatsapp ??
      desks?.localWhatsapp ??
      AGENCY_PROFILE.localWhatsapp
  );
  const contextPageUrl = activeProperty
    ? buildPropertyCanonicalUrl(activeProperty, desks?.siteOrigin)
    : currentPageUrl ?? getCanonicalCurrentUrl();

  const buildBandWhatsappHref = (refLabel: string, phoneDisplay: string) =>
    `https://wa.me/${targetWhatsapp}?text=${encodeURIComponent(
      `Hello Pamaker Homes & Properties Kenya, inquiry ${refLabel} from ${contextPageUrl} regarding "${interest}". Name: ${name.trim() || 'Client'} (${phoneDisplay}).${
        message.trim() ? ` Notes: ${message.trim()}` : ''
      }`
    )}`;

  const callbackWhatsappHref = submittedRef
    ? buildBandWhatsappHref(submittedRef, confirmedPhone)
    : '#';

  const fallbackBandWhatsappHref = buildBandWhatsappHref(
    'DIRECT-WA',
    phone.trim() || 'Phone'
  );

  return (
    <section
      id="conversion-band"
      aria-label="Advisor callback and inquiry form"
      className="bg-[#FAF9F6] border-b border-[#E4E2DD] py-8 sm:py-12 lg:py-14 no-print"
    >
      <div className="max-w-[1600px] mx-auto px-3 sm:px-4 lg:px-6">
        <div className="bg-white border border-[#E4E2DD] rounded-2xl p-4 sm:p-7 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left Context Column */}
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold text-[#1B5E3A] inline-flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{preset.eyebrow}</span>
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#141517] leading-tight">
              {preset.heading}
            </h2>
            <p className="text-sm text-[#54575F] leading-relaxed">
              {preset.description}
            </p>

            <ul className="pt-2 space-y-2 text-xs text-[#141517]">
              {preset.trustPoints.map((pt) => (
                <li key={pt} className="flex items-center gap-2">
                  <ShieldCheck
                    className="w-4 h-4 text-[#1B5E3A] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Form Column (single clean surface without double-nested box padding) */}
          <div className="lg:col-span-7 pt-5 border-t border-[#E4E2DD] lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
            <div className="w-full">
              {submittedRef ? (
                <div className="py-4 text-center space-y-3">
                  <CheckCircle2
                    className="w-9 h-9 text-[#1B5E3A] mx-auto"
                    aria-hidden="true"
                  />
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#1B5E3A]">
                      Callback Ref: {submittedRef}
                    </p>
                    <p className="text-base font-semibold text-[#141517]">
                      Advisory Callback Confirmed
                    </p>
                    <p className="text-xs text-[#43464D]">
                      Thank you, {name}. We’ll reply on WhatsApp within 15
                      minutes (typically within 14 minutes during business hours,
                      Mon–Sat 8am–6pm EAT) on {confirmedPhone} for{' '}
                      <strong className="text-[#141517]">{interest}</strong>.
                    </p>
                    <p className="text-[11px] text-[#54575F]">
                      Next: receive verified matches, Ardhisasa docket notes, or
                      continue directly on WhatsApp below.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
                    <a
                      href={callbackWhatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>Chat Now on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-4 py-2 text-xs font-medium text-[#141517] bg-white border border-[#E4E2DD] rounded-lg hover:bg-[#F2F0EB]"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form method="post" noValidate onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="conv-name"
                        className="block text-[11px] font-semibold text-[#43464D] mb-1"
                      >
                        Full Name <span className="text-[#B91C1C]" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="conv-name"
                        name="fullName"
                        type="text"
                        required
                        maxLength={100}
                        autoComplete="name"
                        value={name}
                        aria-invalid={Boolean(error && errorField === 'name')}
                        aria-describedby={error && errorField === 'name' ? errorId : undefined}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Grace Mwangi"
                        className="w-full min-h-[44px] px-3 py-2 text-sm sm:text-xs bg-[#FAF9F6] focus:bg-white border border-[#E4E2DD] rounded-lg text-[#141517] placeholder:text-[#6E727B] transition-colors hover:border-[#1B5E3A]/50 focus:outline-none focus:border-[#1B5E3A] focus:ring-2 focus:ring-[#1B5E3A]/15"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="conv-phone"
                        className="block text-[11px] font-semibold text-[#43464D] mb-1"
                      >
                        Phone or WhatsApp Number <span className="text-[#B91C1C]" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="conv-phone"
                        name="phone"
                        type="tel"
                        required
                        maxLength={24}
                        autoComplete="tel"
                        value={phone}
                        aria-invalid={Boolean(error && errorField === 'phone')}
                        aria-describedby={error && errorField === 'phone' ? errorId : undefined}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+254 7... / 07... / WhatsApp"
                        className="w-full min-h-[44px] px-3 py-2 text-sm sm:text-xs bg-[#FAF9F6] focus:bg-white border border-[#E4E2DD] rounded-lg text-[#141517] placeholder:text-[#6E727B] transition-colors hover:border-[#1B5E3A]/50 focus:outline-none focus:border-[#1B5E3A] focus:ring-2 focus:ring-[#1B5E3A]/15"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="conv-interest"
                      className="block text-[11px] font-semibold text-[#43464D] mb-1"
                    >
                      Inquiry Focus <span className="text-[#B91C1C]" aria-hidden="true">*</span>
                    </label>
                    <select
                      id="conv-interest"
                      name="interest"
                      required
                      value={interest}
                      onChange={(e) => setInterest(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 text-sm sm:text-xs bg-[#FAF9F6] focus:bg-white border border-[#E4E2DD] rounded-lg text-[#141517] transition-colors hover:border-[#1B5E3A]/50 focus:outline-none focus:border-[#1B5E3A] focus:ring-2 focus:ring-[#1B5E3A]/15 cursor-pointer"
                    >
                      {preset.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="conv-message"
                      className="block text-[11px] font-semibold text-[#43464D] mb-1"
                    >
                      Brief Requirement or Notes (Optional)
                    </label>
                    <textarea
                      id="conv-message"
                      name="message"
                      rows={2}
                      maxLength={600}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={preset.messagePlaceholder}
                      className="w-full px-3 py-2 text-sm sm:text-xs bg-[#FAF9F6] focus:bg-white border border-[#E4E2DD] rounded-lg text-[#141517] placeholder:text-[#6E727B] transition-colors hover:border-[#1B5E3A]/50 focus:outline-none focus:border-[#1B5E3A] focus:ring-2 focus:ring-[#1B5E3A]/15"
                    />
                  </div>

                  {error && (
                    <p id={errorId} role="alert" className="text-xs text-[#B91C1C] font-medium">
                      {error}
                    </p>
                  )}

                  {submitFailed && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-[#FDF8EC] border border-[#C89B3C]/60 text-xs space-y-2"
                    >
                      <p className="font-semibold text-[#141517]">
                        Could not send callback request right now.
                      </p>
                      <p className="text-[#54575F]">
                        Tap below to send your pre-filled details directly on WhatsApp:
                      </p>
                      <a
                        href={fallbackBandWhatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 w-full min-h-[40px] px-3 py-2 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
                        <span>Send Pre-Filled Inquiry on WhatsApp</span>
                      </a>
                    </div>
                  )}

                  <div className="space-y-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      aria-busy={isSubmitting}
                      className="w-full min-h-[44px] py-2.5 px-4 inline-flex items-center justify-center gap-2 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] disabled:opacity-65 disabled:cursor-not-allowed hover:shadow-md hover:-translate-y-[1px] active:translate-y-0 rounded-lg transition-all duration-150 cursor-pointer"
                    >
                      {isSubmitting && (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      )}
                      <span>{isSubmitting ? 'Sending Request...' : preset.ctaLabel}</span>
                    </button>
                    <p className="text-[11px] text-center text-[#54575F]">
                      Prefer instant chat?{' '}
                      <a
                        href={`https://wa.me/${targetWhatsapp}?text=${encodeURIComponent(
                          `Hello Pamaker Homes & Properties Kenya, I'm inquiring from ${contextPageUrl} about "${interest}"${
                            name.trim() ? ` (Name: ${name.trim()})` : ''
                          }.${message.trim() ? ` Notes: ${message.trim()}` : ''}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#1B5E3A] hover:underline"
                      >
                        Send directly on WhatsApp
                      </a>
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
