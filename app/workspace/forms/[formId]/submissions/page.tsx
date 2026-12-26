'use client';
import Input from '@/app/components/ui/Input';

import { WorkspaceTopbar } from '@/app/workspace/WorkspaceTopbar';


import WorkspaceSelect from '@/app/components/ui/WorkspaceSelect';

import Link from 'next/link';
import { use, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Copy, Download, Inbox, Mail, MessageCircle, Search } from 'lucide-react';
import CreatorNav from '../../../CreatorNav';
import UserAvatar from '@/app/components/UserAvatar';
import { workspaceContentClass, workspaceSectionKickerClass } from '../../../workspaceStyles';

type LeadStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'read' | 'archived';
type Submission = { id: string; status: LeadStatus; data: { values?: Record<string, unknown> }; createdAt: string; contact?: { name?: string | null; email?: string | null; phoneE164?: string | null } | null };
type FormData = { id: string; title: string; fields: { id: string; label: string }[] };

const STATUS_META: Record<string, { label: string; badge: string; dot: string }> = {
  new: { label: 'New', badge: 'bg-[#eaf4ee] text-[#0b6b47] border-[#cfe6d8]', dot: 'bg-[#16a34a]' },
  contacted: { label: 'Contacted', badge: 'bg-[#fff8e6] text-[#8a5a00] border-[#f0e0b0]', dot: 'bg-[#d97706]' },
  qualified: { label: 'Qualified', badge: 'bg-[#edf3ff] text-[#3155ad] border-[#d7e2ff]', dot: 'bg-[#3b82f6]' },
  converted: { label: 'Converted', badge: 'bg-[#dff5e8] text-[#07543a] border-[#bde7cd]', dot: 'bg-[#059669]' },
  read: { label: 'Contacted', badge: 'bg-[#fff8e6] text-[#8a5a00] border-[#f0e0b0]', dot: 'bg-[#d97706]' },
  archived: { label: 'Archived', badge: 'bg-[#f3f4f6] text-[#4b5563] border-[#e5e7eb]', dot: 'bg-[#9ca3af]' },
};
const FALLBACK_STATUS = { label: 'New', badge: 'bg-[#eaf4ee] text-[#0b6b47] border-[#cfe6d8]', dot: 'bg-[#16a34a]' };

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const timeFormat = new Intl.DateTimeFormat(undefined, { timeStyle: 'short' });
function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : dateFormat.format(date);
}
function formatTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : timeFormat.format(date);
}

const statusSelectClass = '!h-9 !min-h-9 !w-[144px] !rounded-[9px] !border-[#dfe7e1] !bg-white !px-2.5 !py-0 !text-xs !font-semibold !text-[#26392e] max-[1159px]:!w-[156px]';

export default function FormSubmissionsPage({ params }: { params: Promise<{ formId: string }> }) {
  const { formId } = use(params);
  const [form, setForm] = useState<FormData | null>(null);
  const [rows, setRows] = useState<Submission[]>([]);
  const [total, setTotal] = useState(0);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const requestVersion = useRef(0);

  async function load(cursor?: string) {
    const currentRequest = ++requestVersion.current;
    if (cursor) setLoadingMore(true);
    else { setLoading(true); setError(''); }
    const search = query.trim();
    const queryString = new URLSearchParams();
    if (status !== 'all') queryString.set('status', status);
    if (search) queryString.set('q', search);
    if (cursor) queryString.set('cursor', cursor);
    try {
      const response = await fetch(`/api/workspace/forms/${formId}/submissions?${queryString}`, { cache: 'no-store' });
      const result = await response.json().catch(() => ({}));
      if (currentRequest !== requestVersion.current) return;
      if (!response.ok) throw new Error(result.error || 'Could not load responses.');
      setForm(result.form);
      setRows((current) => cursor ? [...current, ...result.rows] : result.rows);
      setTotal(Number(result.total ?? result.rows.length));
      setNextCursor(result.nextCursor ?? null);
    } catch (cause) {
      if (currentRequest === requestVersion.current) setError(cause instanceof Error ? cause.message : 'Could not load responses.');
    } finally {
      if (currentRequest === requestVersion.current) { setLoading(false); setLoadingMore(false); }
    }
  }
  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, query ? 220 : 0);
    return () => window.clearTimeout(timer);
  }, [formId, status, query]);

  async function updateStatus(row: Submission, nextStatus: LeadStatus) {
    const prevStatus = row.status;
    setRows((current) => current.map((item) => item.id === row.id ? { ...item, status: nextStatus } : item));
    const response = await fetch(`/api/workspace/forms/${formId}/submissions/${row.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      setRows((current) => current.map((item) => item.id === row.id ? { ...item, status: prevStatus } : item));
      setError(result.error || 'Status could not be updated. Please try again.');
    }
  }

  async function copyEmail(rowId: string, email: string) {
    await navigator.clipboard.writeText(email).catch(() => null);
    setCopiedId(rowId);
    setTimeout(() => setCopiedId((curr) => (curr === rowId ? null : curr)), 1800);
  }

  const exportQuery = new URLSearchParams({ format: 'csv' });
  if (status !== 'all') exportQuery.set('status', status);
  if (query.trim()) exportQuery.set('q', query.trim());

  return <main className="creator-dashboard grid min-h-dvh min-w-0 grid-cols-[270px_minmax(0,1fr)] bg-[#f7f8f6] font-[var(--font-manrope)] text-[#111827] has-[.is-collapsed]:grid-cols-[76px_minmax(0,1fr)] max-[1023px]:block max-[1023px]:min-h-dvh max-[1023px]:overflow-x-clip"><CreatorNav/><div className="creator-dashboard__main min-w-0 bg-white max-[1023px]:w-full">
    <WorkspaceTopbar><div className="creator-breadcrumb flex min-w-0 max-w-full flex-wrap items-center gap-[11px] text-[13px] tracking-[.005em] text-[#6b7280] max-[850px]:gap-1.5 max-[850px]:text-xs max-[850px]:[&>strong]:min-w-0 max-[850px]:[&>strong]:[overflow-wrap:anywhere] [&>strong]:font-bold [&>strong]:text-[#111827]"><Link href="/workspace">Workspace</Link><span>/</span><Link href="/workspace/forms">Forms &amp; leads</Link><span>/</span><strong>Lead inbox</strong></div><Link className="inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold text-[#4b5563] transition-colors hover:text-[var(--ui-color-display)]" href="/workspace/forms"><ArrowLeft size={15}/> All forms</Link></WorkspaceTopbar>
    <div className={`${workspaceContentClass} creator-dashboard__body`}>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4 max-[700px]:mb-[18px]">
        <div className="min-w-0">
          <span className={workspaceSectionKickerClass}>Lead inbox</span>
          <h1 className="mt-2 mb-0 text-[clamp(32px,5vw,48px)] font-semibold leading-[1.05] tracking-[-.06em] text-[#111827] max-[700px]:text-[clamp(27px,7vw,32px)]">{form?.title ?? 'Lead inbox'}</h1>
          <p className="mt-2 mb-0 max-w-[650px] text-sm leading-[1.75] text-[#6b7280]">Review every response, update its status, and follow up by email or WhatsApp.</p>
        </div>
        <a className="inline-flex min-h-11 flex-none items-center justify-center gap-2 rounded-[9px] border border-[#cbd8cf] bg-white px-4 text-[13px] font-semibold text-[var(--ui-color-display)] transition-colors hover:bg-[#f6faf7]" href={`/api/workspace/forms/${encodeURIComponent(formId)}/submissions?${exportQuery.toString()}`}><Download size={15}/> Export CSV</a>
      </header>

      <section className="overflow-hidden rounded-[14px] border border-[#e2e9e4] bg-white" aria-label="Form responses">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e9eeea] px-[18px] py-[16px] max-[700px]:px-4 max-[700px]:py-[14px]">
          <div className="min-w-0">
            <h2 className="m-0 text-lg font-semibold leading-[1.3] tracking-[-.02em] text-[#111827]">Responses <span className="ml-1 rounded-full bg-[#eef4ef] px-2 py-0.5 align-middle text-xs font-semibold text-[#4b5563]">{total.toLocaleString()}</span>{loading && rows.length > 0 && <span className="ml-2 align-middle text-[11px] font-medium text-[#6b7280]">Updating…</span>}</h2>
            <p className="mt-[5px] mb-0 text-xs leading-[1.5] text-[#4b5563]">Newest responses first. Change a status as you work each lead.</p>
          </div>
          <div className="flex w-full max-w-[560px] items-center gap-2.5 max-[850px]:max-w-none max-[540px]:flex-col max-[540px]:items-stretch">
            <label className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-[11px] border border-[#d4e0d8] bg-white px-[13px] text-[#6b7280] focus-within:border-[#43886a] focus-within:shadow-[0_0_0_3px_rgba(1,71,51,.08)]"><Search size={16}/><Input className="h-full min-w-0 flex-1 border-0 bg-transparent text-[13px] text-[#111827] outline-none placeholder:text-[#6b7280]" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or email" aria-label="Search responses"/></label>
            <WorkspaceSelect className="!h-11 !min-h-11 !w-[168px] !rounded-[11px] !border-[#d4e0d8] !px-3 !text-[13px] !font-semibold !text-[#1d3026] max-[540px]:!w-full" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter responses by status"><option value="all">All leads</option><option value="new">New</option><option value="contacted">Contacted</option><option value="qualified">Qualified</option><option value="converted">Converted</option><option value="archived">Archived</option></WorkspaceSelect>
          </div>
        </div>

        {error && <p className="border-b border-[#f3dedb] bg-[#fff7f6] px-[18px] py-3 text-xs text-[#a1261e]" role="alert">{error}</p>}
        {loading && !rows.length ? <div className="grid" role="status" aria-busy="true"><span className="sr-only">Loading responses</span>{[0,1,2,3].map((key) => <div key={key} className="flex items-center gap-3 border-t border-[#edf1ee] px-[18px] py-[18px] first:border-t-0"><span className="size-9 flex-none rounded-full bg-[#eef2ef]"/><span className="grid flex-1 gap-2"><i className="h-3 w-[30%] rounded-[5px] bg-[#eef2ef]"/><i className="h-2.5 w-[46%] rounded-[5px] bg-[#f3f6f4]"/></span></div>)}</div> : rows.length ? <>
          <div className="hidden grid-cols-[minmax(170px,1.05fr)_minmax(200px,1.6fr)_130px_auto] gap-4 border-b border-[#e9eeea] bg-[#f8faf8] px-[18px] py-2.5 text-[10px] font-semibold uppercase tracking-[.05em] text-[#6b7280] min-[1160px]:grid" aria-hidden="true"><span>Lead</span><span>Answers</span><span>Received</span><span className="text-right">Actions</span></div>
          <div className="grid">{rows.map((row) => {
            const meta = STATUS_META[row.status] ?? FALLBACK_STATUS;
            const displayName = row.contact?.name || 'New lead';
            const contactLine = row.contact?.email || row.contact?.phoneE164 || 'No contact details';
            const waDigits = (row.contact?.phoneE164 ?? '').replace(/\D/g, '');
            const answered = form?.fields.flatMap((field) => {
              const value = row.data?.values?.[field.id];
              if (value === undefined || value === null || value === '') return [];
              return [{ id: field.id, label: field.label, value: Array.isArray(value) ? value.join(', ') : String(value) }];
            }) ?? [];
            return <article key={row.id} className="grid grid-cols-1 items-start gap-3 border-t border-[#edf1ee] px-4 py-[16px] first:border-t-0 min-[1160px]:grid-cols-[minmax(170px,1.05fr)_minmax(200px,1.6fr)_130px_auto] min-[1160px]:gap-4 min-[1160px]:px-[18px] min-[1160px]:py-[18px]">
              <div className="flex min-w-0 items-start gap-3">
                <UserAvatar name={displayName} size={36}/>
                <div className="grid min-w-0 gap-[3px]">
                  <strong className="truncate text-[13px] font-semibold leading-[1.4] text-[#111827]">{displayName}</strong>
                  <span className="truncate text-xs leading-[1.45] text-[#6b7280]">{contactLine}</span>
                  <span className={`mt-1 inline-flex w-fit items-center gap-1.5 rounded-full border px-2 py-[3px] text-[10px] font-semibold leading-none ${meta.badge}`}><i className={`size-1.5 rounded-full ${meta.dot}`}/>{meta.label}</span>
                </div>
              </div>
              <div className="grid min-w-0 gap-[5px]">
                {answered.length ? answered.map((answer) => <span key={answer.id} className="grid grid-cols-[minmax(76px,auto)_minmax(0,1fr)] items-baseline gap-2.5 max-[540px]:grid-cols-1 max-[540px]:gap-0.5"><b className="text-[11px] font-semibold leading-[1.5] text-[#6b7280]">{answer.label}</b><span className="line-clamp-2 text-xs leading-[1.55] text-[#374151]">{answer.value}</span></span>) : <span className="text-xs leading-[1.55] text-[#6b7280]">No answers recorded.</span>}
              </div>
              <div className="grid gap-[3px] whitespace-nowrap">
                <span className="text-xs font-medium leading-[1.45] text-[#374151]">{formatDate(row.createdAt)}</span>
                <small className="text-[11px] leading-[1.45] text-[#6b7280]">{formatTime(row.createdAt)}</small>
              </div>
              <div className="flex flex-wrap items-center gap-2 min-[1160px]:justify-end">
                {row.contact?.email && <a className="inline-flex size-9 items-center justify-center rounded-[9px] border border-[#dce7e0] bg-white text-[#155b3b] transition-colors hover:bg-[#f0f8f2]" href={`mailto:${row.contact.email}`} title="Email lead" aria-label="Email lead"><Mail size={15}/></a>}
                {row.contact?.email && <button type="button" className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[9px] border border-[#dce7e0] bg-white text-[#155b3b] transition-colors hover:bg-[#f0f8f2]" onClick={() => void copyEmail(row.id, row.contact!.email!)} title="Copy email" aria-label="Copy email">{copiedId === row.id ? <Check size={15} className="text-[#067647]"/> : <Copy size={15}/>}</button>}
                {waDigits && <a className="inline-flex size-9 items-center justify-center rounded-[9px] border border-[#cfe8d8] bg-white text-[#0f7a43] transition-colors hover:bg-[#eefaf2]" href={`https://wa.me/${waDigits}?text=${encodeURIComponent(`Hi ${row.contact?.name || 'there'}, following up on your ${form?.title || 'form'} submission.`)}`} target="_blank" rel="noopener noreferrer" title="Message on WhatsApp" aria-label="Message on WhatsApp"><MessageCircle size={15}/></a>}
                <WorkspaceSelect className={statusSelectClass} value={row.status === 'read' ? 'contacted' : row.status} onChange={(event) => void updateStatus(row, event.target.value as LeadStatus)} aria-label={`Status for ${displayName}`}>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="qualified">Qualified</option>
                  <option value="converted">Converted</option>
                  <option value="archived">Archived</option>
                </WorkspaceSelect>
              </div>
            </article>;
          })}</div>
          {nextCursor && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf1ee] px-[18px] py-4"><span className="text-[11px] text-[#6b7280]">Showing {rows.length.toLocaleString()} of {total.toLocaleString()} leads</span><button type="button" className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#cbd8cf] bg-white px-4 text-[13px] font-semibold text-[var(--ui-color-display)] transition-colors hover:bg-[#f6faf7] disabled:cursor-wait disabled:opacity-55" disabled={loadingMore} onClick={() => void load(nextCursor)}>{loadingMore ? 'Loading…' : 'Load more'}</button></div>}
        </> : <div className="m-[18px] grid justify-items-center rounded-[14px] border border-dashed border-[#c8d8ce] bg-white/60 px-6 py-[38px] text-center"><span className="grid size-12 place-items-center rounded-full bg-[#e7f5eb] text-[#155b3b]"><Inbox size={22}/></span><h2 className="mb-2 mt-4 text-[17px] font-semibold tracking-[-.02em] text-[#111827]">{query || status !== 'all' ? 'No leads match these filters.' : 'No leads yet'}</h2><p className="mx-auto my-0 mb-[18px] max-w-[420px] text-xs leading-[1.7] text-[#6b7280]">{query || status !== 'all' ? 'Try another search or status, or export everything as a CSV.' : 'When someone submits your published form, their answers and contact details will appear here.'}</p>{!query && status === 'all' && <Link className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--ui-color-display)] hover:underline" href={'/workspace/forms/' + formId}><ArrowLeft size={14}/> Edit form</Link>}</div>}
      </section>
    </div>
  </div></main>;
}
