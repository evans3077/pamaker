import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { KENYAN_NODES } from '../data/properties';

interface ListPropertyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ListPropertyModal: React.FC<ListPropertyModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('House / Villa');
  const [locationNode, setLocationNode] = useState<string>(KENYAN_NODES[0]);
  const [purpose, setPurpose] = useState('For Sale');
  const [askingPrice, setAskingPrice] = useState('');
  const [titleStatus, setTitleStatus] = useState('Ready Freehold / Leasehold Title');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerName.trim() || !phone.trim() || !askingPrice.trim()) {
      setError('Please complete your name, phone/WhatsApp, and target asking price or rate.');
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
      aria-label="List a Kenyan Property or Request Valuation"
    >
      <div className="fixed inset-0 bg-black/55" onClick={resetAndClose} />
      <div className="relative z-10 w-full max-w-lg bg-white rounded-xl border border-[#E4E2DD] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E4E2DD] flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#141517]">
              List Your Property / Request Valuation
            </h2>
            <p className="text-xs text-[#54575F]">
              EARB Cap 533 Mandate · Ardhisasa Screening &amp; Pro Photography
            </p>
          </div>
          <button
            type="button"
            aria-label="Close list property modal"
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
              Listing Mandate Logged
            </h3>
            <p className="text-sm text-[#54575F]">
              Thank you, {ownerName}. Our {locationNode} specialist will contact
              you on {phone} to schedule a physical inspection and title verification.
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="list-owner-name"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Owner / Developer Name
                </label>
                <input
                  id="list-owner-name"
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Samuel Karanja"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
                />
              </div>
              <div>
                <label
                  htmlFor="list-owner-phone"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Phone / WhatsApp
                </label>
                <input
                  id="list-owner-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+254 7..."
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="list-purpose"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Mandate Type
                </label>
                <select
                  id="list-purpose"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
                >
                  <option value="For Sale">For Sale</option>
                  <option value="To Rent / Lease">To Rent / Lease</option>
                  <option value="Property Management">Management</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="list-category"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Property Type
                </label>
                <select
                  id="list-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
                >
                  <option value="House / Villa">House / Villa</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Commercial Office">Commercial Office</option>
                  <option value="Warehouse / Godown">Warehouse / Godown</option>
                  <option value="Land / Plot">Land / Plot</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="list-node"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Location Node
                </label>
                <select
                  id="list-node"
                  value={locationNode}
                  onChange={(e) => setLocationNode(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
                >
                  {KENYAN_NODES.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="list-asking-price"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Target Price / Monthly Rate (KES or USD)
                </label>
                <input
                  id="list-asking-price"
                  type="text"
                  value={askingPrice}
                  onChange={(e) => setAskingPrice(e.target.value)}
                  placeholder="e.g. KES 65M or KES 45/psf"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
                />
              </div>
              <div>
                <label
                  htmlFor="list-title-status"
                  className="block text-xs font-medium text-[#141517] mb-1"
                >
                  Title / Ownership Status
                </label>
                <select
                  id="list-title-status"
                  value={titleStatus}
                  onChange={(e) => setTitleStatus(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
                >
                  <option value="Ready Freehold / Leasehold Title">
                    Ready Individual Title
                  </option>
                  <option value="Sectional Title">Sectional Title</option>
                  <option value="Off-Plan / Allotment">
                    Off-Plan / Allotment
                  </option>
                </select>
              </div>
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
              Submit Listing Inquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
