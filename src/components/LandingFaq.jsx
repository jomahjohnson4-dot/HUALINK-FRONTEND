import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function LandingFaq() {
  const { t } = useTranslation();
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: t('landing.faq.q1', { defaultValue: 'How do I place an order?' }),
      a: t('landing.faq.a1', { defaultValue: 'Browse the products, add items to your cart, then sign in or create an account to complete checkout.' }),
    },
    {
      q: t('landing.faq.q2', { defaultValue: 'Do I need an account?' }),
      a: t('landing.faq.a2', { defaultValue: 'You can browse products without an account. You need an account to place and track orders.' }),
    },
    {
      q: t('landing.faq.q3', { defaultValue: 'How can I track my order?' }),
      a: t('landing.faq.a3', { defaultValue: 'After placing an order, sign in and open the Orders page to see your order status.' }),
    },
    {
      q: t('landing.faq.q4', { defaultValue: 'How can I contact Hualink?' }),
      a: t('landing.faq.a4', { defaultValue: 'Use the Help Center page from the website for support and contact details.' }),
    },
  ];

  return (
    <section className="bg-[#F4F4F4] py-10 sm:py-12">
      <div className="max-w-[900px] mx-auto px-4 sm:px-6">
        <div className="text-center mb-8">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-red">
            {t('landing.faq.eyebrow', { defaultValue: 'FAQ' })}
          </span>
          <h2 className="mt-2 text-[28px] sm:text-[34px] font-black tracking-tight text-[#0A0F1F]">
            {t('landing.faq.title', { defaultValue: 'Frequently asked questions' })}
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={item.q} className="bg-white rounded-[4px] border border-gray-200">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm sm:text-base font-bold text-[#0A0F1F]">{item.q}</span>
                  <ChevronDown size={18} className={`shrink-0 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && <div className="px-5 pb-5 text-sm text-[#666] leading-relaxed">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
