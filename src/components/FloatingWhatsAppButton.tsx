import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Globe2,
  Home,
  MessageCircle,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { Property } from '../types/property';
import { sanitizeWhatsappNumber } from '../utils/propertySearch';

interface FloatingWhatsAppButtonProps {
  activeProperty?: Property | null;
}

export const FloatingWhatsAppButton: React.FC<FloatingWhatsAppButtonProps> = ({
  activeProperty = null,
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

  const primaryWa = sanitizeWhatsappNumber(SITE_CONFIG.localWhatsapp);
  const diasporaWa = sanitizeWhatsappNumber(SITE_CONFIG.diasporaWhatsapp);

  const currentUrl =
    typeof window !== 'undefined' && window.location?.href
      ? window.location.href
      : 'https://pamakerhomes.co.ke';

  const contextSuffix = activeProperty
    ? ` regarding ${activeProperty.refCode} (${activeProperty.title} in ${activeProperty.locationNode}).`
    : ' regarding Nairobi residential property opportunities.';

  const primaryHref = `https://wa.me/${primaryWa}?text=${encodeURIComponent(
    `Hello Pamaker Homes Primary Viewing Desk, I would like to inquire${contextSuffix} Page: ${currentUrl}`
  )}`;

  const diasporaHref = `https://wa.me/${diasporaWa}?text=${encodeURIComponent(
    `Hello Pamaker Homes Investment & Diaspora Desk, I would like advisory insights${contextSuffix} Page: ${currentUrl}`
  )}`;

  return (
    <div
      ref={containerRef}
      className="fixed bottom-[68px] right-4 md:bottom-6 md:right-6 z-40 flex flex-col items-end gap-2.5 no-print"
    >
      {isOpen && (
        <div
          id="floating-whatsapp-desks-panel"
          role="dialog"
          aria-label="Pamaker Homes WhatsApp Desks"
          className="w-[304px] sm:w-[332px] bg-[#FAF9F6] border border-[#E4E2DD] rounded-2xl shadow-[0_18px_42px_rgba(20,21,23,0.18)] overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#1B5E3A] text-white px-4 py-3 flex items-start justify-between gap-2 border-b border-[#C89B3C]/40">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#F2D58B]">
                {SITE_CONFIG.legalName} · {SITE_CONFIG.socialHandle}
              </p>
              <p className="text-sm font-semibold text-white mt-0.5">
                Chat Directly on WhatsApp
              </p>
              <p className="text-[11px] text-[#DCE8E0] mt-0.5">
                Replies {SITE_CONFIG.responseSlaText}
              </p>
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

          {/* Desk Quick-Links */}
          <div className="p-3 space-y-2.5">
            <a
              href={primaryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-3 p-3 bg-white hover:bg-[#F3F8F5] border border-[#E4E2DD] hover:border-[#1B5E3A]/50 rounded-xl transition-colors"
            >
              <span className="w-9 h-9 rounded-lg bg-[#1B5E3A] text-white flex items-center justify-center shrink-0 mt-0.5">
                <Home className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-[#141517] group-hover:text-[#1B5E3A] transition-colors">
                    Primary Viewing &amp; WhatsApp Desk
                  </span>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 text-[#54575F] group-hover:text-[#1B5E3A] shrink-0"
                    aria-hidden="true"
                  />
                </span>
                <span className="block text-[11px] text-[#54575F] mt-0.5">
                  Nairobi viewings, sales &amp; rentals · Zero viewing fees
                </span>
                <span className="inline-block text-xs font-mono font-semibold text-[#1B5E3A] mt-1 tabular-nums">
                  {SITE_CONFIG.localPhone}
                </span>
              </span>
            </a>

            <a
              href={diasporaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-3 p-3 bg-white hover:bg-[#FBF8EE] border border-[#E4E2DD] hover:border-[#C89B3C]/70 rounded-xl transition-colors"
            >
              <span className="w-9 h-9 rounded-lg bg-[#14452B] text-[#F2D58B] border border-[#C89B3C]/40 flex items-center justify-center shrink-0 mt-0.5">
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
                <span className="block text-[11px] text-[#54575F] mt-0.5">
                  Strategic property investment &amp; remote buyer advisory
                </span>
                <span className="inline-block text-xs font-mono font-semibold text-[#1B5E3A] mt-1 tabular-nums">
                  {SITE_CONFIG.diasporaPhone}
                </span>
              </span>
            </a>
          </div>
        </div>
      )}

      {/* Launcher Button */}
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
        className="inline-flex items-center gap-2.5 pl-3.5 pr-4 py-3 rounded-full bg-[#1B5E3A] hover:bg-[#14452B] text-white border border-[#C89B3C]/55 shadow-[0_10px_28px_rgba(20,21,23,0.22)] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3A]"
      >
        <span className="relative flex items-center justify-center w-6 h-6 rounded-full bg-[#C89B3C]/20 text-[#F2D58B]">
          {isOpen ? (
            <X className="w-4 h-4" aria-hidden="true" />
          ) : (
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
          )}
        </span>
        <span className="text-xs font-semibold tracking-wide whitespace-nowrap">
          {isOpen ? 'Close WhatsApp' : 'WhatsApp Advisors'}
        </span>
      </button>
    </div>
  );
};
