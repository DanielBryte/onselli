'use client';
import Input from '@/app/components/ui/Input';

import { useCallback, useEffect, useState } from 'react';
import { Check, Download, GraduationCap, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { currencyMinorToDecimal } from '@/lib/money.mjs';
import { workspaceButtonClass, workspaceButtonOutlineClass } from '@/app/workspace/workspaceStyles';

type BundleItem = { id: string; title: string; type: 'course' | 'download' | 'payment_link' | 'bundle'; status: string; currency: string; priceMinor: string; position: number };
const money = (minor: string, currency: string) => new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(currencyMinorToDecimal(minor, currency)));

export default function BundleItemsEditor({ productId, currency, onReadyChange }: { productId: string; currency: string; onReadyChange?: (ready: boolean) => void }) {
  const [available, setAvailable] = useState<BundleItem[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [savedSelection, setSavedSelection] = useState<string[]>([]);
  const [loading, setLoading] = useState(true); const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [notice, setNotice] = useState('');
  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true); setError('');
    try {
      const [catalogResponse, currentResponse] = await Promise.all([
        fetch('/api/workspace/products', { cache: 'no-store', signal }),
        fetch(`/api/workspace/products/${encodeURIComponent(productId)}/bundle-items`, { cache: 'no-store', signal }),
      ]);
      const [catalog, current] = await Promise.all([catalogResponse.json().catch(() => ({})), currentResponse.json().catch(() => ({}))]);
      if (!catalogResponse.ok) throw new Error(catalog.error || 'Your products could not be loaded.');
      if (!currentResponse.ok) throw new Error(current.error || 'This bundle could not be loaded.');
      if (!Array.isArray(catalog.products) || !Array.isArray(current.items)) throw new Error('Bundle setup returned incomplete data. Please retry.');
      setAvailable(catalog.products.filter((item: BundleItem) => item.id !== productId && ['course', 'download'].includes(item.type)));
      setSelected(current.items.map((item: BundleItem) => item.id));
      setSavedSelection(current.items.map((item: BundleItem) => item.id));
    } catch (cause) {
      if (!signal?.aborted) setError(cause instanceof Error ? cause.message : 'Bundle products could not be loaded.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [productId]);
  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);
  const toggle = (id: string) => setSelected((ids) => ids.includes(id) ? ids.filter((item) => item !== id) : ids.length < 20 ? [...ids, id] : ids);
  const validSelection = selected.length >= 2 && selected.length <= 20 && selected.every((id) => {
    const item = available.find((entry) => entry.id === id);
    return item?.status === 'published' && item.currency === currency;
  });
  const eligibleCount = available.filter((item) => item.status === 'published' && item.currency === currency).length;
  const publishedCount = available.filter((item) => item.status === 'published').length;
  const draftCount = available.filter((item) => item.status === 'draft').length;
  const eligibilityMessage = eligibleCount === 1
    ? `1 published product uses ${currency}. Publish one more in ${currency} to make a bundle.`
    : eligibleCount > 1
      ? `${eligibleCount} published products in ${currency} can be added. Select at least 2.`
      : publishedCount > 0
        ? `Your published products use a different currency. Change this bundle to their currency, or publish products in ${currency}.`
        : draftCount > 0
          ? 'The products below are drafts, so buyers cannot access them yet. Publish at least 2 courses or downloads to add them.'
          : `Publish at least 2 courses or downloads in ${currency} before adding products to this bundle.`;
  useEffect(() => { onReadyChange?.(!loading && !error && validSelection && selected.slice().sort().join('|') === savedSelection.slice().sort().join('|')); }, [error, loading, onReadyChange, savedSelection, selected, validSelection]);
  async function save() {
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/workspace/products/${encodeURIComponent(productId)}/bundle-items`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productIds: selected }) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Bundle contents could not be saved.');
      setNotice('Included products saved.');
      setSavedSelection([...selected]);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Bundle contents could not be saved.'); }
    finally { setBusy(false); }
  }
  return <section className="grid gap-[14px] rounded-[14px] border border-[#dfe9e2] bg-[#fbfdfb] p-[18px]" aria-labelledby="bundle-items-heading">
    <div><h2 id="bundle-items-heading" className="text-[17px]">Choose what’s included</h2><p className="mt-0 mb-4 max-w-[680px] text-sm leading-[1.5] text-[#5f6f65]">Select 2–20 published courses or downloads in {currency}. Buyers receive access to each included product.</p></div>
    {error && <div className="grid content-center justify-items-center gap-2 min-h-[230px] p-7 text-center text-[#111827] max-[560px]:min-h-[145px] max-[560px]:p-[18px]" role="alert"><p className="m-0 max-w-[520px] text-[#748178] text-[11px] leading-[1.5]">{error}</p><button type="button" className={`${workspaceButtonClass} ${workspaceButtonOutlineClass} mt-1 min-h-[42px] gap-[7px] px-[15px]`} onClick={() => void load()} disabled={loading}><RefreshCw size={14}/> Try again</button></div>}{notice && <p className="mb-3 rounded-[9px] border border-[#d6e9dc] bg-[#f3faf5] px-[13px] py-[10px] text-xs text-[#176541]" role="status">{notice}</p>}
    {loading ? <p role="status">Loading your published products…</p> : error ? null : <>
      {eligibleCount < 2 && <div className="flex items-center justify-between gap-4 rounded-[11px] border border-[#ead9b8] bg-[#fff9ed] px-4 py-[14px] max-[700px]:items-start max-[700px]:flex-col max-[700px]:gap-2" role="status"><p className="m-0 text-[13px] leading-[1.5] text-[#644c25]">{eligibilityMessage}</p><Link className="flex-none text-[13px] font-semibold text-[#075c41] underline underline-offset-[3px]" href="/workspace/products">Manage products</Link></div>}
      {available.length ? <div className="overflow-hidden rounded-[14px] border border-[#e2e4e6] bg-white">{available.map((item, index) => {
      const eligible = item.status === 'published' && item.currency === currency;
      const availability = item.status === 'draft' ? 'Draft · publish to add' : item.status === 'archived' ? 'Archived · publish to add' : item.currency !== currency ? `Wrong currency · ${item.currency}` : `Published · ${item.currency}`;
      const reasonId = `bundle-item-reason-${item.id}`;
      const checked = selected.includes(item.id); const Icon = item.type === 'course' ? GraduationCap : Download;
      return <label className={`relative flex min-h-[76px] cursor-pointer items-center gap-3 border-b border-[#edf1ee] px-[18px] py-[15px] last:border-b-0 max-[560px]:gap-2 max-[560px]:px-3 ${!eligible ? 'cursor-not-allowed opacity-60' : ''}`} key={item.id}>
        <Input className="peer sr-only" type="checkbox" checked={checked} disabled={!eligible && !checked} aria-describedby={!eligible ? reasonId : undefined} onChange={() => toggle(item.id)}/><span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-[#cbd8cf] bg-white text-[#075c41] peer-checked:border-[#0a6b4c] peer-checked:bg-[#e4f3eb] peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-[#b7d9c8] peer-focus-visible:outline-offset-2"><Check size={14} className={checked ? 'block' : 'hidden'}/></span><Icon size={18} className="shrink-0 text-[#0a6b4c]"/>
        <span className="min-w-0 flex-1"><strong className="block truncate text-[15px] font-semibold text-[#111827]">{item.title}</strong><small className="block text-[13px] text-[#68786e]">{item.type === 'course' ? 'Course' : 'Digital download'} · <span id={reasonId} className={!eligible ? 'font-semibold text-[#93601a]' : ''}>{availability}</span></small></span><span className="shrink-0 text-[13px] font-medium text-[#111827]">{money(item.priceMinor, item.currency)}</span>
      </label>;
      })}</div> : <p>Publish a course or digital download first. It will appear here when it is ready to include.</p>}
    </>}
    <p className="m-0 text-[13px] font-semibold text-[#111827]">{selected.length} of 20 selected · Choose at least 2 products to publish</p>
    <button className={`${workspaceButtonClass} min-h-12 rounded-[11px] border border-[#dfe3df] bg-[#e9eaec] text-sm font-semibold text-[#17191a] shadow-none transition hover:-translate-y-px hover:border-[#d3d9d4] hover:bg-[#dfe1e3] disabled:translate-y-0 disabled:border-[#e1e5e2] disabled:bg-[#eceeed] disabled:text-[#657169] disabled:opacity-100 disabled:cursor-not-allowed`} type="button" onClick={save} disabled={busy || loading || Boolean(error) || !validSelection}>{busy ? 'Saving…' : 'Save included products'}</button>
  </section>;
}
