import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Globe2, Home, X } from 'lucide-react';
import { getCanonicalCurrentUrl, SITE_CONFIG } from '../config/siteConfig';
import { DeskControlConfig, Property } from '../types/property';
import { sanitizeWhatsappNumber } from '../utils/propertySearch';
import { WhatsAppIcon } from './WhatsAppIcon';

interface FloatingWhatsAppButtonProps {
  activeProperty?: Property | null;
  currentPageUrl?: string;
  hideOnMobile?: boolean;
  hasBottomBar?: boolean;
  desks?: DeskControlConfig;
}

export const FloatingWhatsAppButton: React.FC<FloatingWhatsAppButtonProps> = ({
  activeProperty = null,
  currentPageUrl,
  hideOnMobile = false,
  hasBottomBar = false,
  desks,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setIsOpen(false);
        requestAnimationFrame(() => toggleBtnRef.current?.focus());
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen]);

  const localPhone = desks?.localPhone ?? SITE_CONFIG.localPhone;
  const diasporaPhone = desks?.diasporaPhone ?? SITE_CONFIG.diasporaPhone;
  const primaryWa = sanitizeWhatsappNumber(
    desks?.localWhatsapp ?? SITE_CONFIG.localWhatsapp
  );
  const diasporaWa = sanitizeWhatsappNumber(
    desks?.diasporaWhatsapp ?? SITE_CONFIG.diasporaWhatsapp
  );
  const slaMinutes =
    desks?.responseSlaMinutes ?? SITE_CONFIG.responseSlaMinutes;

  const currentUrl = currentPageUrl ?? getCanonicalCurrentUrl();

  const contextSuffix = activeProperty
    ? ` regarding ${activeProperty.refCode} (${activeProperty.title} in ${activeProperty.locationNode}).`
    : ' regarding Nairobi residential property opportunities.';

  const primaryHref = `https://wa.me/${primaryWa}?text=${encodeURIComponent(
    `Hello Pamaker Homes Primary Viewing Desk, I would like to inquire${contextSuffix} Page: ${currentUrl}`
  )}`;

  const diasporaHref = `https://wa.me/${diasporaWa}?text=${encodeURIComponent(
    `Hello Pamaker Homes Investment & Diaspora Desk, I would like advisory insights${contextSuffix} Page: ${currentUrl}`
  )}`;

  const visibilityClass =
    hideOnMobile || Boolean(activeProperty)
      ? 'hidden lg:flex'
      : hasBottomBar
      ? 'hidden md:flex'
      : 'flex';

  return (
    <div
      ref={containerRef}
      className={`fixed bottom-4 right-3 md:bottom-6 md:right-6 z-40 flex-col items-end gap-2.5 no-print ${visibilityClass}`}
    >
      {isOpen && (
        <div
          id="floating-whatsapp-desks-panel"
          role="dialog"
          aria-label="Pamaker Homes WhatsApp Desks"
          className="w-[292px] sm:w-[316px] bg-[#FAF9F6] border border-[#E4E2DD] rounded-2xl shadow-[0_18px_42px_rgba(20,21,23,0.18)] overflow-hidden"
        >
          {/* Compact Header */}
          <div className="bg-[#14452B] text-white px-4 py-3 flex items-center justify-between gap-2 border-b border-[#C89B3C]/50">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[#1B5E3A] text-[#D9B45B] border border-[#C89B3C] flex items-center justify-center shrink-0 shadow-xs">
                <WhatsAppIcon className="w-4 h-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white leading-tight">
                  Chat on WhatsApp
                </p>
                <p className="text-[11px] text-[#D9E7DF] mt-0.5">
                  Typically replies in ~{slaMinutes} mins
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                requestAnimationFrame(() => toggleBtnRef.current?.focus());
              }}
              aria-label="Close WhatsApp desks menu"
              className="p-1 text-white/80 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Concise Desk Quick-Links */}
          <div className="p-2.5 space-y-2">
            <a
              href={primaryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 p-2.5 bg-white hover:bg-[#F3F8F5] border border-[#E4E2DD] hover:border-[#1B5E3A]/50 rounded-xl transition-colors"
            >
              <span className="w-9 h-9 rounded-lg bg-[#1B5E3A] text-white flex items-center justify-center shrink-0">
                <Home className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-[#141517] group-hover:text-[#1B5E3A] transition-colors">
                    Primary Viewing Desk
                  </span>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 text-[#54575F] group-hover:text-[#1B5E3A] shrink-0"
                    aria-hidden="true"
                  />
                </span>
                <span className="block text-[11px] text-[#54575F]">
                  Viewings, sales &amp; rentals
                </span>
                <span className="block text-xs font-mono font-semibold text-[#1B5E3A] mt-0.5 tabular-nums">
                  {localPhone}
                </span>
              </span>
            </a>

            <a
              href={diasporaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 p-2.5 bg-white hover:bg-[#FBF8EE] border border-[#E4E2DD] hover:border-[#C89B3C]/70 rounded-xl transition-colors"
            >
              <span className="w-9 h-9 rounded-lg bg-[#14452B] text-[#F2D58B] border border-[#C89B3C]/40 flex items-center justify-center shrink-0">
                <Globe2 className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-[#141517] group-hover:text-[#1B5E3A] transition-colors">
                    Investment &amp; Diaspora Desk
                  </span>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 text-[#54575F] group-hover:text-[#1B5E3A] shrink-0"
                    aria-hidden="true"
                  />
                </span>
                <span className="block text-[11px] text-[#54575F]">
                  Remote buyers &amp; investment advisory
                </span>
                <span className="block text-xs font-mono font-semibold text-[#1B5E3A] mt-0.5 tabular-nums">
                  {diasporaPhone}
                </span>
              </span>
            </a>
          </div>
        </div>
      )}

      {/* Icon-Only Circular Floating Launcher in Pamaker Crest Colors */}
      <button
        ref={toggleBtnRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="floating-whatsapp-desks-panel"
        aria-label={
          isOpen
            ? 'Close Pamaker WhatsApp advisory desks'
            : 'Open Pamaker WhatsApp advisory desks'
        }
        className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#14452B] hover:bg-[#1B5E3A] text-white border-2 border-[#C89B3C] shadow-[0_10px_28px_rgba(20,69,43,0.38)] flex items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3A] cursor-pointer"
      >
        {!isOpen && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#25D366] border-2 border-[#FAF9F6]"
          />
        )}
        {isOpen ? (
          <X className="w-6 h-6 text-[#D9B45B]" aria-hidden="true" />
        ) : (
          <WhatsAppIcon className="w-7 h-7 text-white" />
        )}
      </button>
    </div>
  );
};
