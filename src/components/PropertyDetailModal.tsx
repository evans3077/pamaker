import React, { useEffect, useState } from 'react';
import {
  Calculator,
  Calendar,
  Check,
  Clock,
  Compass,
  Lock,
  MessageCircle,
  Navigation,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CurrencyCode, Property } from '../types/property';
import {
  buildGoogleMapsDirectionsUrl,
  buildSharePinWhatsAppUrl,
  buildWhatsAppInquiryUrl,
  calculateCommercialSpaceEstimate,
  calculateMortgageEstimate,
  formatPropertyPrice,
  formatSpecSummary,
} from '../utils/propertySearch';

interface PropertyDetailModalProps {
  property: Property | null;
  currency: CurrencyCode;
  onClose: () => void;
  onBookViewing: (property: Property) => void;
}

type DetailTab = 'overview' | 'calculator' | 'wayfinding';

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  currency,
  onClose,
  onBookViewing,
}) => {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [customSqft, setCustomSqft] = useState<number>(10000);
  const [depositPct, setDepositPct] = useState<number>(20);
  const [interestRate, setInterestRate] = useState<number>(14);
  const [tenureYears, setTenureYears] = useState<number>(15);
  const [isUrban, setIsUrban] = useState<boolean>(true);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    if (!property) return;
    setActiveTab('overview');
    setCustomSqft(property.floorAreaSqft ?? 4000);
    setDepositPct(20);
    setCopiedRef(false);
  }, [property]);

  if (!property) return null;

  const specs = formatSpecSummary(property);
  const isCommercialPerSqft =
    property.pricingBasis === 'per_sqft_month' && Boolean(property.floorAreaSqft);
  const isSaleAsset = property.purpose === 'sale';

  const commercialCalc = isCommercialPerSqft
    ? calculateCommercialSpaceEstimate({
        sqft: customSqft,
        rateKesPerSqft: property.priceKes,
        serviceChargePerSqft: property.serviceChargeKes ?? 0,
        vatApplicable: Boolean(property.vatApplicable),
        depositMonths: property.depositMonths ?? 3,
      })
    : null;

  const mortgageCalc = isSaleAsset
    ? calculateMortgageEstimate({
        priceKes: property.priceKes,
        depositPercent: depositPct,
        annualInterestRate: interestRate,
        years: tenureYears,
        isUrbanMunicipality: isUrban,
      })
    : null;

  const handleCopyLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard
        .writeText(`${window.location.origin}/#ref=${property.refCode}`)
        .catch(() => {});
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
      <div className="relative z-10 w-full max-w-3xl bg-white rounded-xl border border-[#E4E2DD] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Top Hero Image Frame */}
        <div
          className={`relative bg-[#F2F0EB] shrink-0 transition-[height] duration-200 ${
            activeTab === 'overview' ? 'h-48 sm:h-56' : 'h-32 sm:h-36'
          }`}
        >
          <img
            src={property.imageUrl}
            alt={property.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#141517]/75 to-transparent"
          />
          <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between text-white">
            <span className="text-xs font-mono tabular-nums">
              {property.refCode} · {property.locationNode}, {property.county}
            </span>
            <span className="text-xs font-mono tabular-nums">
              {property.photoCount} verified photos
            </span>
          </div>
          <div className="absolute top-3 right-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label="Copy property share link"
              className="h-9 px-3 rounded-full bg-white/90 hover:bg-white inline-flex items-center gap-1.5 text-xs font-medium text-[#141517]"
            >
              {copiedRef ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#0F4C3A]" aria-hidden="true" />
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

        {/* Header & Dossier Section Switcher */}
        <div className="px-6 pt-5 pb-3 border-b border-[#E4E2DD] bg-white shrink-0">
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
              <p className="text-xl font-bold text-[#0F4C3A] tabular-nums">
                {formatPropertyPrice(property, currency)}
              </p>
              {property.serviceChargeNote && (
                <p className="text-[11px] text-[#54575F] tabular-nums">
                  {property.serviceChargeNote}
                </p>
              )}
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Property dossier sections"
            className="flex flex-wrap items-center gap-1.5 mt-4"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeTab === 'overview'
                  ? 'bg-[#141517] text-white'
                  : 'bg-[#F2F0EB] text-[#54575F] hover:text-[#141517]'
              }`}
            >
              Overview &amp; Specs
            </button>
            {(isCommercialPerSqft || isSaleAsset) && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'calculator'}
                onClick={() => setActiveTab('calculator')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  activeTab === 'calculator'
                    ? 'bg-[#141517] text-white'
                    : 'bg-[#F2F0EB] text-[#54575F] hover:text-[#141517]'
                }`}
              >
                <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {isCommercialPerSqft
                    ? 'Rent, SC & VAT Estimator'
                    : 'Mortgage & Stamp Duty'}
                </span>
              </button>
            )}
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'wayfinding'}
              onClick={() => setActiveTab('wayfinding')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeTab === 'wayfinding'
                  ? 'bg-[#141517] text-white'
                  : 'bg-[#F2F0EB] text-[#54575F] hover:text-[#141517]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Wayfinding &amp; Directions</span>
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {activeTab === 'overview' && (
            <>
              <p className="text-sm text-[#141517] leading-relaxed">
                {property.description}
              </p>

              {/* Category-Adaptive Specification Matrix */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg">
                  <p className="text-[11px] text-[#54575F]">Title &amp; Tenure</p>
                  <p className="text-xs font-semibold text-[#141517] mt-0.5">
                    {property.tenure ?? (property.verifiedTitle ? 'Verified Title' : 'Under Review')}
                  </p>
                </div>
                <div className="p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg">
                  <p className="text-[11px] text-[#54575F]">Road &amp; Access</p>
                  <p className="text-xs font-semibold text-[#141517] mt-0.5 line-clamp-1">
                    {property.roadAccess}
                  </p>
                </div>
                {property.floorAreaSqft && (
                  <div className="p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg">
                    <p className="text-[11px] text-[#54575F]">Floor Area</p>
                    <p className="text-xs font-semibold text-[#141517] mt-0.5 tabular-nums">
                      {property.floorAreaSqft.toLocaleString()} Sq. Ft.
                    </p>
                  </div>
                )}
                {property.landAcres && (
                  <div className="p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg">
                    <p className="text-[11px] text-[#54575F]">Parcel Size</p>
                    <p className="text-xs font-semibold text-[#141517] mt-0.5 tabular-nums">
                      {property.landAcres} Acre{property.plotDimensions ? ` (${property.plotDimensions})` : ''}
                    </p>
                  </div>
                )}
                {property.eaveHeightM && (
                  <div className="p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg">
                    <p className="text-[11px] text-[#54575F]">Clear Eave Height</p>
                    <p className="text-xs font-semibold text-[#141517] mt-0.5 tabular-nums">
                      {property.eaveHeightM} Metres
                    </p>
                  </div>
                )}
                {property.powerKva && (
                  <div className="p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg">
                    <p className="text-[11px] text-[#54575F]">3-Phase Power</p>
                    <p className="text-xs font-semibold text-[#141517] mt-0.5 tabular-nums">
                      {property.powerKva} kVA Transformer
                    </p>
                  </div>
                )}
                {property.parkingBays && (
                  <div className="p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg">
                    <p className="text-[11px] text-[#54575F]">Parking Bays</p>
                    <p className="text-xs font-semibold text-[#141517] mt-0.5 tabular-nums">
                      {property.parkingBays} Reserved Bays
                    </p>
                  </div>
                )}
                {property.depositMonths && (
                  <div className="p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg">
                    <p className="text-[11px] text-[#54575F]">Lease Terms</p>
                    <p className="text-xs font-semibold text-[#141517] mt-0.5 tabular-nums">
                      {property.depositMonths} Mo Deposit
                      {property.leaseTermYears ? ` · ${property.leaseTermYears} Yr Term` : ''}
                    </p>
                  </div>
                )}
              </div>

              {property.paymentPlan && (
                <div className="p-3.5 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg">
                  <p className="text-xs font-semibold text-[#141517]">
                    Off-Plan Payment Schedule
                  </p>
                  <p className="text-xs text-[#54575F] mt-1">
                    {property.paymentPlan}
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold text-[#141517] mb-1.5">
                  Verified Utilities &amp; Features
                </p>
                <p className="text-xs text-[#54575F]">
                  {property.amenities.join(' · ')}
                </p>
              </div>
            </>
          )}

          {activeTab === 'calculator' && commercialCalc && (
            <div className="space-y-4">
              <div className="p-4 bg-[#FAF9F6] border border-[#E4E2DD] rounded-xl space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="commercial-sqft-input"
                    className="text-xs font-semibold text-[#141517]"
                  >
                    Required Floor Area (Sq. Ft.)
                  </label>
                  <input
                    id="commercial-sqft-input"
                    type="number"
                    min={500}
                    max={100000}
                    step={250}
                    value={customSqft}
                    onChange={(e) =>
                      setCustomSqft(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-32 px-3 py-1.5 text-sm font-mono tabular-nums bg-white border border-[#E4E2DD] rounded-lg text-right"
                  />
                </div>
                <input
                  type="range"
                  aria-label="Adjust required square footage"
                  min={1000}
                  max={Math.max(25000, property.floorAreaSqft ?? 20000)}
                  step={500}
                  value={customSqft}
                  onChange={(e) => setCustomSqft(Number(e.target.value))}
                  className="w-full accent-[#0F4C3A]"
                />
              </div>

              <div className="p-4 bg-white border border-[#E4E2DD] rounded-xl space-y-2 text-xs tabular-nums">
                <p className="font-semibold text-[#141517] pb-1 border-b border-[#E4E2DD]">
                  Monthly Commercial Cost Breakdown ({customSqft.toLocaleString()} Sq. Ft.)
                </p>
                <div className="flex justify-between text-[#54575F]">
                  <span>Base Rent (KES {property.priceKes}/psf)</span>
                  <span>KES {commercialCalc.baseRent.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[#54575F]">
                  <span>Service Charge (KES {property.serviceChargeKes ?? 0}/psf)</span>
                  <span>KES {commercialCalc.serviceCharge.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[#54575F]">
                  <span>16% Kenya VAT</span>
                  <span>KES {commercialCalc.vat.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-[#141517] pt-2 border-t border-[#E4E2DD]">
                  <span>Total Monthly Payable</span>
                  <span className="text-[#0F4C3A]">
                    KES {commercialCalc.totalMonthly.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-[#54575F] pt-1">
                  <span>Estimated {property.depositMonths ?? 3}-Month Security Deposit</span>
                  <span className="font-semibold text-[#141517]">
                    KES {commercialCalc.depositRequired.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'calculator' && mortgageCalc && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-[#FAF9F6] border border-[#E4E2DD] rounded-xl">
                <div>
                  <label
                    htmlFor="mortgage-deposit-pct"
                    className="block text-[11px] font-medium text-[#54575F] mb-1"
                  >
                    Deposit (%)
                  </label>
                  <input
                    id="mortgage-deposit-pct"
                    type="number"
                    min={10}
                    max={80}
                    value={depositPct}
                    onChange={(e) => setDepositPct(Number(e.target.value) || 10)}
                    className="w-full px-3 py-1.5 text-sm font-mono tabular-nums bg-white border border-[#E4E2DD] rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="mortgage-interest-rate"
                    className="block text-[11px] font-medium text-[#54575F] mb-1"
                  >
                    Bank Rate (% p.a.)
                  </label>
                  <input
                    id="mortgage-interest-rate"
                    type="number"
                    min={5}
                    max={25}
                    step={0.5}
                    value={interestRate}
                    onChange={(e) =>
                      setInterestRate(Number(e.target.value) || 14)
                    }
                    className="w-full px-3 py-1.5 text-sm font-mono tabular-nums bg-white border border-[#E4E2DD] rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="mortgage-tenure-years"
                    className="block text-[11px] font-medium text-[#54575F] mb-1"
                  >
                    Tenure (Years)
                  </label>
                  <select
                    id="mortgage-tenure-years"
                    value={tenureYears}
                    onChange={(e) => setTenureYears(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-sm font-mono tabular-nums bg-white border border-[#E4E2DD] rounded-lg"
                  >
                    <option value={5}>5 Years</option>
                    <option value={10}>10 Years</option>
                    <option value={15}>15 Years</option>
                    <option value={20}>20 Years</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between px-1">
                <label className="inline-flex items-center gap-2 text-xs text-[#141517] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isUrban}
                    onChange={(e) => setIsUrban(e.target.checked)}
                    className="accent-[#0F4C3A]"
                  />
                  <span>Urban Municipality Stamp Duty (4% vs 2% rural)</span>
                </label>
              </div>

              <div className="p-4 bg-white border border-[#E4E2DD] rounded-xl space-y-2 text-xs tabular-nums">
                <div className="flex justify-between font-bold text-sm text-[#141517] pb-2 border-b border-[#E4E2DD]">
                  <span>Estimated Monthly Mortgage</span>
                  <span className="text-[#0F4C3A]">
                    KES {mortgageCalc.monthlyPayment.toLocaleString()} / mo
                  </span>
                </div>
                <div className="flex justify-between text-[#54575F]">
                  <span>Down Payment ({depositPct}%)</span>
                  <span>KES {mortgageCalc.depositAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[#54575F]">
                  <span>Loan Principal</span>
                  <span>KES {mortgageCalc.loanPrincipal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[#54575F]">
                  <span>Kenya Stamp Duty ({isUrban ? '4%' : '2%'})</span>
                  <span>KES {mortgageCalc.stampDuty.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[#54575F]">
                  <span>Legal &amp; Valuation Estimate (~1.5%)</span>
                  <span>
                    KES {mortgageCalc.estimatedLegalAndValuation.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between font-semibold text-[#141517] pt-2 border-t border-[#E4E2DD]">
                  <span>Total Upfront Cash Required</span>
                  <span>KES {mortgageCalc.totalUpfrontCash.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'wayfinding' && (
            <div className="space-y-4">
              {property.locationPrecision === 'approximate_radius' && (
                <div className="p-3.5 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg flex items-start gap-2.5 text-xs text-[#141517]">
                  <Lock
                    className="w-4 h-4 text-[#0F4C3A] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    <strong>400m Privacy Zone Protection:</strong> Public map pin
                    marks the nearest landmark junction. Booking a viewing
                    instantly unlocks the exact gate pin via WhatsApp &amp; email.
                  </span>
                </div>
              )}

              <div className="p-4 bg-[#FAF9F6] border border-[#E4E2DD] rounded-xl space-y-2">
                <p className="text-xs font-semibold text-[#141517]">
                  Last-Mile Kenyan Directions
                </p>
                <p className="text-xs text-[#54575F] leading-relaxed">
                  {property.lastMileDirections}
                </p>
                <div className="pt-2 flex flex-wrap gap-2">
                  <a
                    href={buildGoogleMapsDirectionsUrl(property)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#141517] hover:bg-[#0F4C3A] rounded-lg transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Navigate Now (Google Maps)</span>
                  </a>
                  <a
                    href={buildSharePinWhatsAppUrl(property)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F4C3A] bg-white border border-[#E4E2DD] hover:bg-[#F2F0EB] rounded-lg transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Share Pin to Driver / WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#141517]">
                  Landmark &amp; Commute Matrix
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {property.nearbyLandmarks.map((lm) => (
                    <div
                      key={lm.name}
                      className="px-3 py-2.5 bg-white border border-[#E4E2DD] rounded-lg flex items-center justify-between text-xs"
                    >
                      <span className="text-[#141517] font-medium truncate pr-2">
                        {lm.name}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#54575F] tabular-nums shrink-0">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {lm.driveMinutes} min ({lm.distanceKm} km)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Assigned EARB Agent Strip */}
          <div className="pt-3 border-t border-[#E4E2DD] flex flex-wrap items-center justify-between gap-2 text-xs text-[#54575F]">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="w-4 h-4 text-[#0F4C3A] shrink-0"
                aria-hidden="true"
              />
              <span>
                <strong className="text-[#141517]">{property.agentName}</strong>{' '}
                · {property.agentTitle} · {property.agentEarbNo}
              </span>
            </div>
            <span>Zero Viewing Fees</span>
          </div>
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
              href={buildWhatsAppInquiryUrl(property, currency)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#0F4C3A] bg-[#F2F0EB] hover:bg-[#E4E2DD] rounded-lg"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>WhatsApp Agent</span>
            </a>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookViewing(property);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg"
            >
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Schedule Viewing</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
