'use client';
import Input from '@/app/components/ui/Input';

import { WorkspaceTopbar } from '@/app/workspace/WorkspaceTopbar';


import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, LoaderCircle, Plus, X } from 'lucide-react';
import Button from '@/app/components/ui/Button';
import { PLAN_CATALOG, type PlanId } from '@/src/server/billing/plans';
import CreatorNav from '../CreatorNav';
import PricingModal from '../PricingModal';
import { useCreatorWorkspaceIdentity } from '../CreatorWorkspaceIdentity';
import { WorkspaceAvatar, WorkspaceAvatarPicker } from '@/app/components/WorkspaceAvatar';
import { workspaceAvatarPresetKey } from '@/src/shared/workspace-avatar-presets';

type WorkspaceDraft = { displayName: string; slug: string; headline: string };
const makeSlug = (value: string) => value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);

export default function WorkspacesPage() {
  const router = useRouter();
  const { workspaces, workspaceCount, activeWorkspaceId, planId, billingEnabled } = useCreatorWorkspaceIdentity();
  const plan = PLAN_CATALOG[planId as PlanId];
  const limit = plan.maxWorkspaces;
  const [showForm, setShowForm] = useState(false);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [draft, setDraft] = useState<WorkspaceDraft>({ displayName: '', slug: '', headline: '' });
  const [avatarKey, setAvatarKey] = useState(workspaceAvatarPresetKey('fern'));
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [switchingId, setSwitchingId] = useState('');
  const [error, setError] = useState('');
  const atLimit = workspaceCount >= limit;

  function startCreate() {
    if (atLimit) { setPricingOpen(true); return; }
    setError(''); setShowForm(true);
  }

  async function createWorkspace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy || avatarBusy) return;
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/workspace/setup', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...draft, avatarKey, newWorkspace: true }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (result.code === 'WORKSPACE_LIMIT') { setShowForm(false); setPricingOpen(true); return; }
        throw new Error(result.error || 'We could not create this workspace. Try again.');
      }
      window.location.assign('/workspace');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'We could not create this workspace. Try again.'); }
    finally { setBusy(false); }
  }

  async function selectWorkspace(id: string) {
    if (id === activeWorkspaceId || switchingId) { if (id === activeWorkspaceId) router.push('/workspace'); return; }
    setSwitchingId(id); setError('');
    try {
      const response = await fetch('/api/workspace/workspaces', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ workspaceId: id }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'We could not open this workspace. Try again.');
      window.location.assign('/workspace');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'We could not open this workspace. Try again.'); setSwitchingId(''); }
  }

  return <main className="creator-dashboard creator-dashboard--reference grid min-h-dvh min-w-0 grid-cols-[270px_minmax(0,1fr)] bg-white font-[var(--font-manrope)] text-[#111827] has-[.is-collapsed]:grid-cols-[76px_minmax(0,1fr)] max-[1023px]:block max-[1023px]:min-h-dvh max-[1023px]:overflow-x-clip"><CreatorNav/><div className="creator-dashboard__main min-w-0 bg-white max-[1023px]:w-full"><WorkspaceTopbar variant="reference"><div className="creator-breadcrumb flex min-w-0 max-w-full flex-wrap items-center gap-[11px] text-[13px] tracking-[.005em] text-[#99a29c] max-[850px]:gap-1.5 max-[850px]:text-xs max-[850px]:[&>strong]:min-w-0 max-[850px]:[&>strong]:[overflow-wrap:anywhere] [&>strong]:font-bold [&>strong]:text-[#111827]"><span>Workspace</span><span aria-hidden="true">/</span><strong>Workspaces</strong></div></WorkspaceTopbar><div className="min-h-screen min-w-0 bg-[#fbfcfb] px-[clamp(20px,4vw,58px)] pt-9 pb-16 max-[850px]:min-h-[calc(100vh-58px)] max-[850px]:px-[22px] max-[850px]:pt-7 max-[850px]:pb-12 max-[600px]:px-4 max-[600px]:pt-[22px] max-[600px]:pb-9">
    <header className="relative isolate z-10 mx-auto mb-[18px] flex max-w-[1080px] flex-row-reverse items-center justify-between gap-6 max-[600px]:flex-col max-[600px]:items-start max-[600px]:gap-2.5"><h1 className="sr-only">Your workspaces</h1><Button variant="primary" icon={<Plus size={17}/>} className="!relative !z-10 !inline-flex !h-11 !min-h-11 !w-fit !min-w-0 !shrink-0 !items-center !justify-center !gap-2 !rounded-[10px] !border !border-[#07573d] !bg-[#07573d] !px-[17px] !text-sm !font-semibold !leading-none !whitespace-nowrap !text-white hover:!border-[#064731] hover:!bg-[#064731] disabled:!cursor-wait disabled:!opacity-65 max-[600px]:!min-h-[42px] max-[600px]:self-end" onClick={startCreate}>Add workspace</Button><p className="m-0 max-w-none text-right text-xs text-[#758078] max-[600px]:text-left">{workspaceCount} of {limit} {limit === 1 ? 'workspace' : 'workspaces'} on your {plan.name} plan</p></header>
    {showForm && <section className="mx-auto mb-[18px] max-w-[1080px] rounded-[14px] border border-[#e4e9e5] bg-white p-6 max-[600px]:p-[17px]" aria-labelledby="new-workspace-title">
      <div className="flex items-start justify-between gap-4 border-b border-[#edf0ed] pb-[19px]"><div><h2 className="m-0 text-[19px] font-semibold text-[#111827]" id="new-workspace-title">Add a new workspace</h2><p className="mt-1.5 mb-0 text-[13px] text-[#758078]">Give this brand its own storefront and dashboard.</p></div><button type="button" className="grid h-[34px] w-[34px] flex-none place-items-center rounded-[9px] border border-[#e3e8e4] bg-white text-[#68766d] hover:bg-[#f4f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#458566]" aria-label="Cancel creating workspace" onClick={() => { setShowForm(false); setError(''); }}><X size={18}/></button></div>
      <form onSubmit={createWorkspace} className="grid grid-cols-2 gap-5 pt-5 max-[600px]:grid-cols-1 max-[600px]:gap-4">
        <div className="col-span-full min-w-0 max-[600px]:col-span-1"><WorkspaceAvatarPicker value={avatarKey} previewUrl={avatarPreview} onChange={(key, url) => { setAvatarKey(key); setAvatarPreview(url); }} onBusyChange={setAvatarBusy}/></div>
        <label className="grid min-w-0 content-start gap-2"><span className="text-[13px] font-semibold text-[#111827]">Workspace name</span><Input className="h-[46px] w-full min-w-0 rounded-[9px] border border-[#dce4de] bg-white px-[13px] text-sm text-[#111827] focus:border-[#458566] focus:outline-none focus:shadow-[0_0_0_3px_#0a57381a]" value={draft.displayName} onChange={(event) => setDraft((current) => ({ ...current, displayName: event.target.value, slug: makeSlug(event.target.value) }))} required minLength={2} maxLength={100} placeholder="e.g. Northwind Studio" autoComplete="organization"/></label>
        <label className="grid min-w-0 content-start gap-2"><span className="text-[13px] font-semibold text-[#111827]">Workspace URL</span><div className="flex h-[46px] min-w-0 items-center gap-2 rounded-[9px] border border-[#dce4de] bg-white px-[13px] focus-within:border-[#458566] focus-within:shadow-[0_0_0_3px_#0a57381a]"><span className="flex-none text-xs text-[#758078]">onselli.com/c/</span><Input className="w-full min-w-0 border-0 bg-transparent text-sm text-[#111827] outline-none" value={draft.slug} onChange={(event) => setDraft((current) => ({ ...current, slug: makeSlug(event.target.value) }))} required minLength={3} maxLength={30} pattern="[a-z0-9]+(-[a-z0-9]+)*"/><Check size={17} className="flex-none text-[#32754c]"/></div><small className="text-[11px] text-[#7d8981]">Letters, numbers, and dashes only.</small></label>
        <label className="grid min-w-0 content-start gap-2"><span className="text-[13px] font-semibold text-[#111827]">Short description <em className="ml-1.5 text-[11px] font-normal not-italic text-[#87938b]">Optional</em></span><Input className="h-[46px] w-full min-w-0 rounded-[9px] border border-[#dce4de] bg-white px-[13px] text-sm text-[#111827] focus:border-[#458566] focus:outline-none focus:shadow-[0_0_0_3px_#0a57381a]" value={draft.headline} onChange={(event) => setDraft((current) => ({ ...current, headline: event.target.value }))} maxLength={160} placeholder="What does this brand help people do?"/></label>
        {error && <p className="col-span-full mx-auto my-0 w-full max-w-[1080px] rounded-[9px] border border-[#f0d1cb] bg-[#fff8f6] px-[13px] py-[11px] text-[13px] text-[#9b4335] max-[600px]:col-span-1" role="alert">{error}</p>}
        <div className="col-span-full flex justify-end gap-2.5 pt-1 max-[600px]:col-span-1 max-[600px]:justify-stretch max-[600px]:[&>*]:flex-1"><Button variant="secondary" className="!min-h-[42px] !rounded-[9px] !border !border-[#dce4de] !bg-white !px-[14px] !text-[13px] !font-medium !text-[#111827]" onClick={() => setShowForm(false)}>Cancel</Button><Button variant="primary" size="md" className="!inline-flex !min-h-11 !items-center !justify-center !gap-2 !rounded-[10px] !border !border-[#07573d] !bg-[#07573d] !px-[17px] !text-sm !font-semibold !text-white hover:!border-[#064731] hover:!bg-[#064731] disabled:!cursor-wait disabled:!opacity-65" type="submit" disabled={busy || avatarBusy}>{busy ? <><LoaderCircle size={16} className="animate-spin"/> Creating…</> : <>Create workspace <ArrowRight size={16}/></>}</Button></div>
      </form>
    </section>}
    {!showForm && error && <p className="mx-auto my-4 max-w-[1080px] rounded-[9px] border border-[#f0d1cb] bg-[#fff8f6] px-[13px] py-[11px] text-[13px] text-[#9b4335]" role="alert">{error}</p>}
    <section className="mx-auto grid max-w-[1080px] gap-3" aria-label="Your workspaces">{workspaces.map((workspace) => <button type="button" key={workspace.id} className={`flex min-h-[94px] w-full items-center gap-4 rounded-[14px] border border-[#e4e9e5] bg-white px-5 py-4 text-left text-inherit transition-colors hover:border-[#b9d5c4] hover:bg-[#fcfefc] disabled:cursor-wait max-[600px]:min-h-20 max-[600px]:gap-3 max-[600px]:p-[13px] ${workspace.id === activeWorkspaceId ? 'border-[#b9d5c4] bg-[#fcfefc]' : ''}`} onClick={() => void selectWorkspace(workspace.id)} disabled={Boolean(switchingId)}>
      <WorkspaceAvatar src={workspace.logoUrl} fallbackSeed={workspace.id} className="!h-[46px] !w-[46px] !flex-none !rounded-[11px] !bg-[#edf4ef] !text-lg !font-semibold !text-[#14563d] max-[600px]:!h-10 max-[600px]:!w-10"/><span className="grid min-w-0 flex-1 gap-[5px]"><strong className="flex items-center gap-2.5 overflow-hidden text-ellipsis whitespace-nowrap text-base font-semibold text-[#111827] max-[600px]:text-sm">{workspace.displayName}{workspace.id === activeWorkspaceId && <small className="rounded-[5px] bg-[#edf4ef] px-[7px] py-[3px] text-[10px] font-semibold text-[#276747]">Current</small>}</strong><span className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] text-[#758078] max-[600px]:text-[11px]">onselli.com/c/{workspace.slug}</span></span><span className="text-[#68766d]">{switchingId === workspace.id ? <LoaderCircle size={19} className="animate-spin"/> : <ArrowRight size={19}/>}</span>
    </button>)}</section>
  </div></div><PricingModal open={pricingOpen} onOpen={() => setPricingOpen(true)} onClose={() => setPricingOpen(false)} trigger={<button className="fixed left-[-10000px] h-px w-px opacity-0" aria-hidden="true" tabIndex={-1} type="button"/>} currentPlan={planId} billingEnabled={billingEnabled}/></main>;
}
