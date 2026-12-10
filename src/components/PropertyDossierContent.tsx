import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Calculator,
  Check,
  Clock,
  Compass,
  Layers,
  Lock,
  Navigation,
  ShieldCheck,
} from 'lucide-react';
import { Property } from '../types/property';
import { KENYAN_TRUST_SIGNALS, KenyanTrustSignal } from '../data/trustSignals';
import {
  buildGoogleMapsDirectionsUrl,
  buildSharePinWhatsAppUrl,
  calculateMortgageEstimate,
  isTitleEligibleListing,
} from '../utils/propertySearch';
import { WhatsAppIcon } from './WhatsAppIcon';

export type DossierTab = 'overview' | 'calculator' | 'wayfinding';

interface PropertyDossierContentProps {
  property: Property;
  activeTab?: DossierTab;
  onTabChange?: (tab: DossierTab) => void;
  siteOrigin?: string;
}

export const PropertyDossierContent: React.FC<PropertyDossierContentProps> = ({
  property,
  activeTab: controlledTab,
  onTabChange,
  siteOrigin,
}) => {
  const [internalTab, setInternalTab] = useState<DossierTab>('overview');
  const [depositPct, setDepositPct] = useState<number>(20);
  const [interestRate, setInterestRate] = useState<number>(14);
  const [tenureYears, setTenureYears] = useState<number>(15);
  const [isUrban, setIsUrban] = useState<boolean>(true);

  const activeTab = controlledTab ?? internalTab;

  const setActiveTab = (tab: DossierTab) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };

  useEffect(() => {
    setInternalTab('overview');
    setDepositPct(20);
  }, [property.id]);

  const isSaleAsset = property.purpose === 'sale';
  const isRentAsset = property.purpose === 'rent';
  const isResidentialAsset =
    property.category !== 'land' &&
    property.category !== 'offices' &&
    property.category !== 'warehouses';

  const mortgageCalc = isSaleAsset
    ? calculateMortgageEstimate({
        priceKes: property.priceKes,
        depositPercent: depositPct,
        annualInterestRate: interestRate,
        years: tenureYears,
        isUrbanMunicipality: isUrban,
      })
    : null;

  const depositMonths = property.depositMonths ?? 2;
  const securityDepositKes = property.priceKes * depositMonths;
  const totalMoveInKes = securityDepositKes + property.priceKes;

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

        {(isSaleAsset || isRentAsset) && (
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
              {isSaleAsset ? 'Mortgage & Stamp Duty' : 'Lease & Move-In Costs'}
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
            {isTitleEligibleListing(property) ? (
              <div className="p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg">
                <p className="text-[11px] text-[#54575F]">Title &amp; Tenure</p>
                <p className="text-xs font-semibold text-[#141517] mt-0.5">
                  {property.tenure ??
                    (property.verifiedTitle ? 'Verified Title' : 'Under Review')}
                </p>
              </div>
            ) : (
              <div className="p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg">
                <p className="text-[11px] text-[#54575F]">
                  Tenancy &amp; Occupancy
                </p>
                <p className="text-xs font-semibold text-[#141517] mt-0.5">
                  {property.purpose === 'short-stay'
                    ? 'Serviced Short-Stay'
                    : property.furnished
                    ? 'Furnished Residential Let'
                    : 'Standard Residential Tenancy'}
                </p>
              </div>
            )}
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

          {property.siblingUnits && property.siblingUnits.length > 0 && (
            <div className="p-3.5 bg-[#F3F8F5] border border-[#1B5E3A]/25 rounded-xl space-y-2">
              <p className="text-xs font-semibold text-[#14452B] inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#1B5E3A]" aria-hidden="true" />
                <span>Other Unit Options &amp; Offers in This Development</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {property.siblingUnits.map((sib) => (
                  <Link
                    key={sib.refCode}
                    to={`/property/${sib.slug}`}
                    className="flex items-center justify-between gap-2 px-3 py-2 bg-white border border-[#E4E2DD] hover:border-[#1B5E3A] rounded-lg text-xs transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#141517] truncate">
                        {sib.label}
                      </p>
                      <p className="text-[11px] font-mono text-[#1B5E3A] tabular-nums">
                        {sib.priceDisplay} · {sib.refCode}
                      </p>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#1B5E3A] shrink-0" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-[#141517] mb-2">
              Verified Utilities &amp; Features
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
              {property.amenities.map((amenity) => (
                <li
                  key={amenity}
                  className="flex items-start gap-2 text-xs text-[#141517] leading-snug"
                >
                  <Check
                    className="w-3.5 h-3.5 text-[#1B5E3A] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{amenity}</span>
                </li>
              ))}
            </ul>
          </div>

          {isResidentialAsset && (
            <div className="p-4 bg-[#FAF9F6] border border-[#E4E2DD] rounded-xl space-y-2.5">
              <p className="text-xs font-semibold text-[#141517]">
                Kenyan Estate &amp; Lifestyle Profile
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="bg-white border border-[#E4E2DD] rounded-lg p-2.5">
                  <p className="text-[11px] font-semibold text-[#1B5E3A]">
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
                  <p className="text-[11px] font-semibold text-[#1B5E3A]">
                    Security &amp; Household Fit
                  </p>
                  <p className="text-[11px] text-[#54575F] mt-1 leading-relaxed">
                    {property.dsq ? 'Includes detached DSQ · ' : ''}
                    24/7 manned gate &amp; electric perimeter
                    {property.parkingBays
                      ? ` · ${property.parkingBays} parking bays`
                      : ''}
                  </p>
                </div>
                <div className="bg-white border border-[#E4E2DD] rounded-lg p-2.5">
                  <p className="text-[11px] font-semibold text-[#1B5E3A]">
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

          {/* Kenyan Title / Tenancy, Compliance & Utility Verification Strip */}
          {(() => {
            const titleEligible = isTitleEligibleListing(property);
            const applicableSignals: KenyanTrustSignal[] = [];
            if (titleEligible) {
              if (property.verifiedTitle) {
                applicableSignals.push(KENYAN_TRUST_SIGNALS.ardhisasa);
              }
              if (
                property.statusLabel?.toLowerCase().includes('sectional') ||
                property.category === 'apartments' ||
                property.category === 'penthouses'
              ) {
                applicableSignals.push(KENYAN_TRUST_SIGNALS.sectional);
              }
            } else {
              applicableSignals.push(KENYAN_TRUST_SIGNALS.tenancy_verified);
            }
            if (property.borehole && property.backupGenerator) {
              applicableSignals.push(KENYAN_TRUST_SIGNALS.backup_utilities);
            }
            if (property.locationPrecision === 'approximate_radius') {
              applicableSignals.push(KENYAN_TRUST_SIGNALS.privacy_zone);
            }
            applicableSignals.push(KENYAN_TRUST_SIGNALS.pamaker_advisory);

            return (
              <div className="pt-4 border-t border-[#E4E2DD] space-y-2.5">
                <p className="text-xs font-semibold text-[#141517]">
                  {titleEligible
                    ? 'Kenyan Compliance & Title Verification'
                    : 'Kenyan Compliance & Tenancy Verification'}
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
                            className="w-3.5 h-3.5 text-[#1B5E3A] shrink-0"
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
                name="depositPercent"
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
                name="interestRate"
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
                name="tenureYears"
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
                name="isUrbanMunicipality"
                checked={isUrban}
                onChange={(e) => setIsUrban(e.target.checked)}
                className="accent-[#1B5E3A]"
              />
              <span>Urban Municipality Stamp Duty (4% vs 2% rural)</span>
            </label>
          </div>

          <div className="p-4 bg-white border border-[#E4E2DD] rounded-xl space-y-2 text-xs tabular-nums">
            <div className="flex justify-between font-bold text-sm text-[#141517] pb-2 border-b border-[#E4E2DD]">
              <span>Estimated Monthly Mortgage</span>
              <span className="text-[#1B5E3A]">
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

      {activeTab === 'calculator' && isRentAsset && (
        <div className="space-y-4">
          <div className="p-4 bg-[#FAF9F6] border border-[#E4E2DD] rounded-xl space-y-2 text-xs text-[#54575F]">
            <p className="font-semibold text-[#141517]">
              Kenyan Residential Lease &amp; Deposit Breakdown
            </p>
            <p className="leading-relaxed">
              Standard Nairobi residential leases do not attract commercial VAT.
              Security deposits are refundable upon lease hand-back inspection,
              and Pamaker Homes charges zero viewing fees.
            </p>
          </div>

          <div className="p-4 bg-white border border-[#E4E2DD] rounded-xl space-y-2 text-xs tabular-nums">
            <div className="flex justify-between font-bold text-sm text-[#141517] pb-2 border-b border-[#E4E2DD]">
              <span>Monthly Residential Rent</span>
              <span className="text-[#1B5E3A]">
                KES {property.priceKes.toLocaleString()} / mo ($ {property.priceUsd.toLocaleString()})
              </span>
            </div>
            <div className="flex justify-between text-[#54575F]">
              <span>Refundable Security Deposit ({depositMonths} Months)</span>
              <span>KES {securityDepositKes.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[#54575F]">
              <span>First Month Rent in Advance</span>
              <span>KES {property.priceKes.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[#54575F]">
              <span>Service Charge &amp; Estate Upkeep</span>
              <span>
                {property.serviceChargeNote ?? 'Included / Confirmed at viewing'}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-[#141517] pt-2 border-t border-[#E4E2DD]">
              <span>Estimated Total Move-In Cash</span>
              <span>KES {totalMoveInKes.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'wayfinding' && (
        <div className="space-y-4">
          {property.locationPrecision === 'approximate_radius' && (
            <div className="p-3.5 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg flex items-start gap-2.5 text-xs text-[#141517]">
              <Lock
                className="w-4 h-4 text-[#1B5E3A] shrink-0 mt-0.5"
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#141517] hover:bg-[#1B5E3A] rounded-lg transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Navigate Now (Google Maps)</span>
              </a>
              <a
                href={buildSharePinWhatsAppUrl(property, siteOrigin)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1B5E3A] bg-white border border-[#E4E2DD] hover:bg-[#F2F0EB] rounded-lg transition-colors"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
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

      {/* Assigned Pamaker Advisory Desk Strip */}
      <div className="pt-3 border-t border-[#E4E2DD] flex flex-wrap items-center justify-between gap-2 text-xs text-[#54575F]">
        <div className="flex items-center gap-2">
          <ShieldCheck
            className="w-4 h-4 text-[#1B5E3A] shrink-0"
            aria-hidden="true"
          />
          <span>
            <strong className="text-[#141517]">{property.agentName}</strong> ·{' '}
            {property.agentTitle} · {property.agentCredential}
          </span>
        </div>
        <span>Zero Viewing Fees</span>
      </div>
    </div>
  );
};
