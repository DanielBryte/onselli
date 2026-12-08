import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BarChart3, CircleDollarSign, ListChecks, Rocket } from 'lucide-react';
import Header from '@/app/components/Header';
import PublicFooter from '@/app/components/PublicFooter';

export const metadata: Metadata = {
  title: 'Help & Support | Onselli',
  description: 'Guides for setting up your Onselli workspace, publishing offers, managing payouts, and growing your creator business.',
};

const categories = [
  {
    title: 'Getting started',
    description: 'Set up your workspace and publish your first offer.',
    icon: Rocket,
    iconStyle: 'bg-[#eaf4ee] text-display',
    links: [
      { label: 'Create your workspace and storefront link', href: '/#how-it-works' },
      { label: 'Publish your first digital offer', href: '/#platform' },
    ],
  },
  {
    title: 'Offers & storefront',
    description: 'Courses, digital downloads, bundles, and custom domains.',
    icon: ListChecks,
    iconStyle: 'bg-[#eef3ff] text-[#264b96]',
    links: [
      { label: 'Explore digital products, forms, and storefront tools', href: '/#platform' },
      { label: 'Connect a custom domain to your storefront', href: '/pricing' },
    ],
  },
  {
    title: 'Sales & payouts',
    description: 'Multi-currency checkout, analytics, and withdrawals.',
    icon: BarChart3,
    iconStyle: 'bg-[#fff7e8] text-[#92400e]',
    links: [
      { label: 'Supported checkout currencies (NGN, USD, GBP, EUR, CAD)', href: '/#faq' },
      { label: 'Withdraw to bank, mobile money, or crypto (USDT · USDC)', href: '/#faq' },
    ],
  },
  {
    title: 'Billing & account',
    description: 'Plans, limits, upgrades, and creator programs.',
    icon: CircleDollarSign,
    iconStyle: 'bg-[#f6effa] text-[#674383]',
    links: [
      { label: 'Compare Free, Pro, and Business plans', href: '/pricing' },
      { label: 'Join the 30-day Onselli creator challenge', href: '/challenge' },
    ],
  },
] as const;

export default function SupportPage() {
  return (
    <main className="min-h-screen bg-white text-ink">
      <Header />

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-[42px] max-[960px]:px-6 max-[760px]:px-5 max-[390px]:px-[14px]">
          <div className="mx-auto max-w-[660px] text-center">
            <span className="block text-xs font-extrabold uppercase tracking-[.16em] text-brand">
              HELP CENTRE
            </span>
            <h1 className="mt-3 text-[clamp(34px,4.4vw,56px)] font-[650] leading-[1.04] tracking-[-.05em] text-ink">
              How can we help?
            </h1>
            <p className="mt-4 text-base leading-[1.7] text-muted max-[700px]:text-sm">
              Guides for setting up your Onselli workspace, publishing offers, and managing your payouts.
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-[1040px] grid-cols-1 gap-5 md:grid-cols-2">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <article
                  key={category.title}
                  className="flex flex-col rounded-2xl border border-[#e5e7eb] bg-white p-6 sm:p-7"
                >
                  <span
                    className={`grid size-10 place-items-center rounded-xl ${category.iconStyle}`}
                    aria-hidden="true"
                  >
                    <Icon size={18} />
                  </span>

                  <h2 className="mt-5 text-[20px] font-bold tracking-[-.025em] text-ink">
                    {category.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-[1.6] text-muted">
                    {category.description}
                  </p>

                  <div className="mt-5 divide-y divide-[#eef0ef] border-t border-[#eef0ef]">
                    {category.links.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        className="group flex items-center justify-between gap-4 py-3.5 text-sm font-semibold text-ink transition-colors hover:text-display"
                      >
                        <span>{item.label}</span>
                        <ArrowRight
                          size={15}
                          className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-display"
                        />
                      </Link>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mx-auto mt-6 flex max-w-[1040px] flex-wrap items-center justify-between gap-5 rounded-2xl border border-[#e5e7eb] bg-[#f9fafb] p-6 sm:px-8 sm:py-7">
            <div>
              <h2 className="m-0 text-lg font-bold tracking-[-.02em] text-ink">Still stuck?</h2>
              <p className="mb-0 mt-1 text-sm text-muted">
                Our support team reads every message and usually replies within a few hours.
              </p>
            </div>

            <Link
              href="/contact"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-display px-6 text-sm font-extrabold text-white transition hover:bg-brand"
            >
              Contact support
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </main>
  );
}
