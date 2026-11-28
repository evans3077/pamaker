import React from 'react';
import {
  Calendar,
  Clock,
  MessageCircle,
  Navigation,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CurrencyCode, Property } from '../types/property';
import {
  buildGoogleMapsDirectionsUrl,
  buildWhatsAppInquiryUrl,
  calculateCommercialMonthlyTotalKes,
  formatPropertyPrice,
  formatSpecSummary,
} from '../utils/propertySearch';

interface PropertyDetailModalProps {
  property: Property | null;
  currency: CurrencyCode;
  onClose: () => void;
  onBookViewing: (property: Property) => void;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  currency,
  onClose,
  onBookViewing,
}) => {
  if (!property) return null;

  const commercialCalc = calculateCommercialMonthlyTotalKes(property);
  const specs = formatSpecSummary(property);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={property.title}
    >
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl bg-white rounded-xl border border-[#E4E2DD] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="relative h-56 bg-[#F2F0EB] shrink-0">
          <img
            src={property.imageUrl}
            alt={property.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            aria-label="Close property details"
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center text-[#141517]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <div>
            <p className="text-xs text-[#54575F] font-mono">
              {property.refCode} · {property.locationNode}, {property.county}
            </p>
            <h2 className="font-editorial text-2xl font-semibold text-[#141517] mt-1">
              {property.title}
            </h2>
            <p className="text-lg font-bold text-[#0F4C3A] tabular-nums mt-1">
              {formatPropertyPrice(property, currency)}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#54575F] mt-2">
              {specs.map((s, idx) => (
                <React.Fragment key={s}>
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{s}</span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {commercialCalc && (
            <div className="p-4 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg space-y-1.5 text-xs tabular-nums">
              <p className="font-semibold text-[#141517]">
                Estimated Monthly Commercial Breakdown (KES)
              </p>
              <div className="flex justify-between text-[#54575F]">
                <span>Base Rent</span>
                <span>KES {commercialCalc.baseRent.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#54575F]">
                <span>Service Charge</span>
                <span>KES {commercialCalc.serviceCharge.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#54575F]">
                <span>16% VAT</span>
                <span>KES {commercialCalc.vat.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-bold text-[#141517] pt-1.5 border-t border-[#E4E2DD]">
                <span>Total Monthly Payable</span>
                <span>KES {commercialCalc.totalMonthly.toLocaleString()}</span>
              </div>
            </div>
          )}

          {/* Spatial Wayfinding & Kenyan Landmark Distances */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#141517]">
              Wayfinding &amp; Access
            </h3>
            <p className="text-xs text-[#54575F]">
              {property.landmarkSummary} · {property.roadAccess}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {property.nearbyLandmarks.map((lm) => (
                <div
                  key={lm.name}
                  className="px-3 py-2 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg flex items-center justify-between text-xs"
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

          <div className="flex items-center gap-2 text-xs text-[#54575F]">
            <ShieldCheck className="w-4 h-4 text-[#0F4C3A]" aria-hidden="true" />
            <span>
              Listed by {property.agentName} · Verified Title &amp; EARB
              Compliant · Zero Viewing Fees
            </span>
          </div>
        </div>

        <div className="px-6 py-4 bg-[#FAF9F6] border-t border-[#E4E2DD] flex flex-wrap items-center justify-between gap-3">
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
