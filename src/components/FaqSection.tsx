import React, { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/agencyContent';
import { FaqItem } from '../types/property';

const FAQ_CATEGORIES: { value: FaqItem['category']; label: string }[] = [
  { value: 'buying', label: 'Buying & Title Deeds' },
  { value: 'renting', label: 'Renting' },
  { value: 'commercial', label: 'Offices & Warehouses' },
  { value: 'diaspora', label: 'Diaspora Buyers' },
];

export const FaqSection: React.FC = () => {
  const [activeCategory, setActiveCategory] =
    useState<FaqItem['category']>('buying');
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  const visibleFaqs = useMemo(
    () => FAQ_ITEMS.filter((f) => f.category === activeCategory),
    [activeCategory]
  );

  const handleCategoryChange = (cat: FaqItem['category']) => {
    setActiveCategory(cat);
    const first = FAQ_ITEMS.find((f) => f.category === cat);
    if (first) setOpenId(first.id);
  };

  return (
    <section
      id="faq-section"
      aria-label="Frequently Asked Questions"
      className="bg-white border-b border-[#E4E2DD] py-14 lg:py-16 scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-4 lg:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#54575F]">
              Kenyan Real Estate Answers
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#141517]">
              Frequently Asked Questions
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="FAQ topic filter"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F0EB] rounded-lg border border-[#E4E2DD]"
          >
            {FAQ_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(cat.value)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#141517] shadow-xs'
                      : 'text-[#54575F] hover:text-[#141517]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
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
                  onClick={() => setOpenId(isOpen ? '' : faq.id)}
                  className="w-full flex items-center justify-between gap-4 text-left py-1 group"
                >
                  <span className="text-base font-semibold text-[#141517] group-hover:text-[#0F4C3A] transition-colors">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#54575F] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#0F4C3A]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-sm text-[#54575F] leading-relaxed max-w-3xl">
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
