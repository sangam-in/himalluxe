import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { FAQ } from '../types';

interface FAQSectionProps {
  faqs: FAQ[];
  onOpenContact: () => void;
}

export const FAQSection: React.FC<FAQSectionProps> = ({ faqs, onOpenContact }) => {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  return (
    <section id="faqs" className="py-16 sm:py-20 lg:py-24 bg-[#FBF9F5] border-b border-[#EAE6DF]/60">
      <div className="max-w-4xl mx-auto px-5 sm:px-6 lg:px-8 space-y-9 sm:space-y-12">
        
        {/* Section Header */}
        <div className="space-y-3">
          <span className="text-[11px] tracking-[0.3em] uppercase text-[#7A8074] font-medium block">
            Information
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#1C3F30] font-normal">
            Frequently Asked Questions
          </h2>
        </div>

        {/* Minimal Accordion List */}
        <div className="divide-y divide-[#EAE6DF]/80 border-y border-[#EAE6DF]/80">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className="py-5 sm:py-6">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full text-left flex items-center justify-between gap-4 sm:gap-6 focus:outline-none group"
                >
                  <span className="font-serif text-lg sm:text-xl text-[#1C3F30] group-hover:opacity-75 transition-opacity font-normal">
                    {faq.question}
                  </span>
                  <span className="text-[#7A8074] shrink-0">
                    {isOpen ? <Minus className="w-4 h-4 stroke-[1.5]" /> : <Plus className="w-4 h-4 stroke-[1.5]" />}
                  </span>
                </button>

                {isOpen && (
                  <div className="pt-4 pr-12 text-xs sm:text-sm text-[#52574E] leading-relaxed font-light">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Quiet Contact Link */}
        <div className="pt-4 text-xs text-[#7A8074]">
          Need personalized dosage or harvest details?{' '}
          <button
            onClick={onOpenContact}
            className="text-[#1C3F30] underline underline-offset-4 hover:opacity-75 font-medium"
          >
            Contact our Patan apothecary
          </button>
        </div>

      </div>
    </section>
  );
};
