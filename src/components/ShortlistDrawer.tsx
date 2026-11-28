import React from 'react';
import { MessageCircle, Trash2, X } from 'lucide-react';
import { CurrencyCode, Property } from '../types/property';
import { formatPropertyPrice } from '../utils/propertySearch';

interface ShortlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  properties: Property[];
  currency: CurrencyCode;
  onRemove: (id: string) => void;
  onSelectProperty: (property: Property) => void;
}

export const ShortlistDrawer: React.FC<ShortlistDrawerProps> = ({
  isOpen,
  onClose,
  properties,
  currency,
  onRemove,
  onSelectProperty,
}) => {
  if (!isOpen) return null;

  const shortlistWhatsAppText = encodeURIComponent(
    `Hello Savanna Estates, I saved these properties and would like to arrange viewings:\n${properties
      .map((p) => `- ${p.title} (${p.refCode})`)
      .join('\n')}`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Property Shortlist"
    >
      <div className="fixed inset-0 bg-black/45" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        <div className="px-5 py-4 border-b border-[#E4E2DD] flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#141517]">
              Saved Shortlist
            </h2>
            <p className="text-xs text-[#54575F] tabular-nums">
              {properties.length}{' '}
              {properties.length === 1 ? 'property' : 'properties'} saved
            </p>
          </div>
          <button
            type="button"
            aria-label="Close shortlist drawer"
            onClick={onClose}
            className="p-1.5 text-[#54575F] hover:text-[#141517] rounded-md"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {properties.length === 0 ? (
            <p className="text-sm text-[#54575F] text-center py-12">
              Tap the heart icon on any listing to save properties here for
              comparison or group viewings.
            </p>
          ) : (
            properties.map((p) => (
              <div
                key={p.id}
                className="flex gap-3 p-3 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg"
              >
                <img
                  src={p.imageUrl}
                  alt={p.title}
                  referrerPolicy="no-referrer"
                  className="w-20 h-16 object-cover rounded shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-mono text-[#54575F]">
                    {p.refCode} · {p.locationNode}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProperty(p);
                    }}
                    className="text-left text-xs font-semibold text-[#141517] hover:text-[#0F4C3A] line-clamp-1"
                  >
                    {p.title}
                  </button>
                  <p className="text-xs font-bold text-[#0F4C3A] tabular-nums mt-0.5">
                    {formatPropertyPrice(p, currency)}
                  </p>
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
            ))
          )}
        </div>

        {properties.length > 0 && (
          <div className="p-5 border-t border-[#E4E2DD] bg-[#FAF9F6]">
            <a
              href={`https://wa.me/254712345678?text=${shortlistWhatsAppText}`}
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
