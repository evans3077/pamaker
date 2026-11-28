import React, { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { AGENCY_PROFILE } from '../data/agencyContent';
import { AppPage, PropertyCategory } from '../types/property';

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
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [interest, setInterest] = useState('Residential Purchase / Sale');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Please provide your name and phone or WhatsApp number.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  const resetForm = () => {
    setName('');
    setPhone('');
    setMessage('');
    setSubmitted(false);
    setError(null);
  };

  return (
    <footer
      id="contact-footer"
      className="bg-[#141517] text-[#E7E3D8] pt-14 pb-24 lg:pb-12"
    >
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Agency Credentials, Westlands Office & Desks */}
          <div className="lg:col-span-4 space-y-5">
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

            <p className="text-sm text-[#B8B4AA] leading-relaxed">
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
                href={`https://wa.me/${AGENCY_PROFILE.localWhatsapp}?text=${encodeURIComponent(
                  'Hello Savanna Estates, I would like to speak with an EARB advisor.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Local WhatsApp Desk</span>
              </a>
              <a
                href={`https://wa.me/${AGENCY_PROFILE.diasporaWhatsapp}?text=${encodeURIComponent(
                  'Hello Savanna Diaspora Desk, I am inquiring from abroad regarding a Kenyan property.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#141517] bg-white hover:bg-[#FAF9F6] rounded-lg transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#0F4C3A]" aria-hidden="true" />
                <span>Diaspora Desk (UK/US/UAE)</span>
              </a>
            </div>
          </div>

          {/* Center Column: Verticals, Nodes & Dedicated Pages */}
          <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-3 gap-6">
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

          {/* Right Column: Validated Quick Callback / Inquiry Mini-Form */}
          <div className="lg:col-span-4">
            <div className="p-5 bg-[#1D1F22] border border-white/10 rounded-xl">
              <h3 className="font-editorial text-xl font-semibold text-white">
                Request a Callback or Mandate Brief
              </h3>
              <p className="text-xs text-[#B8B4AA] mt-1 mb-4">
                Share your target corridor or property requirements. An EARB
                advisor replies within 15 minutes during East Africa business hours.
              </p>

              {submitted ? (
                <div className="py-6 text-center space-y-2.5">
                  <CheckCircle2
                    className="w-8 h-8 text-[#7FD1B9] mx-auto"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-semibold text-white">
                    Callback Request Received
                  </p>
                  <p className="text-xs text-[#B8B4AA]">
                    Thank you, {name}. Our advisor for {interest} will reach out
                    on {phone} shortly.
                  </p>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="mt-2 px-4 py-1.5 text-xs font-medium text-white border border-white/25 rounded-lg hover:bg-white/10"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="footer-name" className="sr-only">
                        Your Name
                      </label>
                      <input
                        id="footer-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full Name"
                        className="w-full px-3 py-2 text-xs bg-[#141517] border border-white/15 rounded-lg text-white placeholder:text-[#8E929B] focus:outline-none focus:border-[#7FD1B9]"
                      />
                    </div>
                    <div>
                      <label htmlFor="footer-phone" className="sr-only">
                        Phone or WhatsApp Number
                      </label>
                      <input
                        id="footer-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+254 7... / WhatsApp"
                        className="w-full px-3 py-2 text-xs bg-[#141517] border border-white/15 rounded-lg text-white placeholder:text-[#8E929B] focus:outline-none focus:border-[#7FD1B9]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="footer-interest" className="sr-only">
                      Inquiry Interest
                    </label>
                    <select
                      id="footer-interest"
                      value={interest}
                      onChange={(e) => setInterest(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#141517] border border-white/15 rounded-lg text-white focus:outline-none focus:border-[#7FD1B9]"
                    >
                      <option value="Residential Purchase / Sale">
                        Residential Purchase / Sale
                      </option>
                      <option value="Commercial Office Lease">
                        Commercial Office Lease
                      </option>
                      <option value="Warehouse / Industrial Godown">
                        Warehouse / Industrial Godown
                      </option>
                      <option value="Serviced Land / Plot">
                        Serviced Land / Plot
                      </option>
                      <option value="Diaspora Property Management">
                        Diaspora Property Management
                      </option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="footer-message" className="sr-only">
                      Brief requirement or message
                    </label>
                    <textarea
                      id="footer-message"
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Preferred area, sq. ft. / bedrooms, or timeline..."
                      className="w-full px-3 py-2 text-xs bg-[#141517] border border-white/15 rounded-lg text-white placeholder:text-[#8E929B] focus:outline-none focus:border-[#7FD1B9]"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs text-[#FCA5A5]">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg transition-colors"
                  >
                    Request Callback
                  </button>
                </form>
              )}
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
