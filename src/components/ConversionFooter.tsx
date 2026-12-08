import React from 'react';
import {
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { AGENCY_PROFILE } from '../data/agencyContent';
import { AppPage, PropertyCategory } from '../types/property';
import { sanitizeWhatsappNumber } from '../utils/propertySearch';
import { PamakerLogo } from './PamakerLogo';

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
  const currentUrl =
    typeof window !== 'undefined' && window.location?.href
      ? window.location.href
      : 'https://pamakerhomes.co.ke';

  return (
    <footer
      id="contact-footer"
      className="bg-[#141517] text-[#E7E3D8] pt-14 pb-24 md:pb-12 no-print border-t border-[#C89B3C]/25"
    >
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Pamaker Homes Identity, Contact Desks & Social Channels */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <PamakerLogo variant="dark" showSubtitle size="lg" />
              <p className="text-xs text-[#D9B45B] mt-2.5 inline-flex items-start gap-1.5 leading-relaxed">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#C89B3C]" aria-hidden="true" />
                <span>{AGENCY_PROFILE.credentialsBadge}</span>
              </p>
            </div>

            <p className="text-sm text-[#B8B4AA] leading-relaxed max-w-md">
              {AGENCY_PROFILE.tagline}
            </p>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-2">
                <MapPin
                  className="w-4 h-4 text-[#C89B3C] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-white font-medium">
                    {AGENCY_PROFILE.officeAddress} · {AGENCY_PROFILE.socialHandle}
                  </p>
                  <p className="text-[#9BB0A3] mt-0.5">
                    {AGENCY_PROFILE.policyBadge}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#C89B3C] shrink-0" aria-hidden="true" />
                <span>
                  Primary Viewing &amp; WhatsApp Desk:{' '}
                  <a
                    href={`tel:+${localWa}`}
                    className="text-white font-semibold hover:text-[#D9B45B] transition-colors tabular-nums"
                  >
                    {AGENCY_PROFILE.localPhone}
                  </a>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#C89B3C] shrink-0" aria-hidden="true" />
                <span>
                  Investment &amp; Diaspora Desk:{' '}
                  <a
                    href={`tel:+${diasporaWa}`}
                    className="text-white font-semibold hover:text-[#D9B45B] transition-colors tabular-nums"
                  >
                    {AGENCY_PROFILE.diasporaPhone}
                  </a>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={`https://wa.me/${localWa}?text=${encodeURIComponent(
                  `Hello Pamaker Homes & Properties Kenya, I would like to schedule a viewing or speak with a property advisor. Page: ${currentUrl}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp Viewing Desk ({AGENCY_PROFILE.localPhone})</span>
              </a>
              <a
                href={`https://wa.me/${diasporaWa}?text=${encodeURIComponent(
                  `Hello Pamaker Homes Investment & Diaspora Desk, I am inquiring about residential property investment opportunities in Nairobi. Page: ${currentUrl}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#141517] bg-[#FAF9F6] hover:bg-white border border-[#C89B3C]/60 rounded-lg transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#1B5E3A]" aria-hidden="true" />
                <span>Investment &amp; Diaspora ({AGENCY_PROFILE.diasporaPhone})</span>
              </a>
            </div>

            {/* Social Media Channels */}
            <div className="pt-3 border-t border-white/10 space-y-2.5">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#D9B45B]">
                Connect With Pamaker Homes ({AGENCY_PROFILE.socialHandle})
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={AGENCY_PROFILE.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Pamaker Homes on Instagram"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E7E3D8] bg-white/5 hover:bg-[#1B5E3A] hover:text-white border border-white/15 rounded-lg transition-colors"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <span>Instagram</span>
                </a>
                <a
                  href={AGENCY_PROFILE.socialLinks.threads}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Pamaker Homes on Threads"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E7E3D8] bg-white/5 hover:bg-[#1B5E3A] hover:text-white border border-white/15 rounded-lg transition-colors"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M19 12a7 7 0 1 0-3.2 5.9" />
                    <path d="M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z" />
                    <path d="M15.5 12v1.5a2.5 2.5 0 0 0 5 0V12" />
                  </svg>
                  <span>Threads</span>
                </a>
                <a
                  href={AGENCY_PROFILE.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Pamaker Homes on Facebook"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E7E3D8] bg-white/5 hover:bg-[#1B5E3A] hover:text-white border border-white/15 rounded-lg transition-colors"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                  <span>Facebook</span>
                </a>
                <a
                  href={AGENCY_PROFILE.socialLinks.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Pamaker Homes on TikTok"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E7E3D8] bg-white/5 hover:bg-[#1B5E3A] hover:text-white border border-white/15 rounded-lg transition-colors"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                  </svg>
                  <span>TikTok</span>
                </a>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#9BB0A3]">
                Pamaker Homes Advisory Desks
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 text-xs">
                {AGENCY_PROFILE.advisoryDesks.map((desk) => (
                  <p key={desk.phone} className="text-[#B8B4AA]">
                    <span className="font-semibold text-white">
                      {desk.title}
                    </span>{' '}
                    · {desk.focus} ·{' '}
                    <span className="font-mono text-[#D9B45B]">
                      {desk.phone}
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
                    className="text-[#D9B45B] font-medium hover:underline text-left"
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
            © {new Date().getFullYear()} {AGENCY_PROFILE.legalName}. All rights
            reserved.
          </p>
          <p>
            {AGENCY_PROFILE.socialHandle} · {AGENCY_PROFILE.officeAddress} · {AGENCY_PROFILE.localPhone}
          </p>
        </div>
      </div>
    </footer>
  );
};
