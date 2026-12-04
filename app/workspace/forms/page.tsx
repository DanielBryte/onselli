'use client';
import Input from '@/app/components/ui/Input';

import { WorkspaceTopbar } from '@/app/workspace/WorkspaceTopbar';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ClipboardList, Copy, FilePlus2, Plus, Search } from 'lucide-react';
import CreatorNav from '../CreatorNav';
import type { FormField } from '@/src/server/forms/validation';
import { workspaceContentClass, workspacePrimaryActionClass } from '../workspaceStyles';

type FormRow = { id: string; title: string; slug: string; status: string; submissionsCount: number; createdAt: string; updatedAt: string };
type TemplateId = 'contact' | 'lead' | 'service' | 'event' | 'feedback';
const field = (id: string, type: FormField['type'], label: string, required = false, options?: string[]): FormField => ({ id, type, label, required, options });
const templates: { id: TemplateId; title: string; detail: string; fields: FormField[] }[] = [
  { id: 'contact', title: 'Contact us', detail: 'A simple way for customers to reach you.', fields: [field('name','short_text','Your name',true), field('email','email','Email address',true), field('message','long_text','How can we help?',true)] },
  { id: 'lead', title: 'Lead capture', detail: 'Start a conversation with a new prospect.', fields: [field('name','short_text','Your name',true), field('email','email','Work email',true), field('phone','phone','Phone number'), field('goal','long_text','What are you looking to achieve?')] },
  { id: 'service', title: 'Service request or quote', detail: 'Learn what a potential customer needs.', fields: [field('name','short_text','Your name',true), field('email','email','Email address',true), field('service','dropdown','Which service do you need?',true,['Consulting','Design','Other']), field('budget','dropdown','Estimated budget',false,['Under ₦50,000','₦50,000–₦200,000','Over ₦200,000']), field('details','long_text','Tell us about the project',true)] },
  { id: 'event', title: 'Event registration', detail: 'Collect attendee details and preferences.', fields: [field('name','short_text','Attendee name',true), field('email','email','Email address',true), field('date','date','Preferred date'), field('attendance','single_choice','How will you attend?',true,['In person','Online'])] },
  { id: 'feedback', title: 'Feedback', detail: 'Gather structured feedback from your audience.', fields: [field('email','email','Email address'), field('rating','single_choice','How was your experience?',true,['Excellent','Good','Okay','Needs improvement']), field('feedback','long_text','What could we do better?',true)] },
];
const makeSlug = (value: string) => value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100);

export default function FormsPage() {
  const [rows, setRows] = useState<FormRow[]>([]);
  const [creatorSlug, setCreatorSlug] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState<TemplateId | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  useEffect(() => {
    let active = true;
    void fetch('/api/workspace/forms', { cache: 'no-store' }).then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Your forms could not be loaded.');
      if (active) { setRows(data.forms); setCreatorSlug(data.creatorSlug); }
    }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Your forms could not be loaded.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const visible = useMemo(() => rows.filter((row) => row.title.toLowerCase().includes(query.toLowerCase())), [rows, query]);
  async function create(template: typeof templates[number]) {
    setCreating(template.id); setError('');
    const title = template.title;
    const response = await fetch('/api/workspace/forms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, slug: makeSlug(title) + '-' + crypto.randomUUID().slice(0, 4), fields: template.fields, settings: { description: '', buttonText: 'Submit', successMessage: 'Thanks for reaching out.', notificationEmails: [], onePerEmail: false, poweredBy: true } }) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) { setError(result.error || 'Could not create the form.'); setCreating(null); return; }
    window.location.assign('/workspace/forms/' + result.form.id);
  }
  async function copyLink(row: FormRow) {
    await navigator.clipboard.writeText(new URL('/c/' + creatorSlug + '/f/' + row.slug, window.location.origin).toString());
  }
  return <main className="creator-dashboard grid min-h-dvh min-w-0 grid-cols-[270px_minmax(0,1fr)] bg-[#f7f8f6] font-[var(--font-manrope)] text-[#111827] has-[.is-collapsed]:grid-cols-[76px_minmax(0,1fr)] max-[1023px]:block max-[1023px]:min-h-dvh max-[1023px]:overflow-x-clip"><CreatorNav/><div className="creator-dashboard__main min-w-0 bg-white max-[1023px]:w-full"><WorkspaceTopbar><div className="creator-breadcrumb flex min-w-0 max-w-full flex-wrap items-center gap-[11px] text-[13px] tracking-[.005em] text-[#99a29c] max-[850px]:gap-1.5 max-[850px]:text-xs max-[850px]:[&>strong]:min-w-0 max-[850px]:[&>strong]:[overflow-wrap:anywhere] [&>strong]:font-bold [&>strong]:text-[#111827]"><Link href="/workspace">Workspace</Link><span>/</span><strong>Forms & leads</strong></div><span className="inline-flex items-center gap-2 text-[10px] font-[650] text-[#68766c] max-[430px]:text-[9px]"><i className="size-[7px] rounded-full bg-[#62a977] shadow-[0_0_0_4px_#eaf3e9]"/>Your lead inbox</span></WorkspaceTopbar>
    <div className={`${workspaceContentClass} creator-dashboard__body`}><header className="mb-6 grid min-w-0 gap-[6px] max-[700px]:mb-[18px]"><h1 className="m-0 text-[clamp(29px,2.6vw,36px)] font-bold leading-[1.16] tracking-[-.04em] text-[#111827] max-[700px]:text-[clamp(27px,7vw,32px)]">Forms &amp; leads</h1><p className="m-0 max-w-[680px] text-sm leading-[1.6] text-[#5f6f65]">Collect leads and requests with forms on your store.</p></header>
      <section id="forms-templates" className="mb-5 min-w-0 rounded-2xl border border-[#e3e9e3] bg-white p-5 max-[700px]:p-4"><div className="mb-[19px] flex items-center justify-between gap-3 max-[639px]:items-start"><div className="min-w-0"><h2 className="m-0 text-lg font-[680] leading-[1.3] text-[#111827]">Start with a template</h2><p className="mt-[5px] mb-0 text-xs leading-[1.5] text-[#818b83]">Choose a form and customize the questions for your business.</p></div></div><div className="grid grid-cols-2 gap-3 max-[850px]:grid-cols-1">{templates.map((template) => <button className="grid min-h-[142px] content-start justify-items-start gap-2 rounded-xl border border-[#e3e9e3] bg-[#fbfcfb] p-4 text-left transition hover:border-[#b8d2c0] hover:bg-[#f7faf7] disabled:cursor-not-allowed disabled:opacity-60 max-[639px]:min-h-11" key={template.id} disabled={creating !== null} onClick={() => void create(template)}><span className="grid size-9 place-items-center rounded-[10px] bg-[#eaf4ed] text-[#176644]"><FilePlus2 size={17}/></span><strong className="text-sm font-bold text-[#111827]">{template.title}</strong><small className="text-xs leading-[1.5] text-[#5f6f65]">{template.detail}</small><b className="mt-auto inline-flex items-center gap-1.5 text-xs font-bold text-[#176644]">{creating === template.id ? 'Creating…' : 'Use template'}<ArrowRight size={14}/></b></button>)}</div></section>
      <section className="min-w-0 rounded-2xl border border-[#e3e9e3] bg-white p-5 max-[700px]:p-4"><div className="mb-[19px] flex items-center justify-between gap-4 max-[850px]:flex-wrap"><div className="min-w-0"><h2 className="m-0 text-lg font-[680] leading-[1.3] text-[#111827]">Your forms <span className="ml-1 rounded-full bg-[#eef4ef] px-2 py-0.5 align-middle text-xs font-semibold text-[#55705e]">{rows.length}</span></h2><p className="mt-[5px] mb-0 text-xs leading-[1.5] text-[#818b83]">Published forms collect responses on your public Onselli page.</p></div><label className="flex h-10 w-full max-w-[320px] items-center gap-2.5 rounded-[10px] border border-[#d4e0d8] bg-white px-3 text-[#718078] focus-within:border-[#43886a] focus-within:shadow-[0_0_0_3px_rgba(1,71,51,.08)] max-[850px]:max-w-none"><Search size={14}/><Input className="h-full min-w-0 flex-1 border-0 bg-transparent text-xs text-[#111827] outline-none placeholder:text-[#8b958d]" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search forms"/></label></div>
        {error && <p className="rounded-[9px] bg-[#fff0ef] px-[13px] py-[11px] text-xs text-[#a1261e]" role="alert">{error}</p>}
        {loading ? <div className="grid min-h-[130px] place-items-center text-sm text-[#778197]">Loading your forms…</div> : visible.length ? <div className="grid">{visible.map((row) => <article key={row.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto_auto] items-center gap-4 border-t border-[#edf0ed] py-3.5 max-[700px]:grid-cols-[auto_minmax(0,1fr)_auto] max-[700px]:gap-2.5 max-[480px]:grid-cols-[minmax(0,1fr)_auto]"><span className={`inline-flex w-fit items-center rounded-full px-2 py-1 text-[9px] font-extrabold uppercase tracking-[.04em] ${row.status === 'published' ? 'bg-[#e8f6ec] text-[#176644]' : 'bg-[#f0f3f0] text-[#647269]'}`}>{row.status}</span><div className="grid min-w-0 gap-1"><strong className="truncate text-xs text-[#111827]">{row.title}</strong><small className="[overflow-wrap:anywhere] text-[10px] text-[#7d887f]">/c/{creatorSlug}/f/{row.slug}</small></div><span className="whitespace-nowrap text-[10px] text-[#718078] max-[700px]:col-start-2 max-[700px]:row-start-2 max-[480px]:col-start-1">{row.submissionsCount} responses</span><Link className="inline-flex min-h-9 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-[#cbd8cf] px-2.5 text-[10px] font-bold text-[#155b3b] hover:bg-[#f0f8f2] max-[639px]:min-h-11 max-[480px]:col-start-1 max-[480px]:row-start-3 max-[480px]:justify-self-start" href={'/workspace/forms/' + row.id}>Edit form <ArrowRight size={14}/></Link><button className="grid size-9 place-items-center rounded-lg text-[#5a6a60] hover:bg-[#f0f5f1] max-[639px]:min-h-11 max-[480px]:col-start-2 max-[480px]:row-start-3" aria-label="Copy form link" onClick={() => void copyLink(row)}><Copy size={15}/></button></article>)}</div> : <div className="grid justify-items-center px-[14px] pt-[27px] pb-[14px] text-center"><span className="grid size-[39px] place-items-center rounded-xl bg-[#f0f5ed] text-[#4f7b53]"><ClipboardList size={20}/></span><strong className="mt-3 text-[11px] text-[#111827]">{query ? 'No forms match that search' : 'Your first form is ready to create'}</strong><p className="mt-[6px] mb-[15px] max-w-[280px] text-[9px] leading-[1.6] text-[#8b958d]">Choose a template above to begin collecting leads and requests.</p>{!query && <a href="#" onClick={(event) => { event.preventDefault(); document.getElementById('forms-templates')?.scrollIntoView({ behavior: 'smooth' }); }} className={workspacePrimaryActionClass}><Plus size={15}/> Choose a template</a>}</div>}
      </section>
    </div>
  </div></main>;
}
