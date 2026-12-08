import type { Metadata } from 'next';
import Header from '@/app/components/Header';
import PublicFooter from '@/app/components/PublicFooter';

export const metadata: Metadata = {
  title: 'Changelog | Onselli',
  description: 'New features, improvements, and fixes shipped on Onselli.',
};

type ReleaseType = 'NEW' | 'IMPROVED' | 'FIXED';

type Release = {
  date: string;
  version: string;
  type: ReleaseType;
  title: string;
  summary: string;
  steps?: string[];
};

const releases: Release[] = [
  {
    date: 'Dec 7, 2026',
    version: 'v2.4.0',
    type: 'NEW',
    title: 'Cryptocurrency payouts with USDT & USDC',
    summary:
      'Creators can now withdraw settled earnings directly to supported USDT (TRC20, BEP20, ERC20, SOL) and USDC (ERC20, BEP20, SOL, BASE) wallets alongside bank accounts and mobile money.',
    steps: [
      'Open Wallet & Payouts in your workspace.',
      'Select Payout methods and add a verified crypto wallet.',
      'Withdraw available funds anytime.',
    ],
  },
  {
    date: 'Nov 24, 2026',
    version: 'v2.3.2',
    type: 'IMPROVED',
    title: 'Multi-currency storefront catalog & buyer switcher',
    summary:
      'Buyers can switch between NGN and USD directly from your storefront header, filtering offers cleanly with live currency formatting.',
  },
  {
    date: 'Nov 10, 2026',
    version: 'v2.3.0',
    type: 'NEW',
    title: 'Forms & lead inbox templates',
    summary:
      'Launch contact, lead capture, service request, event registration, and feedback forms from ready-to-use templates. Every response automatically syncs to your Contacts directory.',
  },
  {
    date: 'Oct 28, 2026',
    version: 'v2.2.1',
    type: 'FIXED',
    title: 'Instant access unlock on bundle checkouts',
    summary:
      'Fixed an edge case where multi-product bundles took a few extra seconds to appear in the buyer learning library after payment confirmation.',
  },
  {
    date: 'Oct 14, 2026',
    version: 'v2.2.0',
    type: 'IMPROVED',
    title: 'Faster sales analytics & CSV exports',
    summary:
      'Daily sales charts and order tables now load faster across large storefronts, with one-click CSV exports for orders and contacts.',
  },
];

const badgeClass: Record<ReleaseType, string> = {
  NEW: 'bg-[#eaf4ee] text-display',
  IMPROVED: 'bg-[#eef3ff] text-[#264b96]',
  FIXED: 'bg-[#fff7e8] text-[#92400e]',
};

export default function ChangelogPage() {
  return (
    <main className="min-h-screen bg-white text-ink">
      <Header />

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-[42px] max-[960px]:px-6 max-[760px]:px-5 max-[390px]:px-[14px]">
          <div className="mx-auto max-w-[660px] text-center">
            <span className="block text-xs font-extrabold uppercase tracking-[.16em] text-brand">
              CHANGELOG
            </span>
            <h1 className="mt-3 text-[clamp(34px,4.4vw,56px)] font-[650] leading-[1.04] tracking-[-.05em] text-ink">
              What’s new in Onselli
            </h1>
            <p className="mt-4 text-base leading-[1.7] text-muted max-[700px]:text-sm">
              New features, improvements, and fixes we ship for creators.
            </p>
          </div>

          <div className="mx-auto mt-14 max-w-[860px] divide-y divide-[#e5e7eb] border-y border-[#e5e7eb]">
            {releases.map((release) => (
              <article
                key={release.version}
                className="grid grid-cols-1 gap-4 py-8 md:grid-cols-[180px_minmax(0,1fr)] md:gap-8 sm:py-10"
              >
                <div className="flex items-baseline gap-3 md:block">
                  <time className="block text-sm font-semibold text-ink">{release.date}</time>
                  <span className="mt-1 block text-xs font-medium text-muted">{release.version}</span>
                </div>

                <div>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[.08em] ${badgeClass[release.type]}`}
                  >
                    {release.type}
                  </span>

                  <h2 className="mt-3 text-[20px] font-bold tracking-[-.025em] text-ink sm:text-[22px]">
                    {release.title}
                  </h2>

                  <p className="mt-2.5 text-[15px] leading-[1.7] text-ink-secondary">
                    {release.summary}
                  </p>

                  {release.steps ? (
                    <ol className="mt-4 grid gap-1.5 pl-5 text-sm leading-[1.6] text-muted">
                      {release.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <PublicFooter />
    </main>
  );
}
