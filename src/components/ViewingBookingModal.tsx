import React, { useState } from 'react';
import { CheckCircle2, MapPin, Video, X } from 'lucide-react';
import { Property } from '../types/property';

interface ViewingBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: Property | null;
}

export const ViewingBookingModal: React.FC<ViewingBookingModalProps> = ({
  isOpen,
  onClose,
  property,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [tourMode, setTourMode] = useState<'in_person' | 'live_video'>(
    'in_person'
  );
  const [preferredDate, setPreferredDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !email.trim() || !preferredDate) {
      setError('Please complete your name, phone, email, and preferred date.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Schedule a Property Viewing"
    >
      <div className="fixed inset-0 bg-black/50" onClick={resetAndClose} />
      <div className="relative z-10 w-full max-w-md bg-white rounded-xl border border-[#E4E2DD] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E4E2DD] flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#141517]">
              Schedule a Viewing
            </h2>
            <p className="text-xs text-[#54575F]">
              {property
                ? `${property.refCode} · ${property.locationNode}`
                : 'EARB Registered · Zero Viewing Fees'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close viewing booking modal"
            onClick={resetAndClose}
            className="p-1 text-[#54575F] hover:text-[#141517]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-3">
            <CheckCircle2
              className="w-10 h-10 text-[#0F4C3A] mx-auto"
              aria-hidden="true"
            />
            <h3 className="text-base font-semibold text-[#141517]">
              Viewing Request Confirmed
            </h3>
            <p className="text-sm text-[#54575F]">
              {tourMode === 'in_person'
                ? 'Our agent will send the exact Google Maps gate pin and meeting instructions via WhatsApp shortly.'
                : 'A live WhatsApp/Zoom walkthrough link will be shared for your scheduled time slot.'}
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-2 px-5 py-2 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {/* Tour Mode Selector */}
            <div>
              <span className="block text-xs font-semibold text-[#141517] mb-1.5">
                Viewing Format
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={tourMode === 'in_person'}
                  onClick={() => setTourMode('in_person')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-lg border ${
                    tourMode === 'in_person'
                      ? 'bg-[#0F4C3A] text-white border-[#0F4C3A]'
                      : 'bg-[#FAF9F6] text-[#141517] border-[#E4E2DD]'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>In-Person Visit</span>
                </button>
                <button
                  type="button"
                  aria-pressed={tourMode === 'live_video'}
                  onClick={() => setTourMode('live_video')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-lg border ${
                    tourMode === 'live_video'
                      ? 'bg-[#0F4C3A] text-white border-[#0F4C3A]'
                      : 'bg-[#FAF9F6] text-[#141517] border-[#E4E2DD]'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Live Video (Diaspora)</span>
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-name"
                className="block text-xs font-medium text-[#141517] mb-1"
              >
                Full Name
              </label>
              <input
                id="booking-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Grace Mwangi"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="booking-phone"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Phone / WhatsApp
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+254 7..."
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
                />
              </div>
              <div>
                <label
                  htmlFor="booking-date"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Preferred Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-email"
                className="block text-xs font-medium text-[#141517] mb-1"
              >
                Email Address
              </label>
              <input
                id="booking-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.co.ke"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs text-red-700 font-medium">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg transition-colors"
            >
              Confirm Viewing Request
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
