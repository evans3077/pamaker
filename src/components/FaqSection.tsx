import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/agencyContent';
import { AppPage } from '../types/property';
import { FAQ_PAGE_META, getFaqsForPage } from '../utils/navigation';

interface FaqSectionProps {
  pageContext: AppPage;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ pageContext }) => {
  const [showAllTopics, setShowAllTopics] = useState(false);

  const pageFaqs = useMemo(
    () => getFaqsForPage(FAQ_ITEMS, pageContext),
    [pageContext]
  );

  const visibleFaqs = showAllTopics ? FAQ_ITEMS : pageFaqs;
  const [openId, setOpenId] = useState<string>(pageFaqs[0]?.id ?? '');

  useEffect(() => {
    setShowAllTopics(false);
    setOpenId(pageFaqs[0]?.id ?? '');
  }, [pageContext, pageFaqs]);

  const meta = FAQ_PAGE_META[pageContext];

  return (
    <section
      id="faq-section"
      aria-label="Frequently Asked Questions"
      className="bg-white border-b border-[#E4E2DD] py-12 lg:py-16 scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-4 lg:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-[#1B5E3A]">{meta.eyebrow}</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#141517]">
              {meta.heading}
            </h2>
            <p className="text-sm text-[#54575F]">{meta.description}</p>
          </div>

          <div
            role="group"
            aria-label="FAQ scope toggle"
            className="inline-flex items-center p-1 bg-[#F2F0EB] rounded-lg border border-[#E4E2DD] self-start md:self-auto shrink-0"
          >
            <button
              type="button"
              aria-pressed={!showAllTopics}
              onClick={() => {
                setShowAllTopics(false);
                setOpenId(pageFaqs[0]?.id ?? '');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                !showAllTopics
                  ? 'bg-white text-[#141517] shadow-xs'
                  : 'text-[#54575F] hover:text-[#141517]'
              }`}
            >
              This Page ({pageFaqs.length})
            </button>
            <button
              type="button"
              aria-pressed={showAllTopics}
              onClick={() => {
                setShowAllTopics(true);
                setOpenId(FAQ_ITEMS[0]?.id ?? '');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                showAllTopics
                  ? 'bg-white text-[#141517] shadow-xs'
                  : 'text-[#54575F] hover:text-[#141517]'
              }`}
            >
              All Kenyan FAQs ({FAQ_ITEMS.length})
            </button>
          </div>
        </div>

        <div className="divide-y divide-[#E4E2DD] border-y border-[#E4E2DD]">
          {visibleFaqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className="py-4">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${faq.id}`}
                  onClick={() => setOpenId(isOpen ? '' : faq.id)}
                  className="w-full flex items-center justify-between gap-4 text-left py-1 group"
                >
                  <span className="text-base font-semibold text-[#141517] group-hover:text-[#1B5E3A] transition-colors">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#54575F] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#1B5E3A]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p
                    id={`faq-panel-${faq.id}`}
                    className="mt-2.5 text-sm text-[#54575F] leading-relaxed max-w-3xl"
                  >
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
