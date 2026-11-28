import React, { useState } from 'react';
import { ArrowRight, BookOpen, Check, X } from 'lucide-react';
import { MARKET_GUIDES } from '../data/agencyContent';
import { MarketGuide } from '../types/property';

export const MarketGuidesSection: React.FC = () => {
  const [selectedGuide, setSelectedGuide] = useState<MarketGuide | null>(null);

  return (
    <section
      id="market-guides"
      aria-label="Kenyan Market Intelligence and Rate Guides"
      className="bg-[#FAF9F6] border-b border-[#E4E2DD] py-14 lg:py-16 scroll-mt-16"
    >
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-[#54575F]">
              Market Intelligence · 2026 Kenya Benchmarks
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#141517]">
              Guides, Rate Tables &amp; Due Diligence Playbooks
            </h2>
          </div>
          <p className="text-xs text-[#54575F]">
            Transparent Kenyan transaction data covering VAT, service charges &amp; Stamp Duty.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {MARKET_GUIDES.map((guide) => (
            <article
              key={guide.id}
              className="p-6 bg-white border border-[#E4E2DD] rounded-xl flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-[#54575F]">
                  <span className="font-medium text-[#0F4C3A]">
                    {guide.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{guide.publishedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span>{guide.readTime}</span>
                </div>

                <h3 className="font-editorial text-2xl font-semibold text-[#141517] leading-snug">
                  <button
                    type="button"
                    onClick={() => setSelectedGuide(guide)}
                    className="text-left hover:text-[#0F4C3A] transition-colors"
                  >
                    {guide.title}
                  </button>
                </h3>

                <p className="text-sm text-[#54575F] leading-relaxed">
                  {guide.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E4E2DD] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setSelectedGuide(guide)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141517] hover:text-[#0F4C3A] transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#0F4C3A]" aria-hidden="true" />
                  <span>Read Guide &amp; Rate Table</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Guide Reader Modal with Structured Benchmark Table */}
      {selectedGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedGuide.title}
        >
          <div
            className="fixed inset-0 bg-black/55"
            onClick={() => setSelectedGuide(null)}
          />
          <div className="relative z-10 w-full max-w-3xl bg-white rounded-xl border border-[#E4E2DD] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E4E2DD] flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#54575F]">
                  {selectedGuide.category} · {selectedGuide.publishedAt} ·{' '}
                  {selectedGuide.readTime}
                </p>
                <h3 className="font-editorial text-2xl font-semibold text-[#141517] mt-1">
                  {selectedGuide.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close market guide"
                onClick={() => setSelectedGuide(null)}
                className="p-1.5 text-[#54575F] hover:text-[#141517] rounded-md"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <div className="p-4 bg-[#FAF9F6] border border-[#E4E2DD] rounded-lg">
                <p className="text-xs font-semibold text-[#0F4C3A] mb-1">
                  Executive Summary
                </p>
                <p className="text-sm text-[#141517] leading-relaxed">
                  {selectedGuide.directAnswer}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-[#141517]">
                  {selectedGuide.tableTitle}
                </h4>
                <div className="overflow-x-auto border border-[#E4E2DD] rounded-lg">
                  <table className="w-full text-left border-collapse text-xs tabular-nums">
                    <thead className="bg-[#F2F0EB] text-[#141517]">
                      <tr>
                        {selectedGuide.tableHeaders.map((header) => (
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
                      {selectedGuide.tableRows.map((row, idx) => (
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

              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-[#141517]">
                  Key Kenyan Market Takeaways
                </h4>
                <ul className="space-y-2">
                  {selectedGuide.keyTakeaways.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-sm text-[#54575F]"
                    >
                      <Check
                        className="w-4 h-4 text-[#0F4C3A] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-6 py-3.5 bg-[#FAF9F6] border-t border-[#E4E2DD] flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedGuide(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0F4C3A] hover:bg-[#0B3A2C] rounded-lg"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
