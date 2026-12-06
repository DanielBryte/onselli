'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

const faqs = [
  {
    question: 'What can I sell on Onselli?',
    answer:
      'You can sell digital downloads (PDFs, templates, audio, video, and zip packs), self-paced online courses, product bundles, and direct payment links—all managed from one workspace and storefront.',
  },
  {
    question: 'How do I get started and start earning?',
    answer:
      'Create a free Onselli account, claim your storefront link, publish your first offer with your price, and share the link with your audience. Once a buyer pays, your earnings are added to your balance.',
  },
  {
    question: 'How much does Onselli cost?',
    answer:
      'You can start on the Free plan at $0/month and only pay a small platform fee when you make a sale. Paid plans (Pro and Business) lower your per-sale fee and unlock higher limits, custom branding removal, and extra workspaces.',
  },
  {
    question: 'How and where do I receive payouts?',
    answer:
      'You can withdraw your available balance directly from your workspace Payouts page to supported bank accounts, mobile money wallets, or supported crypto wallets.',
  },
  {
    question: 'What currencies can my buyers pay in?',
    answer:
      'Onselli supports multi-currency pricing and checkout—including NGN, USD, GBP, EUR, CAD, and local African currencies—so buyers can pay easily wherever they are.',
  },
  {
    question: 'Can I collect leads and send emails from Onselli?',
    answer:
      'Yes. Every workspace includes forms to capture leads, a contact directory for your customers and subscribers, and email campaigns so you can launch and grow without stitching together extra tools.',
  },
] as const;

export default function HomeFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      className="bg-white pb-20 pt-16 max-[760px]:pb-14 max-[760px]:pt-6"
      id="faq"
      aria-labelledby="home-faq-title"
    >
      <div className="mx-auto max-w-[1440px] px-[42px] max-[960px]:px-6 max-[760px]:px-5 max-[390px]:px-[14px]">
        <div className="mx-auto max-w-[640px] text-center">
          <span className="block text-xs font-extrabold uppercase tracking-[.16em] text-brand">
            FAQ
          </span>
          <h2
            id="home-faq-title"
            className="mt-3 text-[clamp(32px,4vw,52px)] font-[650] leading-[1.04] tracking-[-.05em] text-ink"
          >
            Questions, answered.
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-muted max-[700px]:text-sm">
            Clear answers on getting started, publishing offers, pricing, and getting paid on Onselli.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-[820px] divide-y divide-[#e5e7eb] border-y border-[#e5e7eb]">
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;
            const panelId = `home-faq-panel-${index}`;
            const buttonId = `home-faq-button-${index}`;
            return (
              <div key={item.question}>
                <h3 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left sm:py-6"
                  >
                    <span className="text-[17px] font-bold leading-snug tracking-[-.02em] text-ink sm:text-[18px]">
                      {item.question}
                    </span>
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-full transition-colors ${
                        isOpen
                          ? 'bg-display text-white'
                          : 'bg-[#f3f4f6] text-ink'
                      }`}
                      aria-hidden="true"
                    >
                      {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                    </span>
                  </button>
                </h3>
                {isOpen ? (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="pb-6 pr-12 text-[15px] leading-[1.7] text-ink-secondary"
                  >
                    {item.answer}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
