import React, { useMemo, useState } from 'react';
import { ExternalLink, Star } from 'lucide-react';
import {
  GOOGLE_REVIEW_SUMMARY,
  GOOGLE_REVIEWS,
} from '../data/agencyContent';

type ReviewFilter = 'all' | 'residential' | 'commercial' | 'diaspora';

const REVIEW_TABS: { value: ReviewFilter; label: string }[] = [
  { value: 'all', label: 'All Verified Reviews' },
  { value: 'residential', label: 'Residential' },
  { value: 'commercial', label: 'Commercial & Godowns' },
  { value: 'diaspora', label: 'Diaspora Desk' },
];

export const ReviewsSection: React.FC = () => {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const visibleReviews = useMemo(() => {
    if (filter === 'all') return GOOGLE_REVIEWS;
    return GOOGLE_REVIEWS.filter((r) => r.vertical === filter);
  }, [filter]);

  return (
    <section
      id="client-reviews"
      aria-label="Verified Google Reviews and Client Stories"
      className="bg-white border-b border-[#E4E2DD] py-14 lg:py-16 scroll-mt-16"
    >
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 space-y-8">
        {/* Header & Google Rating Attribution */}
        <div className="flex flex-wrap items-end justify-between gap-6 pb-6 border-b border-[#E4E2DD]">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#54575F]">
              <span className="inline-flex items-center gap-1 font-semibold text-[#141517]">
                <Star
                  className="w-3.5 h-3.5 fill-[#9A6B3E] text-[#9A6B3E]"
                  aria-hidden="true"
                />
                {GOOGLE_REVIEW_SUMMARY.rating} / 5.0
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {GOOGLE_REVIEW_SUMMARY.reviewCount} Verified Google Reviews
              </span>
              <span aria-hidden="true">·</span>
              <a
                href={GOOGLE_REVIEW_SUMMARY.googlePlaceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#0F4C3A] font-medium hover:underline"
              >
                <span>View on Google Maps</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#141517]">
              Trusted by Tenants, Investors &amp; Diaspora Buyers
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter client reviews by property sector"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F0EB] rounded-lg border border-[#E4E2DD]"
          >
            {REVIEW_TABS.map((tab) => {
              const active = filter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(tab.value)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#141517] shadow-xs'
                      : 'text-[#54575F] hover:text-[#141517]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Editorial Review Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleReviews.map((rev) => (
            <article
              key={rev.id}
              className="p-6 bg-[#FAF9F6] border border-[#E4E2DD] rounded-xl flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-[#54575F]">
                  <span className="font-medium text-[#0F4C3A]">
                    {rev.transactionTag}
                  </span>
                  <span className="tabular-nums">{rev.relativeTime}</span>
                </div>

                <div
                  className="flex items-center gap-0.5"
                  aria-label={`${rev.rating} out of 5 stars`}
                >
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-3.5 h-3.5 fill-[#9A6B3E] text-[#9A6B3E]"
                      aria-hidden="true"
                    />
                  ))}
                </div>

                <p className="text-sm text-[#141517] leading-relaxed">
                  “{rev.text}”
                </p>
              </div>

              <div className="pt-3 border-t border-[#E4E2DD]">
                <p className="text-xs font-semibold text-[#141517]">
                  {rev.authorName}
                </p>
                <p className="text-[11px] text-[#54575F]">
                  {rev.authorRole} · {rev.locationOrOrigin}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
