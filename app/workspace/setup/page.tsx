'use client';
import Input from '@/app/components/ui/Input';

import Link from 'next/link';
import { FormEvent, Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, CreditCard, Download, GraduationCap } from 'lucide-react';
import { authClient } from '@/src/server/auth/client';
import { WorkspaceAvatarPicker } from '@/app/components/WorkspaceAvatar';
import { workspaceAvatarPresetKey } from '@/src/shared/workspace-avatar-presets';

const makeSlug = (value: string) => value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);

const offerTypes = [
  { value: 'course', label: 'Course', detail: 'Teach a skill in clear, guided steps.', Icon: GraduationCap },
  { value: 'download', label: 'Digital download', detail: 'Share guides, templates, or resources.', Icon: Download },
  { value: 'payment_link', label: 'Workshop, service, or other offer', detail: 'Collect payment for an offer that is not a course or download.', Icon: CreditCard },
] as const;

type OfferKind = typeof offerTypes[number]['value'];

function CreatorSetupContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const newWorkspace = searchParams.get('newWorkspace') === '1';
  const [step, setStep] = useState(0);
  const [userId, setUserId] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [slug, setSlug] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [avatarKey, setAvatarKey] = useState(workspaceAvatarPresetKey('fern'));
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [offerKind, setOfferKind] = useState<OfferKind | ''>('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data: auth } = await authClient.getSession();
        if (!active) return;
        if (!auth?.user) { router.replace('/login'); return; }
        if (!(auth.user as typeof auth.user & { onboardingCompletedAt?: Date | null }).onboardingCompletedAt) { router.replace('/onboarding'); return; }
        setUserId(auth.user.id);
        setDisplayName(auth.user.name ?? '');
        const response = await fetch(`/api/workspace/setup${newWorkspace ? '?newWorkspace=1' : ''}`, { cache: 'no-store' });
        const result = await response.json().catch(() => ({}));
        if (!active) return;
        if (!response.ok) { setError(result.error ?? 'Creator setup is temporarily unavailable. Check your connection and try again.'); setLoading(false); return; }
        if (result.exists) { router.replace('/workspace'); return; }
        setLoading(false);
      } catch {
        if (active) { setError('We couldn’t connect to your creator setup. Check your connection and refresh to try again.'); setLoading(false); }
      }
    };
    void load();
    return () => { active = false; };
  }, [newWorkspace, router]);

  function nextFromIdentity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (displayName.trim().length < 2) { setError('Enter a creator or brand name with at least 2 characters.'); return; }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length < 2) { setError('Use at least 2 lowercase letters or numbers. You can separate words with hyphens.'); return; }
    setStep(1);
  }

  async function finishSetup(offerChoice: OfferKind | '' = offerKind) {
    if (busy) return;
    setError('');
    if (!userId) { setError('Your session is missing. Sign in again to continue.'); return; }
    setBusy(true);
    try {
      const response = await fetch('/api/workspace/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName, slug, headline, bio, avatarKey, newWorkspace }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (result.field === 'slug') setStep(0);
        setError(result.error ?? 'We couldn’t save your creator page. Your answers are still here—please try again.');
        return;
      }
      if (offerChoice) router.push(`/workspace/products?kind=${offerChoice}`);
      else router.push('/workspace');
      router.refresh();
    } catch {
      setError('We couldn’t connect to save your creator page. Your answers are still here—check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  function skipIntroduction() {
    setHeadline('');
    setBio('');
    setError('');
    setStep(2);
  }

  function finishLater() {
    setOfferKind('');
    void finishSetup('');
  }

  if (loading) return <main className="grid min-h-svh content-center justify-items-center gap-[14px] bg-[#f7faf7] text-[#69786f]"><img className="h-auto max-h-[30px] w-[76px] object-contain" src="/logo.png" alt="Onselli" /><p className="text-[13px]">Preparing your creator setup…</p></main>;

  return (
    <main className="min-h-svh bg-[var(--ui-color-surface)] text-[#111827]">
      <section className="grid min-h-svh w-full min-w-0 grid-rows-[auto_1fr_auto] px-[clamp(25px,6vw,92px)] pt-7 pb-[22px] max-[900px]:px-[35px] max-[720px]:min-h-svh max-[720px]:px-[22px] max-[720px]:pt-[18px] max-[720px]:pb-[17px] max-[380px]:px-[17px]" aria-labelledby="creator-onboard-title">
        <header className="flex items-center justify-between text-[13px] font-semibold text-[#64736a] max-[720px]:text-xs"><div className="flex items-center gap-4"><Link href="/" className="inline-flex w-max items-center" aria-label="Onselli home"><img className="h-auto max-h-[30px] w-20 object-contain max-[720px]:w-[74px] max-[720px]:max-h-7" src="/logo.png" alt="Onselli" /></Link><span className="border-l border-[#e2e9e3] pl-4 text-xs font-semibold text-[#627168]">Creator setup</span></div><Link href="/" className="rounded-[9px] px-3 py-[9px] text-xs font-semibold text-[#63746a] transition-[background-color,color] duration-[160ms] hover:bg-[#f1f5f1] hover:text-[#1c5c3c] focus-visible:outline-3 focus-visible:outline-offset-[3px] focus-visible:outline-[rgba(36,112,67,.23)]">Exit setup</Link></header>
        <div className="w-full max-w-[660px] justify-self-center self-center py-[38px] pb-12 max-[720px]:max-w-[540px] max-[720px]:self-start max-[720px]:py-[27px] max-[720px]:pb-[30px]">
          <div className="mb-10 max-[720px]:mb-7" aria-label={`Step ${step + 1} of 3`}>
            <div className="mb-[11px] flex justify-between gap-3 text-[11px] font-semibold text-[#6b7a70]"><span className="text-[10px] font-extrabold tracking-[.09em] text-[#33744d]">STEP {step + 1} OF 3</span><span>{step === 0 ? 'Your page' : step === 1 ? 'Your introduction' : 'Your first offer'}</span></div>
            <div className="h-1 overflow-hidden rounded-full bg-[#e9eee9]"><span className="block h-full rounded-[inherit] bg-[#1a6941] transition-[width] duration-300 ease-in-out" style={{ width: `${((step + 1) / 3) * 100}%` }} /></div>
          </div>

          {step === 0 && <form className="flex min-h-[400px] flex-col max-[720px]:min-h-0" onSubmit={nextFromIdentity}>
            <div className="mb-7 max-[720px]:mb-[23px]"><span className="mb-3 inline-block text-[11px] font-[750] tracking-[.1em] text-[#568066]">01</span><h2 className="mb-2.5 text-[clamp(28px,3.2vw,38px)] font-[650] leading-[1.12] tracking-[-.05em] text-[#111827] max-[720px]:text-[30px] max-[380px]:text-[27px]" id="creator-onboard-title">Let’s create your page.</h2><p className="m-0 max-w-[520px] text-sm leading-[1.65] text-[#718078] max-[720px]:text-[13px]">Start with a name and a simple address people can remember.</p></div>
            <div className="grid gap-5 max-[720px]:gap-[17px]">
              <div className="grid gap-2"><label className="flex justify-between gap-[14px] text-[13px] font-bold text-[#111827]" htmlFor="creator-name">Creator or brand name <span className="text-[11px] font-normal text-[#849087]">Required</span></label><Input className="h-[52px] w-full box-border rounded-full border border-[#dce5dd] bg-[#fcfdfc] px-5 text-sm text-[#111827] transition-[border-color,box-shadow,background-color] duration-[160ms] placeholder:text-[#9aa69d] focus:border-[#458463] focus:bg-[var(--ui-color-surface)] focus:outline-none focus:shadow-[0_0_0_3px_rgba(41,113,69,.1)] max-[720px]:h-[50px]" id="creator-name" value={displayName} onChange={event => { setDisplayName(event.target.value); setSlug(makeSlug(event.target.value)); }} autoComplete="organization" required minLength={2} maxLength={100} placeholder="e.g. The Creative Studio" autoFocus /></div>
              <div className="grid gap-2"><label className="flex justify-between gap-[14px] text-[13px] font-bold text-[#111827]" htmlFor="creator-slug">Your page address <span className="text-[11px] font-normal text-[#849087]">Required</span></label><div className="flex h-[52px] items-center rounded-full border border-[#dce5dd] bg-[#fcfdfc] px-5 text-[13px] text-[#819087] transition-[border-color,box-shadow,background-color] duration-[160ms] focus-within:border-[#458463] focus-within:bg-[var(--ui-color-surface)] focus-within:shadow-[0_0_0_3px_rgba(41,113,69,.1)] max-[720px]:h-[50px]"><span>onselli.com/c/</span><Input className="h-full min-w-0 flex-1 border-0 bg-transparent pl-0.5 pr-0 font-semibold text-[#111827] outline-none shadow-none" id="creator-slug" value={slug} onChange={event => setSlug(makeSlug(event.target.value))} required minLength={2} maxLength={70} pattern="[a-z0-9]+(-[a-z0-9]+)*" aria-describedby="creator-slug-help" /></div><small className="justify-self-end text-[11px] font-normal text-[#849087]" id="creator-slug-help">Lowercase letters, numbers, and hyphens. You can change this later.</small></div>
              <WorkspaceAvatarPicker value={avatarKey} previewUrl={avatarPreview} onChange={(key, url) => { setAvatarKey(key); setAvatarPreview(url); }} onBusyChange={setAvatarBusy}/>
            </div>
            <StepError error={error} />
            <div className="mt-auto flex items-center justify-end gap-[15px] pt-[30px] max-[720px]:pt-[25px]"><button className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-[9px] rounded-full border border-transparent bg-[#124b31] px-[19px] text-[13px] font-bold text-[var(--ui-color-surface)] shadow-[0_5px_14px_rgba(18,75,49,.11)] transition-[transform,background-color,border-color,box-shadow] duration-[160ms] hover:-translate-y-px hover:bg-[#0d5b38] hover:shadow-[0_8px_18px_rgba(18,75,49,.16)] disabled:cursor-wait disabled:opacity-[.65] focus-visible:outline-3 focus-visible:outline-offset-[3px] focus-visible:outline-[rgba(36,112,67,.23)]" type="submit" disabled={avatarBusy}>{avatarBusy ? 'Uploading…' : 'Continue'} <ArrowRight size={16} /></button></div>
          </form>}

          {step === 1 && <form className="flex min-h-[400px] flex-col max-[720px]:min-h-0" onSubmit={event => { event.preventDefault(); setError(''); setStep(2); }}>
            <div className="mb-7 max-[720px]:mb-[23px]"><span className="mb-3 inline-block text-[11px] font-[750] tracking-[.1em] text-[#568066]">02</span><h2 className="mb-2.5 text-[clamp(28px,3.2vw,38px)] font-[650] leading-[1.12] tracking-[-.05em] text-[#111827] max-[720px]:text-[30px] max-[380px]:text-[27px]" id="creator-onboard-title">Tell people what you do.</h2><p className="m-0 max-w-[520px] text-sm leading-[1.65] text-[#718078] max-[720px]:text-[13px]">A short introduction helps the right learners know they’re in the right place. You can skip this and add it later.</p></div>
            <div className="grid gap-5 max-[720px]:gap-[17px]">
              <div className="grid gap-2"><label className="flex justify-between gap-[14px] text-[13px] font-bold text-[#111827]" htmlFor="creator-headline">What do you help people do? <span className="text-[11px] font-normal text-[#849087]">Optional</span></label><Input className="h-[52px] w-full box-border rounded-full border border-[#dce5dd] bg-[#fcfdfc] px-5 text-sm text-[#111827] transition-[border-color,box-shadow,background-color] duration-[160ms] placeholder:text-[#9aa69d] focus:border-[#458463] focus:bg-[var(--ui-color-surface)] focus:outline-none focus:shadow-[0_0_0_3px_rgba(41,113,69,.1)] max-[720px]:h-[50px]" id="creator-headline" value={headline} onChange={event => setHeadline(event.target.value)} maxLength={160} placeholder="I help new founders build a clear brand" /></div>
              <div className="grid gap-2"><label className="flex justify-between gap-[14px] text-[13px] font-bold text-[#111827]" htmlFor="creator-bio">A little about your work <span className="text-[11px] font-normal text-[#849087]">Optional</span></label><textarea className="min-h-28 w-full box-border resize-y rounded-[26px] border border-[#dce5dd] bg-[#fcfdfc] px-5 py-[17px] text-sm leading-[1.6] text-[#111827] transition-[border-color,box-shadow,background-color] duration-[160ms] placeholder:text-[#9aa69d] focus:border-[#458463] focus:bg-[var(--ui-color-surface)] focus:outline-none focus:shadow-[0_0_0_3px_rgba(41,113,69,.1)]" id="creator-bio" value={bio} onChange={event => setBio(event.target.value)} maxLength={1500} rows={4} placeholder="Share what you teach, who you help, and what learners can expect." /><small className="justify-self-end text-[11px] font-normal text-[#849087]">{bio.length}/1,500</small></div>
            </div>
            <StepError error={error} />
            <div className="mt-auto flex items-center justify-between gap-[15px] pt-[30px] max-[720px]:pt-[25px]"><button className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-[9px] rounded-full border-0 bg-transparent px-2 text-[13px] font-bold text-[#65756c] transition-colors hover:bg-[#f2f6f2] hover:text-[#1b5a38] focus-visible:outline-3 focus-visible:outline-offset-[3px] focus-visible:outline-[rgba(36,112,67,.23)]" type="button" onClick={() => { setError(''); setStep(0); }}><ArrowLeft size={16} /> Back</button><div className="flex items-center gap-[19px] max-[380px]:gap-[11px]"><button className="cursor-pointer border-0 bg-transparent py-2.5 text-xs font-semibold text-[#66766c] hover:text-[#145336] hover:underline hover:underline-offset-[3px] disabled:cursor-wait disabled:opacity-[.55] focus-visible:outline-3 focus-visible:outline-offset-[3px] focus-visible:outline-[rgba(36,112,67,.23)]" type="button" onClick={skipIntroduction}>Skip for now</button><button className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-[9px] rounded-full border border-transparent bg-[#124b31] px-[19px] text-[13px] font-bold text-[var(--ui-color-surface)] shadow-[0_5px_14px_rgba(18,75,49,.11)] transition-[transform,background-color,border-color,box-shadow] duration-[160ms] hover:-translate-y-px hover:bg-[#0d5b38] hover:shadow-[0_8px_18px_rgba(18,75,49,.16)] focus-visible:outline-3 focus-visible:outline-offset-[3px] focus-visible:outline-[rgba(36,112,67,.23)] max-[380px]:px-[15px]" type="submit">Continue <ArrowRight size={16} /></button></div></div>
          </form>}

          {step === 2 && <div className="flex min-h-[400px] flex-col max-[720px]:min-h-0">
            <div className="mb-7 max-[720px]:mb-[23px]"><span className="mb-3 inline-block text-[11px] font-[750] tracking-[.1em] text-[#568066]">03</span><h2 className="mb-2.5 text-[clamp(28px,3.2vw,38px)] font-[650] leading-[1.12] tracking-[-.05em] text-[#111827] max-[720px]:text-[30px] max-[380px]:text-[27px]" id="creator-onboard-title">What might you share first?</h2><p className="m-0 max-w-[520px] text-sm leading-[1.65] text-[#718078] max-[720px]:text-[13px]">We’ll take you to the right starting point. Not sure yet? You can decide later.</p></div>
            <div className="grid grid-cols-2 gap-2.5 max-[900px]:gap-[9px] max-[720px]:grid-cols-1" role="group" aria-label="Choose your first offer type">
              {offerTypes.map(({ value, label, detail, Icon }) => <button key={value} type="button" aria-pressed={offerKind === value} className={`flex min-h-20 min-w-0 cursor-pointer items-center gap-3 rounded-[13px] border px-[13px] py-[13px] text-left transition-[border-color,background-color,box-shadow,transform] duration-[160ms] hover:-translate-y-px hover:border-[#b8cfbd] hover:bg-[#fbfdfb] focus-visible:outline-3 focus-visible:outline-offset-[3px] focus-visible:outline-[rgba(36,112,67,.23)] max-[900px]:gap-[9px] max-[900px]:p-[11px] max-[720px]:min-h-[68px] ${offerKind === value ? 'border-[#39805a] bg-[#f1f8f2] shadow-[0_0_0_2px_rgba(57,128,90,.1)]' : 'border-[#e1e8e2] bg-[var(--ui-color-surface)]'}`} onClick={() => setOfferKind(value)}><span className="grid h-[38px] w-[38px] flex-none place-items-center rounded-[11px] bg-[#eff5f0] text-[#286141]"><Icon size={19} /></span><span className="grid min-w-0 flex-1 gap-1"><strong className="text-xs font-bold text-[#111827]">{label}</strong><small className="text-[10px] leading-[1.4] text-[#7d8981]">{detail}</small></span><span className={`grid h-[19px] w-[19px] flex-none place-items-center rounded-full border-[1.5px] text-[var(--ui-color-surface)] ${offerKind === value ? 'border-[#286141] bg-[#286141]' : 'border-[#cbd6cd]'}`} aria-hidden="true">{offerKind === value && <Check size={13} />}</span></button>)}
            </div>
            <p className="mt-[17px] mb-0 rounded-[11px] bg-[#f5f8f5] px-[14px] py-3 text-[11px] leading-[1.55] text-[#69786f]">You can set up payouts later. Bachs onboarding is required before you can collect payments.</p>
            <StepError error={error} />
            <div className="mt-auto flex items-center justify-between gap-[15px] pt-[30px] max-[720px]:pt-[25px]"><button className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-[9px] rounded-full border-0 bg-transparent px-2 text-[13px] font-bold text-[#65756c] transition-colors hover:bg-[#f2f6f2] hover:text-[#1b5a38] focus-visible:outline-3 focus-visible:outline-offset-[3px] focus-visible:outline-[rgba(36,112,67,.23)]" type="button" onClick={() => { setError(''); setStep(1); }}><ArrowLeft size={16} /> Back</button><div className="flex items-center gap-[19px] max-[380px]:gap-[11px]"><button className="cursor-pointer border-0 bg-transparent py-2.5 text-xs font-semibold text-[#66766c] hover:text-[#145336] hover:underline hover:underline-offset-[3px] disabled:cursor-wait disabled:opacity-[.55] focus-visible:outline-3 focus-visible:outline-offset-[3px] focus-visible:outline-[rgba(36,112,67,.23)]" type="button" disabled={busy} onClick={finishLater}>Skip for now</button><button className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-[9px] rounded-full border border-transparent bg-[#124b31] px-[19px] text-[13px] font-bold text-[var(--ui-color-surface)] shadow-[0_5px_14px_rgba(18,75,49,.11)] transition-[transform,background-color,border-color,box-shadow] duration-[160ms] hover:-translate-y-px hover:bg-[#0d5b38] hover:shadow-[0_8px_18px_rgba(18,75,49,.16)] disabled:cursor-wait disabled:opacity-[.65] focus-visible:outline-3 focus-visible:outline-offset-[3px] focus-visible:outline-[rgba(36,112,67,.23)] max-[380px]:px-[15px]" type="button" disabled={busy} onClick={() => void finishSetup()}>{busy ? 'Saving your page…' : offerKind ? 'Create first offer' : 'Finish setup'}{!busy && <ArrowRight size={16} />}</button></div></div>
          </div>}
        </div>
        <footer className="flex items-center justify-center gap-[5px] text-[10px] text-[#89948c] max-[720px]:flex-wrap"><span>By continuing, you agree to Onselli’s</span><Link className="font-semibold text-[#506a58] underline-offset-2" href="/legal/terms">Terms</Link><span>and</span><Link className="font-semibold text-[#506a58] underline-offset-2" href="/legal/privacy">Privacy Policy</Link></footer>
      </section>
    </main>
  );
}

export default function CreatorSetupPage() {
  return <Suspense fallback={<main className="grid min-h-svh content-center justify-items-center gap-[14px] bg-[#f7faf7] text-[#69786f]"><img className="h-auto max-h-[30px] w-[76px] object-contain" src="/logo.png" alt="Onselli" /><p className="text-[13px]">Preparing your creator setup…</p></main>}><CreatorSetupContent /></Suspense>;
}

function StepError({ error }: { error: string }) {
  return error ? <p className="mt-[18px] mb-0 rounded-[11px] border border-[#f0d4ce] bg-[#fff5f3] px-[13px] py-[11px] text-xs leading-[1.5] text-[#a54538]" role="alert">{error}</p> : null;
}
