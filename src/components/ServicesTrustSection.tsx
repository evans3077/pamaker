import React from 'react';
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react';
import {
  AGENCY_PROFILE,
  AGENCY_PROOF_METRICS,
  AGENCY_SERVICES,
} from '../data/agencyContent';

interface ServicesTrustSectionProps {
  onOpenListProperty: () => void;
  onOpenBooking: () => void;
  onBackToProperties: () => void;
}

export const ServicesTrustSection: React.FC<ServicesTrustSectionProps> = ({
  onOpenListProperty,
  onOpenBooking,
  onBackToProperties,
}) => {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      aria-label="Agency Services and Kenyan Verification Standards"
      className="bg-[#FAF9F6] border-b border-[#E4E2DD] py-10 lg:py-14 focus:outline-none"
    >
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 space-y-10">
        {/* Top Row: Editorial Claim + Quantitative Proof Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-6 border-b border-[#E4E2DD]">
          <div className="lg:col-span-6 space-y-3">
            <button
              type="button"
              onClick={onBackToProperties}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B5E3A] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Properties Search</span>
            </button>
            <p className="flex items-center gap-2 text-xs font-medium text-[#1B5E3A]">
              <ShieldCheck className="w-4 h-4 shrink-0 text-[#C89B3C]" aria-hidden="true" />
              <span>
                {AGENCY_PROFILE.credentialsBadge}
              </span>
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#141517] leading-tight">
              Advisory Built for Kenyan Real Estate Reality.
            </h1>
            <p className="text-sm sm:text-base text-[#54575F] leading-relaxed max-w-2xl">
              From Ardhisasa title searches and residential Stamp Duty &amp;
              yield modeling to live video walkthroughs for diaspora buyers,
              every mandate runs on documented due diligence.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {AGENCY_PROOF_METRICS.map((metric) => (
              <div
                key={metric.label}
                className="p-4 bg-white border border-[#E4E2DD] rounded-xl flex flex-col justify-between gap-2"
              >
                <div>
                  <p className="font-sans text-xl sm:text-2xl font-bold tracking-tight text-[#1B5E3A] tabular-nums leading-tight">
                    {metric.value}
                  </p>
                  <p className="text-[11px] font-mono text-[#9A7222] mt-1">
                    {metric.unit}
                  </p>
                </div>
                <p className="text-xs text-[#54575F] leading-snug">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 4 Numbered Capabilities */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {AGENCY_SERVICES.map((service) => (
            <article
              key={service.number}
              className="p-6 bg-white border border-[#E4E2DD] rounded-xl flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#54575F]">
                  <span className="text-[#1B5E3A] font-semibold">
                    {service.number}.
                  </span>
                  <span>{service.outcomeStat}</span>
                </div>
                <h3 className="font-editorial text-2xl font-semibold text-[#141517]">
                  {service.title}
                </h3>
                <p className="text-sm text-[#54575F] leading-relaxed">
                  {service.summary}
                </p>
                <ul className="space-y-1.5 pt-1">
                  {service.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-[#141517]"
                    >
                      <Check
                        className="w-3.5 h-3.5 text-[#1B5E3A] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-[#E4E2DD] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={
                    service.ctaKind === 'list'
                      ? onOpenListProperty
                      : onOpenBooking
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1B5E3A] bg-[#FAF9F6] border border-[#E4E2DD] hover:border-[#1B5E3A] hover:bg-[#F2F0EB] rounded-lg transition-colors"
                >
                  <span>{service.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Clean Action Banner */}
        <div className="p-6 bg-[#141517] text-white rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1 max-w-2xl">
            <h3 className="font-editorial text-2xl font-semibold text-white">
              Selling, Letting, or Seeking Diaspora Advisory?
            </h3>
            <p className="text-sm text-[#E7E3D8]">
              Submit your property details for a strategic valuation and
              same-week architectural photography across Nairobi&apos;s premier
              neighborhoods and satellite estates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenListProperty}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#141517] bg-white hover:bg-[#FAF9F6] rounded-lg transition-colors whitespace-nowrap"
            >
              <span>List Your Property</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenBooking}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white border border-white/25 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap"
            >
              <span>Book Diaspora Call</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
