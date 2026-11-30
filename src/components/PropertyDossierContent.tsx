import React, { useEffect, useState } from 'react';
import {
  Calculator,
  Clock,
  Compass,
  Lock,
  MessageCircle,
  Navigation,
  ShieldCheck,
} from 'lucide-react';
import { Property } from '../types/property';
import { KENYAN_TRUST_SIGNALS, KenyanTrustSignal } from '../data/trustSignals';
import {
  buildGoogleMapsDirectionsUrl,
  buildSharePinWhatsAppUrl,
  calculateCommercialSpaceEstimate,
  calculateMortgageEstimate,
} from '../utils/propertySearch';

export type DossierTab = 'overview' | 'calculator' | 'wayfinding';

interface PropertyDossierContentProps {
  property: Property;
  activeTab?: DossierTab;
  onTabChange?: (tab: DossierTab) => void;
}

export const PropertyDossierContent: React.FC<PropertyDossierContentProps> = ({
  property,
  activeTab: controlledTab,
  onTabChange,
}) => {
  const [internalTab, setInternalTab] = useState<DossierTab>('overview');
  const [customSqft, setCustomSqft] = useState<number>(
    property.floorAreaSqft ?? 4000
  );
  const [depositPct, setDepositPct] = useState<number>(20);
  const [interestRate, setInterestRate] = useState<number>(14);
  const [tenureYears, setTenureYears] = useState<number>(15);
  const [isUrban, setIsUrban] = useState<boolean>(true);

  const [depositMonthsChoice, setDepositMonthsChoice] = useState<number>(
    property.depositMonths ?? 3
  );
  const [escalationPct, setEscalationPct] = useState<number>(7.5);

  const activeTab = controlledTab ?? internalTab;

  const setActiveTab = (tab: DossierTab) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };

  useEffect(() => {
    setInternalTab('overview');
    setCustomSqft(property.floorAreaSqft ?? 4000);
    setDepositPct(20);
    setDepositMonthsChoice(property.depositMonths ?? 3);
    setEscalationPct(7.5);
  }, [property.id, property.floorAreaSqft, property.depositMonths]);

  const isCommercialPerSqft =
    property.pricingBasis === 'per_sqft_month' && Boolean(property.floorAreaSqft);
  const isSaleAsset = property.purpose === 'sale';
  const isResidentialAsset =
    property.category === 'house' || property.category === 'apartment';

  const commercialCalc = isCommercialPerSqft
    ? calculateCommercialSpaceEstimate({
        sqft: customSqft,
        rateKesPerSqft: property.priceKes,
        serviceChargePerSqft: property.serviceChargeKes ?? 0,
        vatApplicable: Boolean(property.vatApplicable),
        depositMonths: depositMonthsChoice,
        annualEscalationPct: escalationPct,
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

  return (
    <div className="space-y-5">
      {/* Dossier Section Switcher */}
      <div
        role="tablist"
        aria-label="Property dossier sections"
        className="flex flex-wrap items-center gap-1.5"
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

      {activeTab === 'overview' && (
        <div className="space-y-5">
          <p className="text-sm text-[#141517] leading-relaxed">
            {property.description}
          </p>

          {/* Category-Adaptive Specification Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg">
              <p className="text-[11px] text-[#54575F]">Title &amp; Tenure</p>
              <p className="text-xs font-semibold text-[#141517] mt-0.5">
                {property.tenure ??
                  (property.verifiedTitle ? 'Verified Title' : 'Under Review')}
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
                  {property.landAcres} Acre
                  {property.plotDimensions ? ` (${property.plotDimensions})` : ''}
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

          {isResidentialAsset && (
            <div className="p-4 bg-[#FAF9F6] border border-[#E4E2DD] rounded-xl space-y-2.5">
              <p className="text-xs font-semibold text-[#141517]">
                Kenyan Estate &amp; Lifestyle Profile
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="bg-white border border-[#E4E2DD] rounded-lg p-2.5">
                  <p className="text-[11px] font-semibold text-[#0F4C3A]">
                    Water &amp; Power Resilience
                  </p>
                  <p className="text-[11px] text-[#54575F] mt-1 leading-relaxed">
                    {property.borehole ? 'On-site borehole' : 'County mains water'}
                    {' · '}
                    {property.backupGenerator
                      ? 'Full backup generator'
                      : property.amenities.some((a) =>
                          a.toLowerCase().includes('solar')
                        )
                      ? 'Solar water heating'
                      : 'Inverter backup ready'}
                  </p>
                </div>
                <div className="bg-white border border-[#E4E2DD] rounded-lg p-2.5">
                  <p className="text-[11px] font-semibold text-[#0F4C3A]">
                    Security &amp; Household Fit
                  </p>
                  <p className="text-[11px] text-[#54575F] mt-1 leading-relaxed">
                    {property.hasDsq ? 'Includes detached DSQ · ' : ''}
                    24/7 manned gate &amp; electric perimeter
                    {property.parkingBays
                      ? ` · ${property.parkingBays} parking bays`
                      : ''}
                  </p>
                </div>
                <div className="bg-white border border-[#E4E2DD] rounded-lg p-2.5">
                  <p className="text-[11px] font-semibold text-[#0F4C3A]">
                    Schools &amp; Healthcare Proximity
                  </p>
                  <p className="text-[11px] text-[#54575F] mt-1 leading-relaxed">
                    {property.nearbyLandmarks
                      .slice(0, 2)
                      .map((l) => `${l.name} (${l.driveMinutes} min)`)
                      .join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Kenyan Title, Compliance & Utility Verification Strip */}
          {(() => {
            const applicableSignals: KenyanTrustSignal[] = [];
            if (property.verifiedTitle) {
              applicableSignals.push(KENYAN_TRUST_SIGNALS.ardhisasa);
            }
            if (
              property.statusLabel?.toLowerCase().includes('sectional') ||
              property.category === 'apartment'
            ) {
              applicableSignals.push(KENYAN_TRUST_SIGNALS.sectional);
            }
            if (property.threePhasePower) {
              applicableSignals.push(KENYAN_TRUST_SIGNALS.power_3phase);
            }
            if (property.locationPrecision === 'approximate_radius') {
              applicableSignals.push(KENYAN_TRUST_SIGNALS.privacy_zone);
            }
            applicableSignals.push(KENYAN_TRUST_SIGNALS.earb);

            return (
              <div className="pt-4 border-t border-[#E4E2DD] space-y-2.5">
                <p className="text-xs font-semibold text-[#141517]">
                  Kenyan Compliance &amp; Title Verification
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {applicableSignals.slice(0, 4).map((sig) => (
                    <div
                      key={sig.id}
                      className="p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#141517] inline-flex items-center gap-1.5">
                          <ShieldCheck
                            className="w-3.5 h-3.5 text-[#0F4C3A] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{sig.label}</span>
                        </span>
                      </div>
                      <p className="text-[11px] text-[#54575F] leading-relaxed">
                        {sig.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label
                  htmlFor="commercial-deposit-months"
                  className="block text-[11px] font-medium text-[#54575F] mb-1"
                >
                  Security Deposit (Months)
                </label>
                <select
                  id="commercial-deposit-months"
                  value={depositMonthsChoice}
                  onChange={(e) => setDepositMonthsChoice(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-mono tabular-nums bg-white border border-[#E4E2DD] rounded-lg"
                >
                  <option value={2}>2 Months Deposit</option>
                  <option value={3}>3 Months Deposit (Standard)</option>
                  <option value={6}>6 Months Deposit</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="commercial-escalation-pct"
                  className="block text-[11px] font-medium text-[#54575F] mb-1"
                >
                  Annual Lease Escalation (% p.a.)
                </label>
                <select
                  id="commercial-escalation-pct"
                  value={escalationPct}
                  onChange={(e) => setEscalationPct(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-mono tabular-nums bg-white border border-[#E4E2DD] rounded-lg"
                >
                  <option value={5}>5.0% p.a.</option>
                  <option value={7.5}>7.5% p.a. (Kenya Benchmark)</option>
                  <option value={10}>10.0% p.a.</option>
                </select>
              </div>
            </div>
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
              <span>
                Security Deposit ({depositMonthsChoice} Months)
              </span>
              <span className="font-semibold text-[#141517]">
                KES {commercialCalc.depositRequired.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-[#141517] font-semibold pt-1 border-t border-dashed border-[#E4E2DD]">
              <span>Total Initial Move-In Outlay (1st Mo + Deposit)</span>
              <span>KES {commercialCalc.totalMoveInOutlay.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[#54575F]">
              <span>Year 2 Escalated Monthly (+{escalationPct}%)</span>
              <span>KES {commercialCalc.year2Monthly.toLocaleString()}</span>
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
            <strong className="text-[#141517]">{property.agentName}</strong> ·{' '}
            {property.agentTitle} · {property.agentEarbNo}
          </span>
        </div>
        <span>Zero Viewing Fees</span>
      </div>
    </div>
  );
};
