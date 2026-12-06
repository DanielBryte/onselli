import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import Header from './components/Header';
import Logo from './components/Logo';
import HomeCapabilities from './components/HomeCapabilities';
import HomeFAQ from './components/HomeFAQ';
import HomeFinalCTA from './components/HomeFinalCTA';
import HomeGettingStarted from './components/HomeGettingStarted';
import HeroDashboardPreview from './components/HeroDashboardPreview';
import PublicFooter from './components/PublicFooter';
import ProductFeatureTabs from './components/ProductFeatureTabs';

export const metadata = {
  title: 'Turn what you know into what you earn | Onselli',
  description:
    'Build a premium home for your knowledge business with courses, digital products, workshops, and a creator storefront that sells with clarity.',
};

type Creator = { role: string; photo: string; rotate: number; mono?: boolean };

const creatorRows: Creator[][] = [
  [
    { role: 'Streamers',  photo: 'photo-1542751371-adc38448a05e', rotate: 20 },
    { role: 'Comedians',  photo: 'photo-1585699324551-f6c309eedeca', rotate: -25, mono: true },
    { role: 'Businesses', photo: 'photo-1522071820081-009f0129c71c', rotate: 40 },
    { role: 'Artists',    photo: 'photo-1513364776144-60967b0f800f', rotate: -8 },
    { role: 'Creators',   photo: 'photo-1534528741775-53994a69daeb', rotate: 45 },
    { role: 'Coaches',    photo: 'photo-1573496359142-b8d87734a5a2', rotate: -14 },
  ],
  [
    { role: 'Educators',  photo: 'photo-1577896851231-70ef18881754', rotate: 25 },
    { role: 'Authors',    photo: 'photo-1455390582262-044cdead277a', rotate: -15 },
    { role: 'Cosplayers', photo: 'photo-1578662996442-48f60103fc96', rotate: 15 },
    { role: 'Athletes',   photo: 'photo-1517838277536-f5f99be501cd', rotate: 40, mono: true },
    { role: 'Podcasters', photo: 'photo-1590602847861-f357a9332bbc', rotate: -8 },
    { role: 'Designers',  photo: 'photo-1507238691740-187a5b1d37b8', rotate: 35 },
  ],
];

const orbitIcons = [
  { name: 'Framer', src: 'https://cdn.simpleicons.org/framer/0055FF', position: 'top-[8%] left-[28%] h-[34px] w-[34px]', mobile: 'max-[760px]:top-[12%] max-[760px]:left-[7%] max-[760px]:h-[25px] max-[760px]:w-[25px]', tiny: 'max-[420px]:left-[7%] max-[420px]:h-[21px] max-[420px]:w-[21px]' },
  { name: 'Stripe', src: 'https://cdn.simpleicons.org/stripe/635BFF', position: 'top-[3%] left-1/2 h-[52px] w-[52px]', mobile: 'max-[760px]:top-[6%] max-[760px]:left-[24%] max-[760px]:h-[31px] max-[760px]:w-[31px]', tiny: 'max-[420px]:left-[24%] max-[420px]:h-[25px] max-[420px]:w-[25px]' },
  { name: 'Canva', src: '/icons/canva.svg', position: 'top-[8%] left-[72%] h-14 w-14', mobile: 'max-[760px]:top-[3%] max-[760px]:left-[43%] max-[760px]:h-[37px] max-[760px]:w-[37px]', tiny: 'max-[420px]:left-[43%] max-[420px]:h-[31px] max-[420px]:w-[31px]' },
  { name: 'Notion', src: 'https://cdn.simpleicons.org/notion/000000', position: 'top-[20%] left-[88%] h-[42px] w-[42px]', mobile: 'max-[760px]:top-[3%] max-[760px]:left-[62%] max-[760px]:h-[29px] max-[760px]:w-[29px]', tiny: 'max-[420px]:left-[62%] max-[420px]:h-6 max-[420px]:w-6' },
  { name: 'Figma', src: 'https://cdn.simpleicons.org/figma/F24E1E', position: 'top-[80%] left-[12%] h-12 w-12', mobile: 'max-[760px]:top-[6%] max-[760px]:left-[81%] max-[760px]:h-[31px] max-[760px]:w-[31px]', tiny: 'max-[420px]:left-[81%] max-[420px]:h-[25px] max-[420px]:w-[25px]' },
  { name: 'WordPress', src: 'https://cdn.simpleicons.org/wordpress/21759B', position: 'top-[92%] left-[28%] h-12 w-12', mobile: 'max-[760px]:top-[94%] max-[760px]:left-[24%] max-[760px]:h-8 max-[760px]:w-8', tiny: 'max-[420px]:left-[24%] max-[420px]:h-[27px] max-[420px]:w-[27px]' },
  { name: 'YouTube', src: 'https://cdn.simpleicons.org/youtube/FF0033', position: 'top-[96%] left-1/2 h-[43px] w-[43px]', mobile: 'max-[760px]:top-[97%] max-[760px]:left-[43%] max-[760px]:h-[29px] max-[760px]:w-[29px]', tiny: 'max-[420px]:left-[43%] max-[420px]:h-6 max-[420px]:w-6' },
  { name: 'TikTok', src: 'https://cdn.simpleicons.org/tiktok/000000', position: 'top-[92%] left-[72%] h-[43px] w-[43px]', mobile: 'max-[760px]:top-[94%] max-[760px]:left-[81%] max-[760px]:h-[29px] max-[760px]:w-[29px]', tiny: 'max-[420px]:left-[81%] max-[420px]:h-6 max-[420px]:w-6' },
  { name: 'Instagram', src: 'https://cdn.simpleicons.org/instagram/E4405F', position: 'top-[80%] left-[88%] h-[43px] w-[43px]', mobile: 'max-[760px]:top-[88%] max-[760px]:left-[94%] max-[760px]:h-[31px] max-[760px]:w-[31px]', tiny: 'max-[420px]:left-[94%] max-[420px]:h-[27px] max-[420px]:w-[27px]' },
  { name: 'Discord', src: 'https://cdn.simpleicons.org/discord/5865F2', position: 'top-1/2 left-[96%] h-[50px] w-[50px]', mobile: 'max-[760px]:top-[97%] max-[760px]:left-[62%] max-[760px]:h-[35px] max-[760px]:w-[35px]', tiny: 'max-[420px]:w-[31px] max-[420px]:h-[31px]' },
  { name: 'X', src: 'https://cdn.simpleicons.org/x/000000', position: 'top-[20%] left-[12%] h-7 w-7', mobile: 'max-[760px]:top-[88%] max-[760px]:left-[7%] max-[760px]:h-[23px] max-[760px]:w-[23px]', tiny: 'max-[420px]:left-[7%] max-[420px]:h-5 max-[420px]:w-5' },
  { name: 'Google', src: 'https://cdn.simpleicons.org/google/4285F4', position: 'top-1/2 left-[4%] h-[34px] w-[34px]', mobile: 'max-[760px]:top-[12%] max-[760px]:left-[94%] max-[760px]:h-[25px] max-[760px]:w-[25px]', tiny: 'max-[420px]:left-[94%] max-[420px]:h-[21px] max-[420px]:w-[21px]' },
];

// Scale so an upright photo still covers its rotated square
const coverScale = (deg: number) => {
  const r = (Math.abs(deg) * Math.PI) / 180;
  return Math.cos(r) + Math.sin(r);
};

export default function HomePage() {
  return (
    <main className="overflow-x-clip bg-white font-[Urbanist,-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-ink" id="top">
      <Header />

      <section className="bg-white pb-[30px] pt-4 max-[760px]:pb-[22px] max-[760px]:pt-3 max-[480px]:pb-[18px] max-[480px]:pt-[10px]">
        <div className="mx-auto max-w-[1440px] px-[42px] max-[960px]:px-6 max-[760px]:px-5 max-[390px]:px-[14px]">
        <div className="relative isolate min-h-[min(822px,calc(100svh-116px))] w-full overflow-hidden rounded-3xl bg-display text-white max-[900px]:min-h-[792px] max-[760px]:min-h-0 max-[760px]:rounded-[19px] max-[480px]:rounded-2xl">
          <div className="absolute inset-0 hidden" aria-hidden="true" />
          <div className="relative min-h-[inherit] w-full">
            <div className="mx-auto max-w-[920px] px-6 pb-[500px] pt-[90px] text-center max-[900px]:pt-[90px] max-[760px]:px-[22px] max-[760px]:pb-0 max-[480px]:px-[17px] max-[480px]:pt-[72px]">
              <span className="inline-block text-[11px] font-bold tracking-[.16em] text-on-brand-muted max-[480px]:text-[8px] max-[480px]:tracking-[.2em]">YOUR COMPLETE CREATOR PLATFORM</span>
              <h1 className="mx-auto my-[27px] mb-[18px] max-w-[900px] text-[clamp(56px,7vw,92px)] font-[650] leading-[.99] tracking-[-.075em] text-white max-[760px]:text-[clamp(30px,7vw,52px)] max-[760px]:whitespace-nowrap max-[480px]:my-6 max-[480px]:mb-4 max-[480px]:text-[clamp(30px,8.8vw,42px)] max-[480px]:leading-[1.04] max-[360px]:text-[28px]">Turn what you know<br />into <span className="text-mint">what you earn.</span></h1>
              <p className="mx-auto max-w-[760px] text-[19px] leading-[1.72] text-[rgba(246,255,249,.82)] max-[760px]:text-sm max-[480px]:text-[13px] max-[480px]:leading-[1.7]">Build a home for your knowledge. Create courses, communities, downloads, workshops, or coaching and turn them to earnings.</p>
              <div className="mx-auto mt-[22px] flex w-full max-w-[460px] flex-row items-stretch justify-center gap-2 px-4 min-[480px]:gap-3 sm:mt-7 sm:max-w-none sm:items-center sm:gap-5 sm:px-0">
                <Link
                  href="/signup"
                  className="inline-flex min-h-[48px] min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-center text-[13px] font-extrabold leading-tight text-ink shadow-[0_3px_0_rgba(0,35,18,.24)] transition hover:-translate-y-0.5 hover:bg-[#f0f5f0] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080d09] min-[480px]:min-h-[54px] min-[480px]:gap-2.5 min-[480px]:px-[22px] min-[480px]:text-sm sm:flex-none"
                >
                  Start for free
                  <ArrowRight className="hidden size-4 shrink-0 min-[360px]:block min-[480px]:size-[17px]" />
                </Link>
                <Link
                  href="#how-it-works"
                  className="inline-flex min-h-[48px] min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full border border-[rgba(255,255,255,.18)] bg-[rgba(255,255,255,.08)] px-3 text-center text-[13px] font-extrabold leading-tight text-white shadow-[0_10px_24px_rgba(0,20,12,.12)] backdrop-blur-[4px] transition hover:-translate-y-0.5 hover:bg-[rgba(255,255,255,.14)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 min-[480px]:min-h-[54px] min-[480px]:gap-2.5 min-[480px]:px-[18px] min-[480px]:text-sm sm:flex-none"
                >
                  See how it works
                  <ArrowRight className="hidden size-4 shrink-0 min-[360px]:block min-[480px]:size-4" />
                </Link>
              </div>
            </div>

            <div className="absolute bottom-[-170px] left-1/2 z-[2] h-[610px] w-[min(940px,82vw)] max-w-[940px] -translate-x-1/2 overflow-hidden rounded-2xl border border-border bg-white shadow-[0_24px_64px_rgba(0,19,11,.18)] max-[760px]:static max-[760px]:mx-auto max-[760px]:mt-8 max-[760px]:-mb-[72px] max-[760px]:h-auto max-[760px]:w-[min(570px,calc(100%_-_28px))] max-[760px]:translate-x-0 max-[520px]:mt-6 max-[520px]:-mb-[56px] max-[520px]:w-[calc(100%_-_20px)]" role="group" aria-label="Illustrative creator dashboard overview">
              <HeroDashboardPreview />
            </div>
          </div>
        </div>
        </div>
      </section>
      {/* BUILT FOR CREATORS: rotated squircle photos, two-row marquee */}
      <section className="mx-auto max-w-[1600px] overflow-hidden bg-white py-24 text-center max-[700px]:py-[68px]" id="for-creators">
        <div className="px-6 text-center">
          <p className="my-3 block text-xs font-[750] uppercase leading-[1.5] tracking-[.17em] text-muted">BUILT FOR CREATORS</p>
          <h2 className="mt-[18px] text-[clamp(38px,4.4vw,58px)] font-[650] leading-[1.02] tracking-[-.065em] text-ink max-[700px]:text-[clamp(35px,9vw,48px)]">Onselli is for creators</h2>
        </div>

        {/* Screen-reader list, since the marquee itself is aria-hidden */}
        <ul className="sr-only">
          {creatorRows.flat().map((c) => <li key={c.role}>{c.role}</li>)}
        </ul>

        <div className="mt-[53px] grid gap-[22px] max-[700px]:mt-[34px]" aria-label="Creators who can build on Onselli">
          {creatorRows.map((row, rowIndex) => (
            <div
              key={rowIndex}
              className="overflow-hidden [mask-image:linear-gradient(90deg,transparent_0%,#000_10%,#000_90%,transparent_100%)] motion-reduce:overflow-x-auto motion-reduce:[mask-image:none]"
            >
              {/* No gap on the track: each item carries its own right spacing so one third of the width is exactly one copy (seamless loop). */}
              <div
                aria-hidden="true"
                className={`flex w-max items-center py-3 [will-change:transform] hover:[animation-play-state:paused] motion-reduce:animate-none ${
                  rowIndex === 0
                    ? 'ml-5 animate-[creator-rail-left_48s_linear_infinite]'
                    : 'ml-[90px] animate-[creator-rail-right_54s_linear_infinite]'
                }`}
              >
                {[...row, ...row, ...row].map((creator, index) => (
                  <article
                    key={`${creator.role}-${rowIndex}-${index}`}
                    className="group flex shrink-0 items-center gap-[20px] whitespace-nowrap pr-[72px] max-[700px]:gap-3 max-[700px]:pr-10"
                  >
                    {/* Rotated shape (clips the photo) */}
                    <div
                      className="h-[88px] w-[88px] shrink-0 overflow-hidden rounded-[32%] transition-transform duration-300 group-hover:scale-[1.06] max-[700px]:h-[64px] max-[700px]:w-[64px]"
                      style={{ rotate: `${creator.rotate}deg` }}
                    >
                      {/* Counter-rotated photo so the subject stays upright */}
                      <Image
                        src={`https://images.unsplash.com/${creator.photo}?auto=format&fit=crop&w=240&h=240&q=85`}
                        alt={creator.role}
                        width={120}
                        height={120}
                        unoptimized
                        className={`h-full w-full object-cover ${creator.mono ? 'grayscale' : ''}`}
                        style={{ rotate: `${-creator.rotate}deg`, scale: coverScale(creator.rotate) }}
                      />
                    </div>
                    <span className="text-[21px] font-semibold leading-none tracking-[-.015em] text-ink max-[700px]:text-[16px]">{creator.role}</span>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white px-7 pb-[92px] pt-[76px] max-[760px]:px-4 max-[760px]:pb-[65px] max-[760px]:pt-[52px] max-[420px]:px-3" id="how-it-works">
        <div className="relative mx-auto grid min-h-[680px] w-full max-w-[1480px] place-items-center overflow-visible min-[761px]:max-[1024px]:min-h-[620px] max-[760px]:min-h-[clamp(560px,155vw,680px)] max-[760px]:max-w-[620px] max-[420px]:min-h-[clamp(540px,165vw,640px)]">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {orbitIcons.map((icon) => <span className={`absolute z-[1] grid -translate-x-1/2 -translate-y-1/2 place-items-center opacity-[.92] transition-[opacity,scale] duration-[250ms] hover:scale-[1.08] hover:opacity-100 min-[761px]:max-[1024px]:scale-[.84] max-[760px]:h-[30px] max-[760px]:w-[30px] ${icon.position} ${icon.mobile} ${icon.tiny} [&_img]:block [&_img]:h-full [&_img]:w-full [&_img]:object-contain`} key={icon.name}><img src={icon.src} alt="" /></span>)}
          </div>
          <div className="relative z-[2] w-full max-w-[760px] px-6 py-[38px] text-center min-[761px]:max-[1024px]:w-[min(660px,calc(100%-120px))] min-[761px]:max-[1024px]:px-[10px] min-[761px]:max-[1024px]:py-8 max-[760px]:w-full max-[760px]:max-w-[560px] max-[760px]:px-3 max-[760px]:py-[clamp(44px,8vw,60px)] max-[420px]:px-[3px] max-[420px]:py-[clamp(40px,9vw,54px)] [&_.onselli-logo-mark]:h-[42px] [&_.onselli-logo-mark]:w-[42px] [&_.onselli-logo-mark]:rounded-[11px] [&_strong]:text-[31px] [&_strong]:tracking-[-.045em] max-[760px]:[&_.onselli-logo-mark]:h-9 max-[760px]:[&_.onselli-logo-mark]:w-9 max-[760px]:[&_strong]:text-[27px]">
            <span className="mb-[27px] flex justify-center max-[760px]:mb-5"><Logo className="gap-3" /></span>
            <span className="block text-[11px] font-[750] uppercase leading-[1.5] tracking-[.16em] text-muted">YOUR COMPLETE CREATOR PLATFORM</span>
            <h2 className="my-[18px] mb-[19px] text-[clamp(44px,5.2vw,68px)] font-[650] leading-[1.02] tracking-[-.065em] text-ink min-[761px]:max-[1024px]:text-[clamp(42px,6vw,58px)] max-[760px]:text-[clamp(40px,9.5vw,56px)] max-[420px]:text-[clamp(36px,10vw,42px)]">Everything you need<br />to earn from <em className="text-display not-italic">what you know.</em></h2>
            <p className="mx-auto max-w-[650px] text-lg leading-[1.7] text-muted min-[761px]:max-[1024px]:text-base max-[760px]:text-base max-[760px]:leading-[1.65] max-[420px]:text-sm max-[420px]:leading-[1.6]">Stop stitching together a website, payment links, course tools, and a community. Bring your knowledge and business together in one place.</p>
            <Link href="/signup" className="mt-[27px] inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-full bg-display px-[22px] text-sm font-extrabold text-white shadow-[0_3px_0_rgba(0,34,18,.3)] hover:bg-display-strong">Start for free <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>

      <section className="bg-white pb-24 pt-[82px] max-[760px]:pb-[68px] max-[760px]:pt-[58px]" id="platform">
        <div className="mx-auto max-w-[1440px] px-[42px] max-[960px]:px-6 max-[760px]:px-5 max-[390px]:px-[14px]">
          <div className="text-center">
            <h2 className="mx-auto mt-5 max-w-[780px] text-[clamp(42px,5.2vw,68px)] font-[650] leading-[.99] tracking-[-.07em] text-ink max-[700px]:text-[clamp(38px,10vw,50px)]">One workspace to run your creator business.</h2>
            <p className="mx-auto mt-5 max-w-[580px] text-base leading-[1.7] text-muted max-[700px]:text-sm">Launch products, capture leads, sell globally, and manage payouts from a single home.</p>
          </div>
          <ProductFeatureTabs />
        </div>
      </section>

      <HomeGettingStarted />
      <HomeCapabilities />

      <HomeFinalCTA />
      <HomeFAQ />
      <PublicFooter />
    </main>
  );
}

