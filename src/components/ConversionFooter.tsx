import React from 'react';
import { getCanonicalCurrentUrl } from '../config/siteConfig';
import { AGENCY_PROFILE } from '../data/agencyContent';
import { AppPage, DeskControlConfig, PropertyCategory } from '../types/property';
import { sanitizeWhatsappNumber } from '../utils/propertySearch';
import { PamakerLogo } from './PamakerLogo';
import { WhatsAppIcon } from './WhatsAppIcon';
import {
  FacebookIcon,
  InstagramIcon,
  ThreadsIcon,
  TikTokIcon,
} from './SocialIcons';

interface ConversionFooterProps {
  onSelectVertical: (category: PropertyCategory) => void;
  onSelectLocationNode: (nodeName: string) => void;
  onNavigatePage: (page: AppPage) => void;
  onOpenListProperty: () => void;
  currentPageUrl?: string;
  desks?: DeskControlConfig;
  enabledNodes?: string[];
}

const DEFAULT_FOOTER_NODES = [
  'Karen',
  'Old Kitisuru',
  'Nyari South',
  'Westlands',
  'Kileleshwa',
  'Kilimani',
  'Lavington',
  'Runda',
];

export const ConversionFooter: React.FC<ConversionFooterProps> = ({
  onSelectVertical,
  onSelectLocationNode,
  onNavigatePage,
  onOpenListProperty,
  currentPageUrl,
  desks,
  enabledNodes,
}) => {
  const localPhone = desks?.localPhone ?? AGENCY_PROFILE.localPhone;
  const diasporaPhone = desks?.diasporaPhone ?? AGENCY_PROFILE.diasporaPhone;
  const localWa = sanitizeWhatsappNumber(
    desks?.localWhatsapp ?? AGENCY_PROFILE.localWhatsapp
  );
  const diasporaWa = sanitizeWhatsappNumber(
    desks?.diasporaWhatsapp ?? AGENCY_PROFILE.diasporaWhatsapp
  );
  const currentUrl = currentPageUrl ?? getCanonicalCurrentUrl();
  const topNodes =
    enabledNodes && enabledNodes.length > 0
      ? DEFAULT_FOOTER_NODES.filter((n) => enabledNodes.includes(n))
      : DEFAULT_FOOTER_NODES;
  const renderedNodes =
    topNodes.length > 0
      ? topNodes
      : (enabledNodes ?? DEFAULT_FOOTER_NODES).slice(0, 8);

  return (
    <footer
      id="contact-footer"
      className="bg-[#0F3320] text-[#E7EFEA] pt-14 pb-24 md:pb-12 no-print border-t-2 border-[#C89B3C]/65"
    >
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Pamaker Brand, Positioning, Direct WhatsApp Actions & Social Links */}
          <div className="lg:col-span-5 space-y-5">
            <PamakerLogo variant="dark" showSubtitle size="lg" />

            <p className="text-sm text-[#C9D8CE] leading-relaxed max-w-md">
              {AGENCY_PROFILE.tagline}
            </p>

            <p className="text-xs font-medium text-[#D9B45B]">
              Office: {AGENCY_PROFILE.officeAddress}
            </p>

            {/* Primary & Diaspora Advisory Action Links */}
            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row flex-wrap gap-2.5 pt-1">
              <a
                href={`https://wa.me/${localWa}?text=${encodeURIComponent(
                  `Hello Pamaker Homes & Properties Kenya, I would like to schedule a viewing or speak with a property advisor. Page: ${currentUrl}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Primary Viewing & WhatsApp: ${localPhone}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] border border-[#C89B3C]/50 rounded-lg transition-colors tabular-nums"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#D9B45B] shrink-0" />
                <span>Viewing Desk · {localPhone}</span>
              </a>

              <a
                href={`https://wa.me/${diasporaWa}?text=${encodeURIComponent(
                  `Hello Pamaker Homes Investment & Diaspora Desk, I am inquiring about residential property investment opportunities in Nairobi. Page: ${currentUrl}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Investment & Diaspora Advisory: ${diasporaPhone}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F3320] bg-[#C89B3C] hover:bg-[#D9B45B] rounded-lg transition-colors tabular-nums"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#0F3320] shrink-0" />
                <span>Diaspora &amp; Investment · {diasporaPhone}</span>
              </a>
            </div>

            {/* Clean Branded Social Icon Tiles */}
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <a
                  href={AGENCY_PROFILE.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Pamaker Homes on Instagram"
                  title="Instagram · @pamaker_ke"
                  className="w-10 h-10 rounded-xl bg-[#14452B]/80 hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] text-[#E7EFEA] hover:text-white border border-[#C89B3C]/30 hover:border-transparent flex items-center justify-center transition-all"
                >
                  <InstagramIcon className="w-[18px] h-[18px]" />
                </a>
                <a
                  href={AGENCY_PROFILE.socialLinks.threads}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Pamaker Homes on Threads"
                  title="Threads · @pamaker_ke"
                  className="w-10 h-10 rounded-xl bg-[#14452B]/80 hover:bg-white text-[#E7EFEA] hover:text-[#141517] border border-[#C89B3C]/30 hover:border-white flex items-center justify-center transition-all"
                >
                  <ThreadsIcon className="w-[18px] h-[18px]" />
                </a>
                <a
                  href={AGENCY_PROFILE.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Pamaker Homes on Facebook"
                  title="Facebook · @pamakerke"
                  className="w-10 h-10 rounded-xl bg-[#14452B]/80 hover:bg-[#1877F2] text-[#E7EFEA] hover:text-white border border-[#C89B3C]/30 hover:border-transparent flex items-center justify-center transition-all"
                >
                  <FacebookIcon className="w-[18px] h-[18px]" />
                </a>
                <a
                  href={AGENCY_PROFILE.socialLinks.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Pamaker Homes on TikTok"
                  title="TikTok · @pamaker_ke"
                  className="w-10 h-10 rounded-xl bg-[#14452B]/80 hover:bg-black text-[#E7EFEA] hover:text-[#25F4EE] border border-[#C89B3C]/30 hover:border-[#FE2C55]/60 flex items-center justify-center transition-all"
                >
                  <TikTokIcon className="w-[18px] h-[18px]" />
                </a>
              </div>
              <span className="text-xs font-mono text-[#D9B45B]">
                {AGENCY_PROFILE.socialHandle}
              </span>
            </div>
          </div>

          {/* Right Columns: Property Verticals, Top Nairobi Nodes & Pages & Desk */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-[#D9B45B] tracking-wide">
                Property Verticals
              </h3>
              <ul className="space-y-2 text-xs text-[#C9D8CE]">
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectVertical('apartments')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Apartments &amp; Suites
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectVertical('penthouses')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Penthouses
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectVertical('villas')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Villas &amp; Townhouses
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectVertical('short-stay')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Airbnb &amp; Short-Stay
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectVertical('land')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Land &amp; Plots
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectVertical('offices')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Commercial &amp; Offices
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectVertical('warehouses')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Warehouses &amp; Godowns
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-[#D9B45B] tracking-wide">
                Top Nairobi Nodes
              </h3>
              <ul className="space-y-2 text-xs text-[#C9D8CE]">
                {renderedNodes.map((node) => (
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
              <h3 className="text-xs font-semibold text-[#D9B45B] tracking-wide">
                Pages &amp; Desk
              </h3>
              <ul className="space-y-2 text-xs text-[#C9D8CE]">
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
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigatePage('admin')}
                    className="text-[#9AB5A5] hover:text-white transition-colors text-left"
                  >
                    Agent Portal
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Simplified Bottom Copyright Bar */}
        <div className="pt-6 border-t border-[#C89B3C]/20 text-xs text-[#9AB5A5]">
          <p>
            © {new Date().getFullYear()} {AGENCY_PROFILE.legalName} ·{' '}
            {AGENCY_PROFILE.socialHandle} · {AGENCY_PROFILE.officeAddress}
          </p>
        </div>
      </div>
    </footer>
  );
};
