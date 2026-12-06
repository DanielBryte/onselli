import Link from 'next/link';
import Logo from './Logo';

function SocialIcon({ name }: { name: 'instagram' | 'x' | 'linkedin' | 'facebook' | 'tiktok' | 'substack' }) {
  if (name === 'instagram') return <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.7" r=".8" fill="currentColor" stroke="none"/></svg>;
  if (name === 'x') return <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true"><path d="M18.9 2.5h3.4l-7.4 8.45 8.7 10.55h-6.8l-5.33-6.55-5.75 6.55H2.3l7.9-9.02L2 2.5h6.97l4.82 5.99L18.9 2.5Zm-1.2 17.14h1.88L8.2 3.74H6.18L17.7 19.64Z"/></svg>;
  if (name === 'linkedin') return <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true"><path d="M5.1 8.1H2.2V21h2.9V8.1ZM3.65 3A1.7 1.7 0 1 0 3.65 6.4 1.7 1.7 0 0 0 3.65 3ZM21.8 13.6c0-3.88-2.07-5.68-4.84-5.68-2.23 0-3.23 1.23-3.79 2.1V8.1h-2.9V21h2.9v-6.38c0-1.68.32-3.3 2.4-3.3 2.04 0 2.07 1.9 2.07 3.42V21h2.9v-7.4Z"/></svg>;
  if (name === 'facebook') return <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.87.24-1.46 1.5-1.46h1.7V4a22 22 0 0 0-2.47-.13c-2.45 0-4.13 1.5-4.13 4.25V10H7.4v3h2.7v8h3.4Z"/></svg>;
  if (name === 'tiktok') return <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true"><path d="M15.7 3h2.75c.2 1.53 1.04 2.7 2.55 3.35v2.8a8.3 8.3 0 0 1-2.55-.8v5.5a5.15 5.15 0 1 1-4.45-5.1v2.9a2.3 2.3 0 1 0 1.7 2.2V3Z"/></svg>;
  return <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 7.5h16M4 12h16M4 16.5h16"/><path d="M7 4v16"/></svg>;
}

export default function PublicFooter() {
  return <footer className="bg-white pb-[30px] max-[600px]:pb-[14px]" id="company">
    <div className="mx-auto max-w-[1440px] px-[42px] max-[960px]:px-6 max-[760px]:px-5 max-[390px]:px-[14px]">
    <div className="w-full rounded-[27px] bg-[#fafbf8] px-[5.2%] pb-7 pt-[63px] max-[600px]:rounded-[21px] max-[600px]:px-[25px] max-[600px]:pb-[22px] max-[600px]:pt-[42px] max-[390px]:px-[19px]">
      <div className="grid min-h-[345px] grid-cols-[1.15fr_1fr_1.2fr_1fr] gap-[35px] max-[900px]:grid-cols-2 max-[900px]:gap-x-6 max-[900px]:gap-y-10 max-[600px]:min-h-0 max-[600px]:gap-x-5 max-[600px]:gap-y-[34px] max-[600px]:[&_div]:gap-3">
        <div className="flex flex-col items-start gap-[14px]"><h2 className="mb-1 text-sm font-bold tracking-[.04em] text-muted">Product</h2><Link className="text-[15px] leading-[1.45] text-ink hover:text-display" href="/#platform">The platform</Link><Link className="text-[15px] leading-[1.45] text-ink hover:text-display" href="/#how-it-works">How it works</Link><Link className="text-[15px] leading-[1.45] text-ink hover:text-display" href="/signup">Courses &amp; workshops</Link><Link className="text-[15px] leading-[1.45] text-ink hover:text-display" href="/signup">Digital products</Link><Link className="text-[15px] leading-[1.45] text-ink hover:text-display" href="/signup">Creator storefront</Link></div>
        <div className="flex flex-col items-start gap-[14px]"><h2 className="mb-1 text-sm font-bold tracking-[.04em] text-muted">For creators</h2><Link className="text-[15px] leading-[1.45] text-ink hover:text-display" href="/#for-creators">Who it’s for</Link><Link className="text-[15px] leading-[1.45] text-ink hover:text-display" href="/signup">Start selling</Link><Link className="text-[15px] leading-[1.45] text-ink hover:text-display" href="/challenge">Onselli challenge</Link><Link className="text-[15px] leading-[1.45] text-ink hover:text-display" href="/pricing">Pricing</Link></div>
        <div className="flex flex-col items-start gap-[14px]"><h2 className="mb-1 text-sm font-bold tracking-[.04em] text-muted">Resources</h2><Link className="text-[15px] leading-[1.45] text-ink hover:text-display" href="/#how-it-works">Getting started</Link><Link className="text-[15px] leading-[1.45] text-ink hover:text-display" href="/#platform">Create an offer</Link><a className="text-[15px] leading-[1.45] text-ink hover:text-display" href="mailto:support@onselli.com?subject=Onselli%20support">Help &amp; support</a><a className="text-[15px] leading-[1.45] text-ink hover:text-display" href="mailto:support@onselli.com">Contact us</a></div>
        <div className="flex flex-col items-start gap-[14px]"><h2 className="mb-1 text-sm font-bold tracking-[.04em] text-muted">Legal</h2><Link className="text-[15px] leading-[1.45] text-ink hover:text-display" href="/legal/terms">Terms of Service</Link><Link className="text-[15px] leading-[1.45] text-ink hover:text-display" href="/legal/privacy">Privacy Policy</Link><Link className="text-[15px] leading-[1.45] text-ink hover:text-display" href="/legal/cookies">Cookie Policy</Link><a className="text-[15px] leading-[1.45] text-ink hover:text-display" href="mailto:support@onselli.com">support@onselli.com</a></div>
      </div>
      <div className="mt-9 flex items-end justify-between gap-8 border-t border-[#dce5d6] pt-5 max-[700px]:mt-[34px] max-[700px]:flex-col max-[700px]:items-start max-[700px]:gap-6">
        <Link href="/" className="flex min-w-0 flex-col items-start gap-[9px] max-[700px]:w-full max-[700px]:items-center max-[700px]:text-center"><Logo /><span className="text-sm text-muted max-[700px]:text-xs">Turn what you know into what you earn.</span></Link>
        <div className="flex max-w-full flex-col items-end gap-3 max-[700px]:w-full max-[700px]:items-center max-[700px]:gap-4 max-[700px]:text-center">
          <nav className="flex items-center gap-2" aria-label="Social media">
            <a className="grid size-9 place-items-center rounded-full border border-border-hover text-ink transition-colors hover:border-display hover:bg-[#eef6ef] hover:text-display" href="https://instagram.com/onsellihq" target="_blank" rel="noreferrer" aria-label="Instagram"><SocialIcon name="instagram"/></a>
            <a className="grid size-9 place-items-center rounded-full border border-border-hover text-ink transition-colors hover:border-display hover:bg-[#eef6ef] hover:text-display" href="https://x.com/onselli" target="_blank" rel="noreferrer" aria-label="X"><SocialIcon name="x"/></a>
            <a className="grid size-9 place-items-center rounded-full border border-border-hover text-ink transition-colors hover:border-display hover:bg-[#eef6ef] hover:text-display" href="https://www.linkedin.com/company/onselli" target="_blank" rel="noreferrer" aria-label="LinkedIn"><SocialIcon name="linkedin"/></a>
            <span className="grid size-9 place-items-center rounded-full border border-border-hover text-muted" aria-label="Facebook coming soon" title="Facebook link coming soon"><SocialIcon name="facebook"/></span>
            <span className="grid size-9 place-items-center rounded-full border border-border-hover text-muted" aria-label="TikTok coming soon" title="TikTok link coming soon"><SocialIcon name="tiktok"/></span>
            <span className="grid size-9 place-items-center rounded-full border border-border-hover text-muted" aria-label="Substack coming soon" title="Substack link coming soon"><SocialIcon name="substack"/></span>
          </nav>
          <small className="text-right text-xs text-muted max-[700px]:text-left max-[700px]:text-[11px]">© {new Date().getFullYear()} Acabeta Technologies Ltd. All Rights Reserved.</small>
        </div>
      </div>
    </div>
    </div>
  </footer>;
}
