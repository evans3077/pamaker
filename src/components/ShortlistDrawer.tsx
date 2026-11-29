import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, MessageCircle, Share2, Trash2, X } from 'lucide-react';
import { AGENCY_PROFILE } from '../data/agencyContent';
import { CurrencyCode, Property } from '../types/property';
import {
  buildBatchShortlistWhatsAppUrl,
  formatPropertyPrice,
  formatSpecSummary,
} from '../utils/propertySearch';
import { useModalAccessibility } from '../utils/useModalAccessibility';

interface ShortlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  properties: Property[];
  currency: CurrencyCode;
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onSelectProperty: (property: Property) => void;
}

export const ShortlistDrawer: React.FC<ShortlistDrawerProps> = ({
  isOpen,
  onClose,
  properties,
  currency,
  onRemove,
  onClearAll,
}) => {
  const [copiedShare, setCopiedShare] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useModalAccessibility({
    isOpen,
    onClose,
    containerRef: panelRef,
  });

  useEffect(() => {
    if (!isOpen) {
      setCopiedShare(false);
      setConfirmClear(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const batchWhatsappUrl = buildBatchShortlistWhatsAppUrl(
    properties,
    currency,
    AGENCY_PROFILE.localWhatsapp
  );

  const handleCopyShareUrl = () => {
    const ids = properties.map((p) => p.id).join(',');
    const shareUrl = `${window.location.origin}/?saved=${ids}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Property Shortlist"
    >
      <div className="fixed inset-0 bg-black/45" onClick={onClose} />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col focus:outline-none"
      >
        <div className="px-5 py-4 border-b border-[#E4E2DD] flex items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#141517]">
              Saved Shortlist
            </h2>
            <p className="text-xs text-[#54575F] tabular-nums">
              {properties.length}{' '}
              {properties.length === 1 ? 'property' : 'properties'} saved
            </p>
          </div>
          <div className="flex items-center gap-2">
            {properties.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="text-xs font-medium text-[#54575F] hover:text-red-700 px-2 py-1 rounded"
              >
                Clear All
              </button>
            )}
            {properties.length > 0 && confirmClear && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="text-xs font-semibold text-white bg-red-700 hover:bg-red-800 px-2 py-1 rounded"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-xs text-[#54575F] hover:text-[#141517] px-1.5 py-1"
                >
                  Cancel
                </button>
              </div>
            )}
            <button
              type="button"
              aria-label="Close shortlist drawer"
              onClick={onClose}
              className="p-1.5 text-[#54575F] hover:text-[#141517] rounded-md"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {properties.length === 0 ? (
            <p className="text-sm text-[#54575F] text-center py-12">
              Tap the heart icon on any listing to save properties here for
              comparison or group viewings.
            </p>
          ) : (
            properties.map((p) => {
              const specs = formatSpecSummary(p).slice(0, 3);
              return (
                <div
                  key={p.id}
                  className="flex gap-3 p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
                >
                  <img
                    src={p.imageUrl}
                    alt={p.title}
                    referrerPolicy="no-referrer"
                    className="w-20 h-16 object-cover rounded shrink-0 bg-[#F2F0EB]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-mono text-[#54575F]">
                      {p.refCode} · {p.locationNode}
                    </p>
                    <Link
                      to={`/property/${p.slug}`}
                      onClick={onClose}
                      className="text-left text-xs font-semibold text-[#141517] hover:text-[#0F4C3A] line-clamp-1 block"
                    >
                      {p.title}
                    </Link>
                    <p className="text-xs font-bold text-[#0F4C3A] tabular-nums mt-0.5">
                      {formatPropertyPrice(p, currency)}
                    </p>
                    {specs.length > 0 && (
                      <p className="text-[11px] text-[#54575F] truncate mt-0.5 tabular-nums">
                        {specs.join(' · ')}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${p.title} from shortlist`}
                    onClick={() => onRemove(p.id)}
                    className="text-[#54575F] hover:text-red-700 p-1 self-start"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {properties.length > 0 && (
          <div className="p-5 border-t border-[#E4E2DD] bg-[#FAF9F6] space-y-2.5">
            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 text-xs font-semibold text-[#141517] bg-white border border-[#E4E2DD] hover:bg-[#F2F0EB] rounded-lg transition-colors"
            >
              {copiedShare ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#0F4C3A]" aria-hidden="true" />
                  <span>Shortlist Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Shareable Shortlist Link</span>
                </>
              )}
            </button>

            <a
              href={batchWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Send Shortlist via WhatsApp</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
