'use client';
import Input from '@/app/components/ui/Input';

import { useEffect, useState } from 'react';
import { Mail, Send, Users } from 'lucide-react';
import CreatorNav from '../CreatorNav';
import { workspaceButtonClass, workspaceButtonOutlineClass } from '../workspaceStyles';

type Campaign = { id: string; name: string; subject: string; status: string; queuedCount: number; sentCount: number; deliveredCount: number; bouncedCount: number; complainedCount: number; createdAt: string };

export default function CreatorCampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [credits, setCredits] = useState(0);
  const [eligibleContacts, setEligibleContacts] = useState(0);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [previewText, setPreviewText] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [html, setHtml] = useState('<h1>Hello!</h1><p>Write your campaign message here.</p>');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function load() {
    const response = await fetch('/api/workspace/campaigns', { cache: 'no-store' });
    const data = await response.json();
    if (response.status === 402 && data.code === 'UPGRADE_REQUIRED') window.dispatchEvent(new Event('onselli:open-pricing'));
    if (!response.ok) throw new Error(data.error || 'Campaigns could not be loaded.');
    setCampaigns(data.campaigns); setCredits(data.credits); setEligibleContacts(data.eligibleContacts);
  }
  useEffect(() => { void load().catch((cause) => setError(cause instanceof Error ? cause.message : 'Campaigns could not be loaded.')); }, []);

  async function saveDraft(schedule = false) {
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/workspace/campaigns', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, subject, previewText, html }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save this draft.');
      if (schedule) {
        const queued = await fetch(`/api/workspace/campaigns/${data.campaign.id}/send`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scheduledAt: new Date(scheduledAt).toISOString() }) });
        const queuedData = await queued.json();
        if (!queued.ok) throw new Error(queuedData.error || 'Draft saved, but the schedule could not be created.');
      }
      setName(''); setSubject(''); setPreviewText(''); setScheduledAt(''); setNotice(schedule ? 'Campaign scheduled.' : 'Draft saved.'); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save this draft.'); }
    finally { setBusy(false); }
  }

  async function queueCampaign(campaignId: string) {
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/workspace/campaigns/${campaignId}/send`, { method: 'POST' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Campaign could not be queued.');
      setNotice(`Queued for ${data.queued.toLocaleString()} consented contacts.`); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Campaign could not be queued.'); }
    finally { setBusy(false); }
  }

  return <main className="min-h-screen bg-[var(--paper)]"><div className="grid min-h-screen grid-cols-[248px_minmax(0,1fr)] gap-0 max-[1100px]:grid-cols-[218px_minmax(0,1fr)] max-[850px]:grid-cols-1"><CreatorNav/><section className="min-w-0 px-[clamp(22px,4vw,58px)] pt-[clamp(22px,2.4vw,32px)] pb-[42px] max-[850px]:px-[22px] max-[850px]:pt-5 max-[850px]:pb-7">
    <header className="mb-[26px] flex items-end justify-between gap-[22px] max-[850px]:items-start max-[560px]:mb-4 max-[560px]:grid max-[560px]:gap-3.5"><div><span className="text-display text-[10px] font-extrabold uppercase tracking-[.15em]">Audience growth</span><h1 className="mt-2 mb-0 text-[clamp(32px,5vw,48px)] leading-[1.05] tracking-[-.06em]">Email campaigns</h1><p className="max-w-[650px] text-sm leading-[1.75] text-muted">Create a broadcast for contacts who have opted in to marketing emails.</p></div></header>
    <div className="mb-6 mt-6 grid grid-cols-2 gap-3 max-[560px]:gap-2">
      <article className="flex min-h-[136px] min-w-0 flex-col rounded-[14px] border border-[#dfe7e2] bg-white px-5 pt-[19px] pb-3 max-[700px]:min-h-[124px] max-[700px]:p-[14px]"><span className="flex items-center gap-2 text-[13px] font-medium leading-[1.4] text-[#68776e] max-[700px]:text-xs"><Users size={16} className="text-[#267148]"/> Opted-in contacts</span><strong className="my-[18px] text-[clamp(25px,2.2vw,32px)] font-semibold leading-[1.15] tracking-[-.04em] tabular-nums text-[#111827] max-[700px]:my-[14px] max-[700px]:text-[clamp(21px,5vw,26px)]">{eligibleContacts.toLocaleString()}</strong></article>
      <article className="flex min-h-[136px] min-w-0 flex-col rounded-[14px] border border-[#dfe7e2] bg-white px-5 pt-[19px] pb-3 max-[700px]:min-h-[124px] max-[700px]:p-[14px]"><span className="flex items-center gap-2 text-[13px] font-medium leading-[1.4] text-[#68776e] max-[700px]:text-xs"><Mail size={16} className="text-[#267148]"/> Prepaid email credits</span><strong className="my-[18px] text-[clamp(25px,2.2vw,32px)] font-semibold leading-[1.15] tracking-[-.04em] tabular-nums text-[#111827] max-[700px]:my-[14px] max-[700px]:text-[clamp(21px,5vw,26px)]">{credits.toLocaleString()}</strong></article>
    </div>
    {error && <p className="rounded-[9px] bg-[#fff0ef] px-[13px] py-[11px] text-xs text-[#a1261e]" role="alert">{error}</p>}{notice && <p className="my-3 rounded-[10px] bg-[#edf7ef] px-3 py-2.5 text-[11px] text-[#27653e]" role="status">{notice}</p>}
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(280px,.8fr)] gap-4 max-[850px]:grid-cols-1"><section className="rounded-2xl border border-[#e3e9e3] bg-white p-[22px] max-[560px]:p-4"><div className="mb-[19px] flex items-center justify-between gap-3"><div><h2 className="m-0 text-lg font-semibold leading-[1.3] text-[#111827]">New campaign</h2><p className="mt-1 mb-0 text-[13px] leading-[1.5] text-[#69736d]">Transactional messages stay separate from marketing broadcasts.</p></div></div>
      <label className="mb-[13px] grid gap-[7px] !text-[11px] font-bold text-[#111827]">Campaign name<Input className="w-full rounded-[10px] border border-[#dce5dd] bg-[#fbfcfb] px-3 py-[11px] !text-xs font-normal text-[#111827] outline-none focus:border-[#6b9c7b] focus:shadow-[0_0_0_3px_#26714818]" value={name} onChange={(event) => setName(event.target.value)} maxLength={120} placeholder="October newsletter"/></label>
      <label className="mb-[13px] grid gap-[7px] text-[11px] font-bold text-[#111827]">Subject line<Input className="w-full rounded-[10px] border border-[#dce5dd] bg-[#fbfcfb] px-3 py-[11px] text-xs font-normal text-[#111827] outline-none focus:border-[#6b9c7b] focus:shadow-[0_0_0_3px_#26714818]" value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={180} placeholder="Your subject line"/></label>
      <label className="mb-[13px] grid gap-[7px] text-[11px] font-bold text-[#111827]">Preview text <span className="font-medium text-[#89938b]">Optional</span><Input className="w-full rounded-[10px] border border-[#dce5dd] bg-[#fbfcfb] px-3 py-[11px] text-xs font-normal text-[#111827] outline-none focus:border-[#6b9c7b] focus:shadow-[0_0_0_3px_#26714818]" value={previewText} onChange={(event) => setPreviewText(event.target.value)} maxLength={240} placeholder="A short inbox preview"/></label>
      <label className="mb-[13px] grid gap-[7px] text-[11px] font-bold text-[#111827]">Schedule send <span className="font-medium text-[#89938b]">Optional</span><Input className="w-full rounded-[10px] border border-[#dce5dd] bg-[#fbfcfb] px-3 py-[11px] text-xs font-normal text-[#111827] outline-none focus:border-[#6b9c7b] focus:shadow-[0_0_0_3px_#26714818]" type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)}/></label>
      <label className="mb-[13px] grid gap-[7px] text-[11px] font-bold text-[#111827]">Email HTML<textarea className="w-full resize-y rounded-[10px] border border-[#dce5dd] bg-[#fbfcfb] px-3 py-[11px] font-mono text-[11px] leading-[1.5] text-[#111827] outline-none focus:border-[#6b9c7b] focus:shadow-[0_0_0_3px_#26714818]" value={html} onChange={(event) => setHtml(event.target.value)} rows={11} spellCheck={false}/></label>
      <p className="mt-0 mb-[15px] text-[13px] leading-[1.55] text-[#69736d]">Onselli adds an unsubscribe link automatically and checks consent again before each send.</p>
      <div className="flex flex-wrap items-center gap-2"><button className={`${workspaceButtonClass} gap-2`} onClick={() => void saveDraft()} disabled={busy || !name.trim() || !subject.trim() || !html.trim()}><Mail size={16}/>{busy ? 'Saving…' : 'Save draft'}</button>{scheduledAt && <button className={`${workspaceButtonClass} ${workspaceButtonOutlineClass} gap-2`} onClick={() => void saveDraft(true)} disabled={busy || !credits || !eligibleContacts || !name.trim() || !subject.trim() || !html.trim()}><Send size={15}/>{busy ? 'Scheduling…' : 'Save & schedule'}</button>}</div>
    </section><section className="rounded-2xl border border-[#e3e9e3] bg-white p-[22px] max-[560px]:p-4"><div className="mb-[19px] flex items-center justify-between gap-3"><div><h2 className="m-0 text-lg font-semibold leading-[1.3] text-[#111827]">Preview</h2><p className="mt-1 mb-0 text-[13px] leading-[1.5] text-[#69736d]">Scripts are disabled in the preview.</p></div></div><iframe className="h-[390px] w-full rounded-[10px] border border-[#e8ede8] bg-white" title="Campaign email preview" sandbox="" srcDoc={html} /></section></div>
    <section className="mt-[17px] rounded-2xl border border-[#e3e9e3] bg-white p-[22px] max-[560px]:p-4"><div className="mb-[19px] flex items-center justify-between gap-3"><div><h2 className="m-0 text-lg font-semibold leading-[1.3] text-[#111827]">Campaigns</h2><p className="mt-1 mb-0 text-[13px] leading-[1.5] text-[#69736d]">Only recipients with marketing consent enter the queue.</p></div></div>
      {campaigns.length ? <div className="grid">{campaigns.map((campaign) => <article key={campaign.id} className="grid grid-cols-[minmax(160px,1fr)_auto_repeat(3,70px)_auto] items-center gap-4 border-t border-[#edf0ed] py-3.5 max-[850px]:grid-cols-[minmax(140px,1fr)_auto_auto_auto] max-[560px]:grid-cols-[minmax(90px,1fr)_auto_auto] max-[560px]:gap-[9px]"><div className="grid min-w-0 gap-1"><strong className="overflow-hidden text-ellipsis whitespace-nowrap text-xs text-[#111827]">{campaign.name}</strong><span className="overflow-hidden text-ellipsis whitespace-nowrap text-[10px] text-[#7d887f]">{campaign.subject}</span><small className="overflow-hidden text-ellipsis whitespace-nowrap text-[10px] text-[#7d887f]">{new Date(campaign.createdAt).toLocaleDateString()}</small></div><span className="justify-self-start rounded-full bg-[#eef3ee] px-2 py-1 text-[9px] font-extrabold uppercase text-[#577260] max-[560px]:justify-self-end">{campaign.status}</span><div className="grid justify-items-center gap-[3px]"><strong className="text-xs text-[#111827]">{campaign.sentCount.toLocaleString()}</strong><small className="text-[9px] text-[#849087]">accepted</small></div><div className="grid justify-items-center gap-[3px] max-[560px]:hidden"><strong className="text-xs text-[#111827]">{campaign.deliveredCount.toLocaleString()}</strong><small className="text-[9px] text-[#849087]">delivered</small></div><div className="grid justify-items-center gap-[3px] max-[850px]:hidden"><strong className="text-xs text-[#111827]">{campaign.bouncedCount.toLocaleString()}</strong><small className="text-[9px] text-[#849087]">bounced</small></div>{campaign.status === 'draft' && <button className={`${workspaceButtonClass} ${workspaceButtonOutlineClass} flex items-center gap-1.5 whitespace-nowrap max-[850px]:col-span-full max-[850px]:justify-self-start`} disabled={busy || !credits || !eligibleContacts} onClick={() => void queueCampaign(campaign.id)}><Send size={15}/> Queue send</button>}</article>)}</div> : <div className="grid min-h-[130px] content-center justify-items-center gap-[7px] text-[11px] text-[#89948b]"><Mail size={22} className="text-[#47815a]"/><strong className="text-xs text-[#111827]">No campaigns yet</strong><span>Save your first campaign draft above.</span></div>}
    </section>{credits === 0 && <p className="mt-3.5 mb-0 rounded-[11px] border border-[#e3eae3] bg-[#f8faf8] px-[15px] py-[13px] text-[10px] leading-[1.6] text-[#758078]">Email uses prepaid credits so each creator’s quota cannot create an unplanned sending bill. To send your first campaign, contact <a className="font-bold text-[#236643]" href="mailto:support@onselli.com">Onselli support</a> to add credits.</p>}
  </section></div></main>;
}
