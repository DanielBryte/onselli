import { Check, Globe, Landmark, Lock, Sparkles, Wallet, Zap } from 'lucide-react';

function UsdtLogo() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#26A17B" />
      <path
        d="M13.2 10.6V9.2h3.4V7H7.4v2.2h3.4v1.4c-2.6.13-4.5.68-4.5 1.34s1.9 1.21 4.5 1.34v4.72h2.4v-4.72c2.6-.13 4.5-.68 4.5-1.34s-1.9-1.21-4.5-1.34Zm-1.2 2.24c-2.18 0-3.78-.4-3.78-.84 0-.38 1.22-.72 2.94-.81v1.29c.27.02.55.03.84.03.29 0 .57-.01.84-.03v-1.29c1.72.09 2.94.43 2.94.81 0 .44-1.6.84-3.78.84Z"
        fill="#fff"
      />
    </svg>
  );
}

function UsdcLogo() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#2775CA" />
      <path
        d="M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15Zm0 13.4a5.9 5.9 0 1 1 0-11.8 5.9 5.9 0 0 1 0 11.8Z"
        fill="#fff"
        opacity=".25"
      />
      <path
        d="M12.75 15.8v1.1h-1.5v-1.1c-1.23-.17-2.08-.86-2.18-1.88h1.27c.09.52.54.87 1.28.87.77 0 1.2-.36 1.2-.85 0-.46-.32-.74-1.2-.93l-.67-.15c-1.18-.26-1.78-.82-1.78-1.75 0-.96.76-1.64 1.98-1.8V8.3h1.5v1.08c1.1.16 1.85.81 1.96 1.76h-1.26c-.1-.48-.48-.79-1.1-.79-.67 0-1.08.32-1.08.77 0 .43.31.68 1.1.85l.67.15c1.3.29 1.92.84 1.92 1.82 0 1.03-.8 1.7-2.11 1.86Z"
        fill="#fff"
      />
    </svg>
  );
}

const currencies = [
  { code: 'NGN', symbol: '₦', bg: 'bg-[#008751]' },
  { code: 'USD', symbol: '$', bg: 'bg-[#0b6b4b]' },
  { code: 'GBP', symbol: '£', bg: 'bg-[#1d4ed8]' },
  { code: 'EUR', symbol: '€', bg: 'bg-[#2563eb]' },
  { code: 'CAD', symbol: 'C$', bg: 'bg-[#dc2626]' },
] as const;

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
          <article className="flex flex-col justify-between rounded-2xl border border-[#d6e7db] bg-[#f2f8f4] p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-[#dceddf] text-[#014733]">
                  <Globe size={18} />
                </span>
                <span className="text-[11px] font-bold text-[#15563d]">Multi-currency</span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2" aria-hidden="true">
                {currencies.slice(0, 4).map((item) => (
                  <div
                    key={item.code}
                    className="flex items-center gap-2 rounded-xl border border-[#d7e6dc] bg-white px-2.5 py-2"
                  >
                    <span
                      className={`grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-extrabold text-white ${item.bg}`}
                    >
                      {item.symbol}
                    </span>
                    <span className="text-xs font-bold text-ink">{item.code}</span>
                  </div>
                ))}
              </div>

              <div className="mt-2 flex items-center justify-between rounded-xl border border-[#d7e6dc] bg-white px-3 py-2" aria-hidden="true">
                <div className="flex items-center gap-2">
                  <span
                    className={`grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-extrabold text-white ${currencies[4].bg}`}
                  >
                    {currencies[4].symbol}
                  </span>
                  <span className="text-xs font-bold text-ink">{currencies[4].code}</span>
                </div>
                <span className="text-[10px] font-semibold text-muted">+ local rates</span>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="m-0 text-[18px] font-bold tracking-[-.02em] text-ink">
                Price and sell globally
              </h3>
              <p className="mb-0 mt-2 text-[14px] leading-[1.6] text-[#4b5c52]">
                Accept local and international currencies at checkout while managing every order in one workspace.
              </p>
            </div>
          </article>

          {/* Card 2: Flexible payouts */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#d8e1f5] bg-[#f3f6ff] p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-[#dfe8ff] text-[#264b96]">
                  <Wallet size={18} />
                </span>
                <span className="text-[11px] font-bold text-[#264b96]">Payout routes</span>
              </div>

              <div className="mt-5 grid gap-2" aria-hidden="true">
                <div className="flex items-center justify-between rounded-xl border border-[#dce4f6] bg-white px-3 py-2">
                  <span className="inline-flex items-center gap-2.5 text-xs font-bold text-ink">
                    <span className="grid size-6 place-items-center rounded-full bg-[#e6f4ea] text-[#014733]">
                      <Landmark size={12} />
                    </span>
                    Bank account
                  </span>
                  <span className="text-[10px] font-bold text-muted">NGN · USD</span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#dce4f6] bg-white px-3 py-2">
                  <span className="inline-flex items-center gap-2.5 text-xs font-bold text-ink">
                    <span className="grid size-6 place-items-center rounded-full bg-[#fef3c7] text-[#b45309]">
                      <Wallet size={12} />
                    </span>
                    Mobile money
                  </span>
                  <span className="text-[10px] font-bold text-muted">GHS · KES</span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#dce4f6] bg-white px-3 py-2">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-ink">
                    <span className="flex items-center -space-x-1.5">
                      <UsdtLogo />
                      <UsdcLogo />
                    </span>
                    Cryptocurrency
                  </span>
                  <span className="text-[10px] font-bold text-[#264b96]">USDT · USDC</span>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="m-0 text-[18px] font-bold tracking-[-.02em] text-ink">
                Withdraw your way
              </h3>
              <p className="mb-0 mt-2 text-[14px] leading-[1.6] text-[#4a5568]">
                Send settled earnings straight to bank accounts, mobile money, or supported crypto wallets.
              </p>
            </div>
          </article>

          {/* Card 3: Instant delivery */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#f0e0be] bg-[#fff9ee] p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-[#ffedc6] text-[#92400e]">
                  <Zap size={18} />
                </span>
                <span className="text-[11px] font-bold text-[#92400e]">Zero manual work</span>
              </div>

              <div className="mt-5 rounded-xl border border-[#f0e0be] bg-white p-3.5" aria-hidden="true">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-muted">Order #ONS-1042</span>
                  <span className="rounded-full bg-[#e6f6ec] px-2 py-0.5 text-[10px] font-bold text-[#15803d]">
                    Paid
                  </span>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs font-bold text-ink">
                  <span>Brand Clarity Guide</span>
                  <span className="tabular-nums text-display">₦18,000</span>
                </div>
                <div className="mt-2.5 flex items-center gap-2 border-t border-[#f4efe4] pt-2.5 text-[11px] font-bold text-[#15563d]">
                  <span className="grid size-4 place-items-center rounded-full bg-display text-white">
                    <Check size={10} strokeWidth={3} />
                  </span>
                  Files &amp; lessons unlocked
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="m-0 text-[18px] font-bold tracking-[-.02em] text-ink">
                Automatic delivery
              </h3>
              <p className="mb-0 mt-2 text-[14px] leading-[1.6] text-[#5c5343]">
                Courses open and private downloads deliver automatically the moment a buyer completes payment.
              </p>
            </div>
          </article>

          {/* Card 4: Custom domain & brand */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#e5d5f0] bg-[#f8f3fc] p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-[#ebdef4] text-[#674383]">
                  <Sparkles size={18} />
                </span>
                <span className="text-[11px] font-bold text-[#674383]">Your brand</span>
              </div>

              <div className="mt-5 grid gap-2" aria-hidden="true">
                <div className="flex items-center justify-between rounded-xl border border-[#e5d5f0] bg-white px-3 py-2.5 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                    <Lock size={11} className="text-[#15803d]" />
                    store.yourbrand.com
                  </span>
                  <span className="rounded-full bg-[#e6f6ec] px-2 py-0.5 text-[9px] font-bold text-[#15803d]">
                    SSL
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#e5d5f0] bg-white px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="grid size-6 place-items-center rounded-full bg-display text-[9px] font-extrabold text-white">
                      AS
                    </span>
                    <span className="text-[11px] font-bold text-ink">Amara Studio</span>
                  </div>
                  <span className="rounded-full bg-[#f3e8ff] px-2 py-0.5 text-[9px] font-bold text-[#674383]">
                    Custom
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="m-0 text-[18px] font-bold tracking-[-.02em] text-ink">
                Own your storefront
              </h3>
              <p className="mb-0 mt-2 text-[14px] leading-[1.6] text-[#554a60]">
                Start with your Onselli link or connect a custom domain and remove Onselli branding anytime.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
