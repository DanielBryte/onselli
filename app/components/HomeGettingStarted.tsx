import Link from 'next/link';
import { ArrowRight, BookOpen, Check, Link2, Receipt, Store, Wallet } from 'lucide-react';

export default function HomeGettingStarted() {
  return (
    <section
      className="bg-white pb-14 pt-6 max-[760px]:pb-10 max-[760px]:pt-4"
      aria-labelledby="getting-started-title"
    >
      <div className="mx-auto max-w-[1440px] px-[42px] max-[960px]:px-6 max-[760px]:px-5 max-[390px]:px-[14px]">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 max-[640px]:mb-6">
          <h2
            id="getting-started-title"
            className="m-0 text-[clamp(30px,3.5vw,46px)] font-[700] leading-[1.06] tracking-[-.045em] text-ink"
          >
            Start earning on Onselli
          </h2>

          <Link
            href="/signup"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-[#d6e1d9] bg-white px-5 text-sm font-bold text-ink transition hover:border-brand hover:bg-[#f6faf7] hover:text-display"
          >
            Start for free
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Step 1 */}
          <article className="group relative flex flex-col overflow-hidden rounded-[22px] bg-brand">
            <span
              className="absolute right-0 top-0 z-10 grid size-12 place-items-center rounded-bl-[22px] bg-display text-base font-extrabold text-white"
              aria-hidden="true"
            >
              1
            </span>

            <div className="flex min-h-[296px] flex-1 items-center justify-center px-6 pb-7 pt-10 sm:px-7">
              <div className="flex min-h-[234px] w-full max-w-[316px] flex-col justify-between rounded-[18px] bg-white p-5 text-center text-ink shadow-[0_14px_32px_rgba(1,36,24,0.16)] transition-transform duration-200 group-hover:-translate-y-0.5">
                <div className="mx-auto grid size-11 place-items-center rounded-xl bg-[#eaf4ee] text-brand">
                  <Store size={20} />
                </div>

                <div className="mt-3">
                  <h4 className="m-0 text-[15px] font-bold tracking-[-.02em] text-ink">
                    Create Your Onselli Workspace
                  </h4>
                  <p className="mt-1 text-[11px] leading-[1.5] text-muted">
                    Claim your storefront URL and set up your creator home in minutes.
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between rounded-xl border border-[#e3ece5] bg-[#f7faf7] px-3 py-2 text-[11px]">
                  <span className="font-semibold text-muted">
                    onselli.com/c/<strong className="text-ink">amara</strong>
                  </span>
                  <span className="grid size-4 place-items-center rounded-full bg-brand text-white">
                    <Check size={10} strokeWidth={3} />
                  </span>
                </div>

                <span className="mt-3.5 inline-flex h-9 w-full items-center justify-center rounded-xl bg-brand text-xs font-bold text-white">
                  Create your account
                </span>
              </div>
            </div>

            <div className="bg-display px-6 pb-6 pt-5 text-left sm:px-7">
              <h3 className="m-0 text-[18px] font-bold leading-snug tracking-[-.02em] text-white">
                Create your free account
              </h3>
              <p className="mt-1.5 text-[14px] leading-[1.55] text-on-brand-muted">
                Sign up for free and claim your creator storefront link in under two minutes.
              </p>
            </div>
          </article>

          {/* Step 2 */}
          <article className="group relative flex flex-col overflow-hidden rounded-[22px] bg-brand">
            <span
              className="absolute right-0 top-0 z-10 grid size-12 place-items-center rounded-bl-[22px] bg-display text-base font-extrabold text-white"
              aria-hidden="true"
            >
              2
            </span>

            <div className="flex min-h-[296px] flex-1 items-center justify-center px-6 pb-7 pt-10 sm:px-7">
              <div className="flex min-h-[234px] w-full max-w-[316px] flex-col justify-between rounded-[18px] bg-white p-5 text-left text-ink shadow-[0_14px_32px_rgba(1,36,24,0.16)] transition-transform duration-200 group-hover:-translate-y-0.5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-ink">Products</span>
                    <span className="rounded-full bg-[#eaf4ee] px-2.5 py-0.5 text-[10px] font-bold text-brand">
                      + New offer
                    </span>
                  </div>
                  <p className="mt-2.5 text-[10px] font-semibold text-muted">Choose offer type</p>
                  <div className="mt-1.5 flex items-center gap-3 text-[10px] font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-ink">
                      <span className="grid size-3 place-items-center rounded-full border border-brand">
                        <span className="size-1.5 rounded-full bg-brand" />
                      </span>
                      Download
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-muted">
                      <span className="size-3 rounded-full border border-[#cbd5e1]" />
                      Course
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-muted">
                      <span className="size-3 rounded-full border border-[#cbd5e1]" />
                      Link
                    </span>
                  </div>
                </div>

                <div className="mt-3.5 rounded-xl bg-display p-4 text-white">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider text-mint">
                      <BookOpen size={11} /> Digital guide
                    </span>
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold text-white">
                      Ready
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-bold leading-tight">The Creator Field Guide</p>
                  <div className="mt-4 flex items-end justify-between border-t border-white/15 pt-2.5">
                    <span className="text-[10px] text-on-brand-muted">Instant delivery</span>
                    <strong className="text-sm font-extrabold tabular-nums">₦18,000</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-display px-6 pb-6 pt-5 text-left sm:px-7">
              <h3 className="m-0 text-[18px] font-bold leading-snug tracking-[-.02em] text-white">
                Publish your first offer
              </h3>
              <p className="mt-1.5 text-[14px] leading-[1.55] text-on-brand-muted">
                Upload a digital download, build a course, or create a payment link and set your price.
              </p>
            </div>
          </article>

          {/* Step 3 */}
          <article className="group relative flex flex-col overflow-hidden rounded-[22px] bg-brand">
            <span
              className="absolute right-0 top-0 z-10 grid size-12 place-items-center rounded-bl-[22px] bg-display text-base font-extrabold text-white"
              aria-hidden="true"
            >
              3
            </span>

            <div className="flex min-h-[296px] flex-1 items-center justify-center px-6 pb-7 pt-10 sm:px-7">
              <div className="flex min-h-[234px] w-full max-w-[316px] flex-col justify-between rounded-[18px] bg-white p-5 text-left text-ink shadow-[0_14px_32px_rgba(1,36,24,0.16)] transition-transform duration-200 group-hover:-translate-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-ink">Earnings</span>
                  <span className="rounded-full bg-brand px-3 py-1 text-[10px] font-bold text-white">
                    Withdraw
                  </span>
                </div>

                <div className="mt-3 rounded-xl bg-display p-4 text-white">
                  <div className="flex items-center justify-between text-[10px] text-on-brand-muted">
                    <span>Available balance</span>
                    <span className="font-extrabold text-mint">Onselli</span>
                  </div>
                  <strong className="mt-2 block text-2xl font-extrabold tracking-tight tabular-nums">
                    ₦248,500
                  </strong>
                  <span className="mt-2 inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    +$120 USD · Ready for payout
                  </span>
                </div>

                <div className="mt-3.5 grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <span className="grid size-8 place-items-center rounded-full bg-[#f2f6f3] text-display">
                      <Link2 size={14} />
                    </span>
                    <span className="text-[10px] font-semibold text-ink-secondary">Share link</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="grid size-8 place-items-center rounded-full bg-[#f2f6f3] text-display">
                      <Receipt size={14} />
                    </span>
                    <span className="text-[10px] font-semibold text-ink-secondary">Orders</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="grid size-8 place-items-center rounded-full bg-[#f2f6f3] text-display">
                      <Wallet size={14} />
                    </span>
                    <span className="text-[10px] font-semibold text-ink-secondary">Payouts</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-display px-6 pb-6 pt-5 text-left sm:px-7">
              <h3 className="m-0 text-[18px] font-bold leading-snug tracking-[-.02em] text-white">
                Share, sell &amp; get paid
              </h3>
              <p className="mt-1.5 text-[14px] leading-[1.55] text-on-brand-muted">
                Share your link to accept local and global payments, then withdraw to your bank or wallet.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
