import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Check } from 'lucide-react';
import { MARKET_GUIDES } from '../data/agencyContent';
import { PropertyCategory } from '../types/property';
import { FaqSection } from '../components/FaqSection';

interface GuidesPageProps {
  onSelectVertical: (category: PropertyCategory) => void;
  onBackToProperties: () => void;
}

type GuideFilter =
  | 'all'
  | 'Apartments & Short-Stay'
  | 'Villas & Penthouses'
  | 'Legal & Diaspora Advisory';

const GUIDE_TABS: { value: GuideFilter; label: string }[] = [
  { value: 'all', label: 'All Guides (3)' },
  { value: 'Apartments & Short-Stay', label: 'Apartments & Short-Stay' },
  { value: 'Villas & Penthouses', label: 'Villas & Penthouses' },
  { value: 'Legal & Diaspora Advisory', label: 'Legal & Diaspora' },
];

export const GuidesPage: React.FC<GuidesPageProps> = ({
  onSelectVertical,
  onBackToProperties,
}) => {
  const [filter, setFilter] = useState<GuideFilter>('all');

  const visibleGuides = useMemo(() => {
    if (filter === 'all') return MARKET_GUIDES;
    return MARKET_GUIDES.filter((g) => g.category === filter);
  }, [filter]);

  const mapGuideToCategory = (category: string): PropertyCategory => {
    if (category.includes('Apartments')) return 'apartments';
    if (category.includes('Villas')) return 'villas';
    return 'all';
  };

  return (
    <>
      <main
        id="main-content"
        tabIndex={-1}
        aria-label="Kenyan Market Intelligence and Rate Guides"
        className="bg-[#FAF9F6] border-b border-[#E4E2DD] py-10 lg:py-14 focus:outline-none"
      >
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6 space-y-10">
          {/* Page Header */}
          <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#E4E2DD]">
            <div className="space-y-2 max-w-3xl">
              <button
                type="button"
                onClick={onBackToProperties}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B5E3A] hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to Properties Search</span>
              </button>
              <p className="text-xs font-medium text-[#54575F]">
                Market Intelligence · 2026 Kenya Benchmarks
              </p>
              <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#141517] leading-tight">
                Kenyan Real Estate Guides, Rate Tables &amp; Due Diligence
              </h1>
              <p className="text-sm sm:text-base text-[#54575F] leading-relaxed">
                Structured Nairobi residential price benchmarks, Airbnb rental
                yields, and Ardhisasa Stamp Duty closing cost breakdowns.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter market guides by topic"
              className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F0EB] rounded-lg border border-[#E4E2DD]"
            >
              {GUIDE_TABS.map((tab) => {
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

          {/* Full Inline Browsable Dossiers & Benchmark Tables */}
          <div className="space-y-8">
            {visibleGuides.map((guide) => {
              const targetCategory = mapGuideToCategory(guide.category);
              return (
                <article
                  key={guide.id}
                  className="bg-white border border-[#E4E2DD] rounded-xl p-6 lg:p-8 space-y-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#54575F]">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#1B5E3A]">
                          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                          {guide.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Updated {guide.lastUpdated}</span>
                        <span aria-hidden="true">·</span>
                        <span>{guide.readTime}</span>
                      </div>
                      <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#141517] leading-snug">
                        {guide.title}
                      </h2>
                      <p className="text-sm text-[#54575F] leading-relaxed">
                        {guide.summary}
                      </p>
                      <p className="text-[11px] text-[#54575F] italic">
                        Methodology: {guide.methodologyNote}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Link
                        to={guide.deepLinkPath}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14452B] rounded-lg transition-colors whitespace-nowrap"
                      >
                        <span>{guide.deepLinkLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                      {targetCategory !== 'all' && (
                        <button
                          type="button"
                          onClick={() => onSelectVertical(targetCategory)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#141517] bg-[#FAF9F6] border border-[#E4E2DD] hover:bg-[#F2F0EB] rounded-lg transition-colors whitespace-nowrap"
                        >
                          <span>
                            {targetCategory === 'apartments'
                              ? 'All Apartments'
                              : 'All Villas'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Executive Answer */}
                  <div className="p-4 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg">
                    <p className="text-xs font-semibold text-[#1B5E3A] mb-1">
                      2026 Market Summary
                    </p>
                    <p className="text-sm text-[#141517] leading-relaxed">
                      {guide.directAnswer}
                    </p>
                  </div>

                  {/* Benchmark Rate Table + Key Takeaways */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-7 space-y-2">
                      <h3 className="text-sm font-semibold text-[#141517]">
                        {guide.tableTitle}
                      </h3>
                      <div className="overflow-x-auto border border-[#E4E2DD] rounded-lg">
                        <table className="w-full text-left border-collapse text-xs tabular-nums">
                          <thead className="bg-[#F2F0EB] text-[#141517]">
                            <tr>
                              {guide.tableHeaders.map((header) => (
                                <th
                                  key={header}
                                  scope="col"
                                  className="px-3.5 py-2.5 font-semibold border-b border-[#E4E2DD] whitespace-nowrap"
                                >
                                  {header}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E4E2DD]">
                            {guide.tableRows.map((row, idx) => (
                              <tr key={idx} className="bg-white">
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-3.5 py-2.5 ${
                                      cIdx === 0
                                        ? 'font-semibold text-[#141517]'
                                        : 'text-[#54575F]'
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="lg:col-span-5 space-y-2.5">
                      <h3 className="text-sm font-semibold text-[#141517]">
                        Key Transaction Takeaways
                      </h3>
                      <ul className="space-y-2.5">
                        {guide.keyTakeaways.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2 text-sm text-[#54575F]"
                          >
                            <Check
                              className="w-4 h-4 text-[#1B5E3A] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </main>
      <FaqSection pageContext="guides" />
    </>
  );
};
