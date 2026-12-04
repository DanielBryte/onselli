'use client';
import Input from '@/app/components/ui/Input';

import { WorkspaceTopbar } from '@/app/workspace/WorkspaceTopbar';


import WorkspaceSelect from '@/app/components/ui/WorkspaceSelect';

import Link from 'next/link';
import { use, useEffect, useState } from 'react';
import { ArrowLeft, Download, Mail, Search } from 'lucide-react';
import CreatorNav from '../../../CreatorNav';
import { workspaceContentClass, workspacePrimaryActionClass } from '../../../workspaceStyles';

type Submission = { id: string; status: string; data: { values?: Record<string, unknown> }; createdAt: string; contact?: { name?: string | null; email?: string | null; phoneE164?: string | null } | null };
type FormData = { id: string; title: string; fields: { id: string; label: string }[] };

export default function FormSubmissionsPage({ params }: { params: Promise<{ formId: string }> }) {
  const { formId } = use(params);
  const [form, setForm] = useState<FormData | null>(null);
  const [rows, setRows] = useState<Submission[]>([]);
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true); setError('');
    const queryString = new URLSearchParams({ ...(status !== 'all' ? { status } : {}), ...(query ? { q: query } : {}) });
    try {
      const response = await fetch(`/api/workspace/forms/${formId}/submissions?${queryString}`, { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not load responses.');
      setForm(result.form); setRows(result.rows);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load responses.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, [formId, status, query]);
  async function setRead(row: Submission) {
    const nextStatus = row.status === 'new' ? 'read' : 'new';
    const response = await fetch(`/api/workspace/forms/${formId}/submissions/${row.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: nextStatus }) });
    if (response.ok) setRows((current) => current.map((item) => item.id === row.id ? { ...item, status: nextStatus } : item));
  }
  return <main className="creator-dashboard grid min-h-dvh min-w-0 grid-cols-[270px_minmax(0,1fr)] bg-[#f7f8f6] font-[var(--font-manrope)] text-[#111827] has-[.is-collapsed]:grid-cols-[76px_minmax(0,1fr)] max-[1023px]:block max-[1023px]:min-h-dvh max-[1023px]:overflow-x-clip"><CreatorNav/><div className="creator-dashboard__main min-w-0 bg-white max-[1023px]:w-full"><WorkspaceTopbar><div className="creator-breadcrumb flex min-w-0 max-w-full flex-wrap items-center gap-[11px] text-[13px] tracking-[.005em] text-[#99a29c] max-[850px]:gap-1.5 max-[850px]:text-xs [&>strong]:font-bold [&>strong]:text-[#111827]"><Link href="/workspace/forms">Forms & leads</Link><span>/</span><strong>Responses</strong></div><Link className="inline-flex min-h-9 items-center gap-2 whitespace-nowrap text-[10px] font-[650] text-[#68766c] hover:text-[#176644] max-[430px]:text-[9px]" href="/workspace/forms">Back to forms</Link></WorkspaceTopbar>
    <div className={`${workspaceContentClass} creator-dashboard__body`}><div className="mb-6 flex min-w-0 items-end justify-between gap-[22px] max-[850px]:items-start max-[850px]:flex-wrap max-[850px]:gap-[14px] max-[700px]:mb-[18px]"><div><span className="text-[9px] font-extrabold tracking-[.13em] text-[#8b978f]">YOUR LEAD INBOX</span><h1 className="mt-2 mb-0 text-[clamp(29px,2.6vw,36px)] font-bold leading-[1.16] tracking-[-.04em] text-[#111827] max-[767px]:text-[clamp(26px,8vw,36px)] max-[767px]:[overflow-wrap:anywhere]">{form?.title ?? 'Form responses'}</h1><p className="mt-2 mb-0 max-w-[680px] text-sm leading-[1.6] text-[#5f6f65] max-[767px]:text-sm">Every response, with its contact details and answers, in one place.</p></div><a className={`${workspacePrimaryActionClass} shrink-0`} href={`/api/workspace/forms/${formId}/submissions?format=csv`}><Download size={15}/> Export CSV</a></div>
      <section className="min-w-0 rounded-2xl border border-[#e3e9e3] bg-white p-5 max-[700px]:p-4"><div className="mb-[19px] flex items-center justify-between gap-4 max-[850px]:flex-wrap"><div className="min-w-0"><h2 className="m-0 text-lg font-[680] leading-[1.3] text-[#111827]">Responses <span className="ml-1 rounded-full bg-[#eef4ef] px-2 py-0.5 align-middle text-xs font-semibold text-[#55705e]">{rows.length}</span></h2><p className="mt-[5px] mb-0 text-xs leading-[1.5] text-[#818b83]">Newest submissions appear first.</p></div><div className="flex items-center gap-2.5 max-[850px]:flex-wrap max-[540px]:w-full"><label className="flex h-10 min-w-[210px] items-center gap-2.5 rounded-[10px] border border-[#d4e0d8] bg-white px-3 text-[#718078] focus-within:border-[#43886a] focus-within:shadow-[0_0_0_3px_rgba(1,71,51,.08)] max-[540px]:w-full"><Search size={14}/><Input className="h-full min-w-0 flex-1 border-0 bg-transparent text-xs text-[#111827] outline-none placeholder:text-[#8b958d]" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search responses"/></label><WorkspaceSelect value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter response status"><option value="all">All responses</option><option value="new">New</option><option value="read">Read</option><option value="archived">Archived</option></WorkspaceSelect></div></div>
        {error && <p className="rounded-[9px] bg-[#fff0ef] px-[13px] py-[11px] text-xs text-[#a1261e]" role="alert">{error}</p>}{loading ? <div className="grid min-h-[130px] place-items-center text-sm text-[#778197]">Loading responses…</div> : rows.length ? <div className="grid">{rows.map((row) => <article key={row.id} className="grid grid-cols-[minmax(150px,1fr)_minmax(220px,1.6fr)_minmax(130px,auto)_auto] items-start gap-5 border-t border-[#edf0f4] py-5 max-[850px]:grid-cols-[minmax(0,1fr)_auto] max-[850px]:gap-5 max-[540px]:gap-3"><div className="grid gap-[7px]"><strong className="text-sm">{row.status === 'new' && <i aria-hidden="true" className="mr-2 inline-block h-[7px] w-[7px] rounded-full bg-[#6b55ef]"/>}{row.contact?.name || row.contact?.email || 'New response'}</strong><small className="text-xs text-[#778197]">{row.contact?.email || row.contact?.phoneE164 || 'Contact details were not provided'}</small></div><div className="grid gap-[7px] max-[850px]:col-span-full max-[850px]:row-start-2">{form?.fields.map((field) => { const value = row.data?.values?.[field.id]; return value ? <span key={field.id} className="grid grid-cols-[95px_minmax(0,1fr)] gap-2 text-xs text-[#526078] max-[540px]:grid-cols-[75px_minmax(0,1fr)]"><b className="font-semibold text-[#7a8598]">{field.label}</b>{Array.isArray(value) ? value.join(', ') : String(value)}</span> : null; })}</div><time className="whitespace-nowrap text-xs text-[#778197] max-[850px]:col-start-1">{new Date(row.createdAt).toLocaleString()}</time><div className="flex items-center gap-2.5 max-[850px]:col-start-2 max-[850px]:row-start-2">{row.contact?.email && <a className="cursor-pointer border-0 bg-transparent font-[inherit] text-xs text-[#5546d7]" href={`mailto:${row.contact.email}`} aria-label="Email contact"><Mail size={15}/></a>}<button className="cursor-pointer border-0 bg-transparent p-0 font-[inherit] text-xs text-[#5546d7]" onClick={() => void setRead(row)}>{row.status === 'new' ? 'Mark read' : 'Mark new'}</button></div></article>)}</div> : <div className="grid justify-items-center px-[14px] pt-[27px] pb-[14px] text-center"><strong className="mt-3 text-[11px] text-[#111827]">No responses yet</strong><p className="mt-[6px] mb-[15px] max-w-[280px] text-[9px] leading-[1.6] text-[#8b958d]">When someone submits your published form, their answers will appear here.</p><Link href={'/workspace/forms/' + formId}><ArrowLeft size={15}/> Edit form</Link></div>}</section>
    </div></div></main>;
}
