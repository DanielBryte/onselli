import { Check, Coins, Globe, Landmark, Link2, Sparkles, Wallet, Zap } from 'lucide-react';

export default function HomeCapabilities() {
  return (
    <section
      className="bg-white pb-20 pt-14 max-[760px]:pb-14 max-[760px]:pt-10"
      aria-labelledby="home-capabilities-title"
    >
      <div className="mx-auto max-w-[1440px] px-[42px] max-[960px]:px-6 max-[760px]:px-5 max-[390px]:px-[14px]">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 max-[760px]:mb-8">
          <div className="max-w-[680px]">
            <span className="block text-xs font-extrabold uppercase tracking-[.16em] text-brand">
              BUILT FOR GLOBAL CREATORS
            </span>
            <h2
              id="home-capabilities-title"
              className="mt-3 text-[clamp(30px,3.6vw,48px)] font-[650] leading-[1.05] tracking-[-.05em] text-ink"
            >
              Sell everywhere. Get paid how you want.
            </h2>
          </div>

          <p className="m-0 max-w-[420px] text-[15px] leading-[1.68] text-muted">
            Onselli handles checkout, delivery, and payouts in the background so you can focus on creating.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Multi-currency */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#e5e7eb] bg-[#fbfcfb] p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl border border-[#e5e7eb] bg-white text-display">
                  <Globe size={18} />
                </span>
                <span className="text-[11px] font-bold text-brand">Multi-currency</span>
              </div>

              <div className="mt-5 flex flex-wrap gap-1.5" aria-hidden="true">
                {['NGN', 'USD', 'GBP', 'EUR', 'CAD'].map((code, idx) => (
                  <span
                    key={code}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                      idx === 0
                        ? 'border-display bg-display text-white'
                        : 'border-[#e5e7eb] bg-white text-ink-secondary'
                    }`}
                  >
                    {code}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7">
              <h3 className="m-0 text-[18px] font-bold tracking-[-.02em] text-ink">
                Price and sell globally
              </h3>
              <p className="mb-0 mt-2 text-[14px] leading-[1.6] text-muted">
                Accept local and international currencies at checkout while managing every order in one workspace.
              </p>
            </div>
          </article>

          {/* Card 2: Flexible payouts */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#e5e7eb] bg-[#fbfcfb] p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl border border-[#e5e7eb] bg-white text-display">
                  <Wallet size={18} />
                </span>
                <span className="text-[11px] font-bold text-brand">Payout routes</span>
              </div>

              <div className="mt-5 grid gap-1.5" aria-hidden="true">
                {[
                  { label: 'Bank account', icon: Landmark },
                  { label: 'Mobile money', icon: Wallet },
                  { label: 'Cryptocurrency', badge: 'USDT · USDC', icon: Coins },
                ].map(({ label, badge, icon: Icon }) => (
                  <div
                    key={label}
                    className="flex items-center justify-between rounded-xl border border-[#e5e7eb] bg-white px-3 py-1.5 text-[11px] font-semibold text-ink"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon size={13} className="text-brand" />
                      {label}
                    </span>
                    {badge ? (
                      <span className="text-[9px] font-bold tracking-wide text-muted">{badge}</span>
                    ) : (
                      <span className="size-1.5 rounded-full bg-brand" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-7">
              <h3 className="m-0 text-[18px] font-bold tracking-[-.02em] text-ink">
                Withdraw your way
              </h3>
              <p className="mb-0 mt-2 text-[14px] leading-[1.6] text-muted">
                Send settled earnings straight to bank accounts, mobile money, or supported crypto wallets.
              </p>
            </div>
          </article>

          {/* Card 3: Instant delivery */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#e5e7eb] bg-[#fbfcfb] p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl border border-[#e5e7eb] bg-white text-display">
                  <Zap size={18} />
                </span>
                <span className="text-[11px] font-bold text-brand">Zero manual work</span>
              </div>

              <div className="mt-5 rounded-xl border border-[#e5e7eb] bg-white p-3" aria-hidden="true">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-muted">Order #ONS-1042</span>
                  <span className="font-bold text-brand">Paid</span>
                </div>
                <div className="mt-2 flex items-center gap-2 border-t border-[#f0f2f0] pt-2 text-[11px] font-bold text-ink">
                  <span className="grid size-4 place-items-center rounded-full bg-display text-white">
                    <Check size={10} strokeWidth={3} />
                  </span>
                  Access unlocked instantly
                </div>
              </div>
            </div>

            <div className="mt-7">
              <h3 className="m-0 text-[18px] font-bold tracking-[-.02em] text-ink">
                Automatic delivery
              </h3>
              <p className="mb-0 mt-2 text-[14px] leading-[1.6] text-muted">
                Courses open and private downloads deliver automatically the moment a buyer completes payment.
              </p>
            </div>
          </article>

          {/* Card 4: Custom domain & brand */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#e5e7eb] bg-[#fbfcfb] p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl border border-[#e5e7eb] bg-white text-display">
                  <Sparkles size={18} />
                </span>
                <span className="text-[11px] font-bold text-brand">Your brand</span>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-xl border border-[#e5e7eb] bg-white px-3 py-2.5 text-[11px]" aria-hidden="true">
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                  <Link2 size={12} className="text-brand" />
                  store.yourbrand.com
                </span>
                <span className="rounded-full bg-[#f0f4f1] px-2 py-0.5 text-[9px] font-bold text-display">
                  SSL
                </span>
              </div>
            </div>

            <div className="mt-7">
              <h3 className="m-0 text-[18px] font-bold tracking-[-.02em] text-ink">
                Own your storefront
              </h3>
              <p className="mb-0 mt-2 text-[14px] leading-[1.6] text-muted">
                Start with your Onselli link or connect a custom domain and remove Onselli branding anytime.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
