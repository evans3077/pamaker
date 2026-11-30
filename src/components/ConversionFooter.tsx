import React from 'react';
import {
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { AGENCY_PROFILE } from '../data/agencyContent';
import { AppPage, PropertyCategory } from '../types/property';
import { sanitizeWhatsappNumber } from '../utils/propertySearch';

interface ConversionFooterProps {
  onSelectVertical: (category: PropertyCategory) => void;
  onSelectLocationNode: (nodeName: string) => void;
  onNavigatePage: (page: AppPage) => void;
  onOpenListProperty: () => void;
}

export const ConversionFooter: React.FC<ConversionFooterProps> = ({
  onSelectVertical,
  onSelectLocationNode,
  onNavigatePage,
  onOpenListProperty,
}) => {
  const localWa = sanitizeWhatsappNumber(AGENCY_PROFILE.localWhatsapp);
  const diasporaWa = sanitizeWhatsappNumber(AGENCY_PROFILE.diasporaWhatsapp);

  return (
    <footer
      id="contact-footer"
      className="bg-[#141517] text-[#E7E3D8] pt-14 pb-24 md:pb-12 no-print"
    >
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Agency Credentials, Westlands Office & Desks */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="font-editorial text-3xl font-semibold text-white">
                {AGENCY_PROFILE.brandName}
              </p>
              <p className="text-xs text-[#9BB0A3] mt-1 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {AGENCY_PROFILE.earbRegistrationNo} ·{' '}
                  {AGENCY_PROFILE.policyBadge}
                </span>
              </p>
            </div>

            <p className="text-sm text-[#B8B4AA] leading-relaxed max-w-md">
              Verified Kenyan residential estates, Grade-A corporate offices,
              industrial godowns, and serviced land with transparent KES/USD
              pricing and exact spatial wayfinding.
            </p>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-2">
                <MapPin
                  className="w-4 h-4 text-[#7FD1B9] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-white font-medium">
                    {AGENCY_PROFILE.officeAddress}
                  </p>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${AGENCY_PROFILE.officeLat},${AGENCY_PROFILE.officeLng}&travelmode=driving`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#7FD1B9] hover:underline mt-0.5"
                  >
                    <Navigation className="w-3 h-3" aria-hidden="true" />
                    <span>Get Office Directions</span>
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#7FD1B9] shrink-0" aria-hidden="true" />
                <span>Local Advisory Desk: {AGENCY_PROFILE.localPhone}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={`https://wa.me/${localWa}?text=${encodeURIComponent(
                  `Hello Savanna Estates, I would like to speak with an EARB advisor. Page: ${
                    typeof window !== 'undefined' && window.location?.href
                      ? window.location.href
                      : 'https://savannaestates.co.ke'
                  }`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Local WhatsApp Desk</span>
              </a>
              <a
                href={`https://wa.me/${diasporaWa}?text=${encodeURIComponent(
                  `Hello Savanna Diaspora Desk, I am inquiring from abroad regarding a Kenyan property. Page: ${
                    typeof window !== 'undefined' && window.location?.href
                      ? window.location.href
                      : 'https://savannaestates.co.ke'
                  }`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#141517] bg-white hover:bg-[#FAF9F6] rounded-lg transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#0F4C3A]" aria-hidden="true" />
                <span>Diaspora Desk (UK/US/UAE)</span>
              </a>
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#9BB0A3]">
                Licensed EARB Advisory Principals
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-1.5 text-xs">
                {AGENCY_PROFILE.licensedAdvisors.map((advisor) => (
                  <p key={advisor.earbNo} className="text-[#B8B4AA]">
                    <span className="font-semibold text-white">
                      {advisor.name}
                    </span>{' '}
                    · {advisor.role} ·{' '}
                    <span className="font-mono text-[#7FD1B9]">
                      {advisor.earbNo}
                    </span>
                  </p>
                ))}
              </div>
            </div>
          </div>

          {/* Right Columns: Verticals, Nodes & Dedicated Pages */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-white tracking-wide">
                Property Verticals
              </h3>
              <ul className="space-y-2 text-xs text-[#B8B4AA]">
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectVertical('house')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Houses &amp; Villas
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectVertical('apartment')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Apartments &amp; Suites
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectVertical('office')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Grade-A Offices
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectVertical('warehouse')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Warehouses &amp; Godowns
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectVertical('land')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Serviced Land &amp; Plots
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-white tracking-wide">
                Top Kenyan Nodes
              </h3>
              <ul className="space-y-2 text-xs text-[#B8B4AA]">
                {[
                  'Karen',
                  'Westlands',
                  'Mombasa Road',
                  'Tatu City',
                  'Kilimani',
                  'Runda',
                  'Upper Hill',
                  'Nyali & Diani',
                ].map((node) => (
                  <li key={node}>
                    <button
                      type="button"
                      onClick={() => onSelectLocationNode(node)}
                      className="hover:text-white transition-colors text-left"
                    >
                      {node}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 col-span-2 sm:col-span-1">
              <h3 className="text-xs font-semibold text-white tracking-wide">
                Pages &amp; Desk
              </h3>
              <ul className="space-y-2 text-xs text-[#B8B4AA]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigatePage('locations')}
                    className="hover:text-white transition-colors text-left"
                  >
                    All Locations
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigatePage('guides')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Market Guides
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigatePage('services')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Agency Services
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigatePage('reviews')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Client Reviews
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenListProperty}
                    className="text-[#7FD1B9] font-medium hover:underline text-left"
                  >
                    List Your Property
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Quiet Bottom Legal Bar */}
        <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#8E929B]">
          <p>
            © {new Date().getFullYear()} {AGENCY_PROFILE.legalName} All rights
            reserved.
          </p>
          <p>
            Regulated under Estate Agents Act (Cap 533) · {AGENCY_PROFILE.email}
          </p>
        </div>
      </div>
    </footer>
  );
};
