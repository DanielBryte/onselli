'use client';

import { WorkspaceTopbar } from '@/app/workspace/WorkspaceTopbar';

import WorkspaceSelect from '@/app/components/ui/WorkspaceSelect';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, CircleHelp, RefreshCw, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import CreatorNav from '../CreatorNav';
import { WorkspaceDataLoading } from '../WorkspaceLoading';
import { workspaceContentClass } from '../workspaceStyles';

type Totals = { currency: string; gross_revenue: number; refunds: number; net_revenue: number; paid_orders: number; buyers: number };
type Daily = { day: string; currency: string; net_revenue: number; paid_orders: number };
type Product = { product_id: string; title: string; currency: string; net_revenue: number; refunds: number; paid_orders: number; buyers: number };
type Payload = {
  days: number;
  currency_totals: Totals[];
  available_currencies: string[];
  daily: Daily[];
  products: Product[];
  funnel: { product_views: number; checkout_starts: number; paid_orders: number };
  traffic_sources: { source: string; views: number }[];
  total_traffic_views: number;
};
type ChartEntry = { day: string; amount: number };

const periods = [7, 30, 90] as const;
const finiteNumber = (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? value : 0;
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

function normalizePayload(value: unknown): Payload | null {
  if (!isRecord(value) || !Array.isArray(value.currency_totals) || !Array.isArray(value.daily) || !Array.isArray(value.products) || !isRecord(value.funnel) || !Array.isArray(value.traffic_sources)) return null;
  const currencyTotals = value.currency_totals.filter(isRecord).map((item) => ({
    currency: typeof item.currency === 'string' ? item.currency : 'NGN',
    gross_revenue: finiteNumber(item.gross_revenue), refunds: finiteNumber(item.refunds), net_revenue: finiteNumber(item.net_revenue),
    paid_orders: finiteNumber(item.paid_orders), buyers: finiteNumber(item.buyers),
  }));
  const availableCurrencies = Array.isArray(value.available_currencies) ? value.available_currencies.filter((item): item is string => typeof item === 'string' && /^[A-Z]{3}$/.test(item)) : [];
  const daily = value.daily.filter(isRecord).map((item) => ({
    day: typeof item.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.day) ? item.day : '',
    currency: typeof item.currency === 'string' ? item.currency : 'NGN',
    net_revenue: finiteNumber(item.net_revenue), paid_orders: finiteNumber(item.paid_orders),
  })).filter((item) => item.day);
  const products = value.products.filter(isRecord).map((item) => ({
    product_id: typeof item.product_id === 'string' ? item.product_id : '',
    title: typeof item.title === 'string' ? item.title : 'Untitled offer',
    currency: typeof item.currency === 'string' ? item.currency : 'NGN',
    net_revenue: finiteNumber(item.net_revenue), refunds: finiteNumber(item.refunds),
    paid_orders: finiteNumber(item.paid_orders), buyers: finiteNumber(item.buyers),
  })).filter((item) => item.product_id);
  const trafficSources = value.traffic_sources.filter(isRecord).map((item) => ({ source: typeof item.source === 'string' ? item.source : 'Unattributed', views: finiteNumber(item.views) }));
  return {
    days: periods.includes(value.days as typeof periods[number]) ? value.days as number : 30,
    currency_totals: currencyTotals,
    available_currencies: [...new Set(availableCurrencies)],
    daily,
    products,
    funnel: {
      product_views: finiteNumber(value.funnel.product_views),
      checkout_starts: finiteNumber(value.funnel.checkout_starts),
      paid_orders: finiteNumber(value.funnel.paid_orders),
    },
    traffic_sources: trafficSources,
    total_traffic_views: finiteNumber(value.total_traffic_views),
  };
}

const money = (amount: number, currency: string) => {
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount); }
  catch { return `${currency} ${amount.toLocaleString()}`; }
};
const compactMoney = (amount: number, currency: string) => {
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 }).format(amount); }
  catch { return `${currency} ${Math.round(amount).toLocaleString()}`; }
};
const date = (value: string) => new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
const dayKey = (value: Date) => value.toISOString().slice(0, 10);

export default function CreatorAnalyticsPage() {
  const [payload, setPayload] = useState<Payload | null>(null);
  const [loadedFor, setLoadedFor] = useState('');
  const [days, setDays] = useState<number>(30);
  const [currency, setCurrency] = useState('NGN');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestVersion = useRef(0);

  const refresh = useCallback(async (signal?: AbortSignal) => {
    const requestId = ++requestVersion.current;
    try {
      const response = await fetch(`/api/workspace/analytics?days=${days}&currency=${encodeURIComponent(currency)}`, { cache: 'no-store', signal });
      const result: unknown = await response.json().catch(() => ({}));
      if (signal?.aborted || requestId !== requestVersion.current) return;
      if (response.status === 402 && isRecord(result) && result.code === 'UPGRADE_REQUIRED') window.dispatchEvent(new Event('onselli:open-pricing'));
      if (!response.ok) {
        setError(isRecord(result) && typeof result.error === 'string' ? result.error : 'Analytics could not be loaded.');
        return;
      }
      const normalized = normalizePayload(result);
      if (!normalized) throw new Error('Analytics returned an incomplete response. Please try again.');
      setPayload(normalized);
      setLoadedFor(`${days}:${currency}`);
      setError('');
    } catch (cause) {
      if (!signal?.aborted && requestId === requestVersion.current) setError(cause instanceof Error ? cause.message : 'Analytics could not be loaded. Check your connection and try again.');
    } finally {
      if (!signal?.aborted && requestId === requestVersion.current) setLoading(false);
    }
  }, [days, currency]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    void refresh(controller.signal);
    return () => controller.abort();
  }, [refresh]);

  const hasPayload = Boolean(payload && loadedFor);
  const [loadedDays, loadedCurrency] = loadedFor ? loadedFor.split(':') : [String(days), currency];
  const displayDays = Number(loadedDays) || days;
  const displayCurrency = loadedCurrency || currency;

  const totals = useMemo(() => payload?.currency_totals.find((item) => item.currency === displayCurrency), [payload, displayCurrency]);
  const chart = useMemo(() => {
    if (!payload) return null;
    const byDay = new Map(payload.daily.filter((item) => item.currency === displayCurrency).map((item) => [item.day, Math.max(0, item.net_revenue)]));
    const today = new Date(); today.setUTCHours(0, 0, 0, 0);
    const entries: ChartEntry[] = Array.from({ length: displayDays }, (_, index) => {
      const dateValue = new Date(today);
      dateValue.setUTCDate(dateValue.getUTCDate() - (displayDays - index - 1));
      const day = dayKey(dateValue);
      return { day, amount: finiteNumber(byDay.get(day)) };
    });
    const max = Math.max(0, ...entries.map((entry) => entry.amount));
    if (max <= 0) return { entries, max, path: '', area: '' };
    const width = 720; const height = 220; const padX = 10; const top = 12; const bottom = 208;
    const coordinates = entries.map((entry, index) => ({
      x: padX + (index / Math.max(1, entries.length - 1)) * (width - padX * 2),
      y: bottom - (entry.amount / max) * (bottom - top),
    }));
    const path = coordinates.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x},${point.y}`).join(' ');
    const area = `${path} L ${coordinates[coordinates.length - 1]?.x ?? width - padX},${bottom} L ${padX},${bottom} Z`;
    return { entries, max, path, area };
  }, [payload, displayCurrency, displayDays]);

  const topOffers = useMemo(() => [...(payload?.products ?? [])]
    .filter((item) => item.currency === displayCurrency)
    .sort((a, b) => b.net_revenue - a.net_revenue || b.paid_orders - a.paid_orders || a.title.localeCompare(b.title))
    .slice(0, 5), [payload, displayCurrency]);
  const currentTotals = totals;
  const funnel = payload?.funnel;
  const hasPaidRevenue = Boolean(chart?.max);
  const periodLabel = `${displayDays} days`;
  const currencyOptions = [...new Set(['NGN', 'USD', ...(payload?.available_currencies ?? [])])];

  return <main className="creator-dashboard grid min-h-dvh min-w-0 grid-cols-[270px_minmax(0,1fr)] bg-[#f7f8f6] font-[var(--font-manrope)] text-[#111827] has-[.is-collapsed]:grid-cols-[76px_minmax(0,1fr)] max-[1023px]:block max-[1023px]:min-h-dvh max-[1023px]:overflow-x-clip"><CreatorNav/><div className="creator-dashboard__main min-w-0 bg-white max-[1023px]:w-full">
    <WorkspaceTopbar><div className="creator-breadcrumb flex min-w-0 max-w-full flex-wrap items-center gap-[11px] text-[13px] tracking-[.005em] text-[#99a29c] max-[850px]:gap-1.5 max-[850px]:text-xs max-[850px]:[&>strong]:min-w-0 max-[850px]:[&>strong]:[overflow-wrap:anywhere] [&>strong]:font-bold [&>strong]:text-[#111827]"><Link href="/workspace">Workspace</Link><span>/</span><strong>Analytics</strong></div></WorkspaceTopbar>
    <section className={`${workspaceContentClass} creator-dashboard__body min-w-0 text-[#111827]`}>
      <div className="mb-4 flex items-end justify-between gap-6 max-[700px]:mb-3 max-[700px]:grid max-[700px]:gap-[11px]">
        <div className="max-w-full"><h1 className="my-[10px] text-[clamp(32px,5vw,48px)] leading-[1.05] tracking-[-.06em] max-[700px]:my-0 max-[700px]:text-[clamp(27px,7vw,32px)]">Analytics</h1><p className="m-0 text-[13px] leading-[1.55] text-[#68776e] max-[700px]:text-[11px]">Track revenue, orders, and customer activity over time.</p></div>
        <div className="flex items-end gap-3 max-[700px]:grid max-[700px]:w-full max-[700px]:grid-cols-[minmax(0,1fr)_minmax(125px,.8fr)] max-[700px]:items-end max-[700px]:gap-2 max-[380px]:grid-cols-1">
          <div className="flex items-center gap-0.5 rounded-[9px] border border-[#e2e9e4] bg-[#f4f6f4] p-[3px] max-[700px]:min-w-0 max-[700px]:justify-between" role="group" aria-label="Analytics date range">
            {periods.map((value) => <button type="button" key={value} aria-pressed={days === value} className={`min-h-[34px] cursor-pointer whitespace-nowrap rounded-md border-0 px-3 text-[11px] font-semibold text-[#66756b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d6547] max-[700px]:flex-1 max-[700px]:px-[7px] max-[700px]:text-[10px] max-[380px]:px-[5px] ${days === value ? 'bg-white text-[#123c2b] shadow-[0_1px_2px_#183c2912]' : 'bg-transparent'}`} onClick={() => setDays(value)}>{value} days</button>)}
          </div>
          <div className="grid min-w-0 gap-[5px] text-[10px] font-semibold text-[#69776e]"><WorkspaceSelect className="!h-10 !min-w-[150px] !rounded-lg !border-[#dfe6e1] !bg-white !px-[11px] !text-[11px] !text-[#111827] focus-visible:!border-[#6e9b80] focus-visible:!outline-2 focus-visible:!outline-[#b9d4c3] focus-visible:!outline-offset-2 max-[700px]:!h-10 max-[700px]:!min-w-0 max-[700px]:!w-full max-[700px]:!text-[10px] max-[380px]:!h-[38px]" value={currency} onChange={(event) => setCurrency(event.target.value)} aria-label="Revenue currency">
            {currencyOptions.map((code) => <option key={code} value={code}>{code}</option>)}
          </WorkspaceSelect></div>
        </div>
      </div>

      {error && hasPayload && <div className="mb-3 flex items-center justify-between gap-3 rounded-[13px] border border-[#f0d9d4] bg-[#fff9f8] p-[18px] text-[#a9493d] max-[700px]:items-start" role="alert"><span className="flex-1 text-[13px] leading-[1.5]">{error} Showing the last successfully loaded data for {displayDays} days · {displayCurrency}.</span><button type="button" className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-[7px] whitespace-nowrap rounded-lg border border-[#edd3ce] bg-[var(--ui-color-surface)] px-[13px] text-[11px] font-semibold text-[#9e463a] hover:border-[#d9aaa2] hover:bg-[#fff4f2] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#e8b6ad]" onClick={() => { setLoading(true); void refresh(); }}><RefreshCw size={14}/> Try again</button></div>}
      {!hasPayload && loading && <AnalyticsInitialSkeleton/>}
      {!hasPayload && !loading && error && <div className="mt-3 flex min-h-[190px] flex-col items-center justify-center gap-2 rounded-xl border border-[#e3e9e5] bg-white p-[22px] text-center text-[#708077]" role="alert"><BarChart3 size={22} className="text-[#74917f]"/><strong className="text-[13px] font-semibold text-[#111827]">Analytics are temporarily unavailable</strong><p className="m-0 max-w-[420px] text-[10px] leading-[1.5] text-[#7b877f]">{error}</p><button type="button" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#d9e3dc] bg-white px-4 py-2 text-xs font-semibold text-[#315f43] transition-colors hover:border-[#b9d4c3] hover:bg-[#f5f9f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8dc39b]" onClick={() => { setLoading(true); void refresh(); }}>Try again</button></div>}

      {hasPayload && payload && <>
        <section className="mb-[14px] overflow-hidden rounded-[14px] border border-[#e0e8e2] bg-white" aria-label={`${periodLabel} revenue summary`} aria-busy={loading}>
          <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-[17px] max-[700px]:px-[14px] max-[700px]:pb-[10px] max-[700px]:pt-[14px]"><div className="grid gap-1"><span className="text-[13px] font-semibold text-[#111827]">Sales summary</span><p className="m-0 text-[11px] text-[#7a867e]">Orders created in the last {displayDays} days · {displayCurrency}</p></div>{loading && <span className="text-[10px] text-[#6e7e73]" role="status">Updating to {days} days · {currency}…</span>}</div>
          <div className="grid grid-cols-4 px-2 max-[850px]:grid-cols-2 max-[700px]:px-[5px]">
            {[
              { label: 'Net revenue', value: money(currentTotals?.net_revenue ?? 0, displayCurrency), note: 'After confirmed refunds' },
              { label: 'Paid orders', value: (currentTotals?.paid_orders ?? 0).toLocaleString(), note: 'Confirmed payments' },
              { label: 'Buyers', value: (currentTotals?.buyers ?? 0).toLocaleString(), note: 'Customers with a paid order' },
              { label: 'Refunds', value: money(currentTotals?.refunds ?? 0, displayCurrency), note: 'Fully refunded orders' },
            ].map((item, index) => <article key={item.label} className={`flex min-h-[124px] min-w-0 flex-col border-[#e9eeea] px-5 py-4 max-[850px]:min-h-[124px] max-[850px]:border-b max-[850px]:px-[14px] max-[700px]:min-h-[88px] max-[700px]:px-[10px] max-[700px]:py-3 max-[380px]:px-2 ${index % 2 === 0 ? 'max-[850px]:border-r' : ''} ${index >= 2 ? 'max-[850px]:border-b-0' : ''}`}><span className="text-[13px] font-medium text-[#68776e] max-[700px]:text-[11px]">{item.label}</span><strong className="my-2 overflow-hidden text-ellipsis whitespace-nowrap text-[clamp(19px,2vw,25px)] font-semibold tracking-[-.04em] text-[#111827] [font-variant-numeric:tabular-nums] max-[700px]:text-[19px] max-[380px]:text-[17px]">{item.value}</strong><small className="mt-auto text-[12px] leading-[1.4] text-[#758178] max-[700px]:text-[9px]">{item.note}</small></article>)}
          </div>
          <div className="border-t border-[#e9eeea] px-5 pb-[14px] pt-[17px] max-[700px]:px-3 max-[700px]:pb-3 max-[700px]:pt-[15px]" aria-labelledby="analytics-revenue-heading">
          <div className="mb-0 flex items-start justify-between gap-4"><div><h2 id="analytics-revenue-heading" className="m-0 flex items-center gap-2 text-sm font-semibold tracking-[-.015em] text-[#111827]"><TrendingUp size={17} className="text-[#316d4e]"/> Net revenue trend</h2><p className="mb-0 mt-[5px] text-[10px] text-[#7a867e]">Orders created each day · {displayCurrency} · last {displayDays} days</p></div><span className="flex items-center gap-1.5 text-[10px] text-[#65736a]"><i className="size-2 rounded-full bg-[#0d523d]"/> Net revenue</span></div>
          {hasPaidRevenue && chart ? <div className="mt-3 grid grid-cols-[54px_minmax(0,1fr)] items-stretch gap-x-2 max-[700px]:grid-cols-[43px_minmax(0,1fr)] max-[700px]:gap-x-[5px]" aria-busy={loading}>
            <div className="row-start-1 flex flex-col justify-between py-[3px] pb-1 text-right text-[10px] text-[#8a968e] max-[700px]:text-[8px]" aria-hidden="true"><span>{compactMoney(chart.max, displayCurrency)}</span><span>{compactMoney(chart.max / 2, displayCurrency)}</span><span>{money(0, displayCurrency)}</span></div>
            <svg className="col-start-2 row-start-1 block h-[218px] w-full overflow-hidden max-[700px]:h-[175px]" viewBox="0 0 720 220" role="img" aria-label={`${displayCurrency} net revenue by order creation day, for the last ${displayDays} days`} preserveAspectRatio="none">
              <line x1="10" y1="12" x2="710" y2="12" stroke="#e8eeea" strokeWidth="1" vectorEffect="non-scaling-stroke"/><line x1="10" y1="110" x2="710" y2="110" stroke="#e8eeea" strokeWidth="1" vectorEffect="non-scaling-stroke"/><line x1="10" y1="208" x2="710" y2="208" stroke="#e8eeea" strokeWidth="1" vectorEffect="non-scaling-stroke"/>
              <path d={chart.area} fill="#e9f1ec"/><path d={chart.path} fill="none" stroke="#0d523d" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>
            </svg>
            <div className="col-start-2 mt-1.5 flex justify-between text-[9px] text-[#7c8980] max-[700px]:text-[8px]"><span>{date(chart.entries[0]?.day ?? '')}</span><span>{date(chart.entries[Math.floor(chart.entries.length / 2)]?.day ?? '')}</span><span>{date(chart.entries[chart.entries.length - 1]?.day ?? '')}</span></div>
            <ul className="sr-only">{chart.entries.map((entry) => <li key={entry.day}>{date(entry.day)}: {money(entry.amount, displayCurrency)}</li>)}</ul>
          </div> : <AnalyticsEmptyState title="No paid revenue in this period" description="Your revenue trend will appear after a confirmed payment."/>}
          </div>
        </section>

        <section className="mb-[14px] rounded-[13px] border border-[#e1e8e3] bg-white px-5 pb-[14px] pt-[18px] max-[700px]:px-[13px] max-[700px]:pb-3 max-[700px]:pt-[15px]" aria-labelledby="analytics-activity-heading">
          <div className="mb-0 flex items-start justify-between gap-4 max-[700px]:grid"><div><h2 id="analytics-activity-heading" className="m-0 text-sm font-semibold tracking-[-.015em] text-[#111827]">Buyer journey activity</h2><p className="mb-0 mt-[5px] text-[10px] leading-[1.5] text-[#7a867e]">Activity recorded in the last {displayDays} days.</p></div><span className="whitespace-nowrap text-[10px] text-[#77847c] max-[700px]:mt-2">All currencies</span></div>
          <div className="grid grid-cols-3 pt-[15px] max-[700px]:grid-cols-1 max-[700px]:pt-[9px]">
            {[
              { label: 'Product views', value: funnel?.product_views ?? 0, detail: 'Recorded product page views', kind: 'views' },
              { label: 'Checkout starts', value: funnel?.checkout_starts ?? 0, detail: 'Recorded checkout attempts', kind: 'event' },
              { label: 'Paid orders', value: funnel?.paid_orders ?? 0, detail: 'Confirmed orders · all currencies', kind: 'order' },
            ].map((item, index) => <article className={`flex min-w-0 items-start gap-[11px] border-r border-[#e9eeea] px-[14px] py-2.5 first:pl-0 last:border-r-0 last:pr-0 max-[700px]:items-center max-[700px]:border-b max-[700px]:border-r-0 max-[700px]:px-[2px] max-[700px]:py-[11px] max-[700px]:last:border-b-0`} key={item.label}>
              <span className="grid size-[27px] flex-none place-items-center rounded-lg bg-[#edf4ef] text-[10px] text-[#286044]">0{index + 1}</span><span className="grid min-w-0 gap-1"><small className="text-[10px] text-[#728077]">{item.label}</small><strong className="text-[23px] font-semibold text-[#111827] [font-variant-numeric:tabular-nums] max-[700px]:text-[21px]">{item.value.toLocaleString()}</strong><em className="text-[9px] not-italic leading-[1.45] text-[#829087]">{item.kind === 'views' && item.value === 0 ? 'View tracking isn’t connected yet' : item.value === 0 ? `No ${item.label.toLowerCase()} in this period` : item.detail}</em></span>
            </article>)}
          </div>
        </section>

        <section className="mb-4 grid grid-cols-[minmax(0,1.1fr)_minmax(280px,.9fr)] items-stretch gap-[14px] max-[1000px]:grid-cols-1" aria-label="Offer performance and traffic sources">
          <article className="min-h-[260px] min-w-0 rounded-[13px] border border-[#e1e8e3] bg-white px-[19px] py-[18px] max-[1000px]:min-h-0 max-[700px]:px-3 max-[700px]:py-[15px]"><div className="mb-0 flex items-start justify-between gap-4"><div><h2 className="m-0 text-sm font-semibold tracking-[-.015em] text-[#111827]">Top offers</h2><p className="mb-0 mt-[5px] text-[10px] leading-[1.5] text-[#7a867e]">By net revenue in {displayCurrency} · last {displayDays} days</p></div><span className="flex items-center gap-[5px] whitespace-nowrap text-[9px] text-[#7b877f]"><CircleHelp size={14}/> Confirmed payments</span></div>
            {topOffers.length ? <div className="mt-[13px] max-w-full overflow-x-auto [-webkit-overflow-scrolling:touch]"><table className="w-full min-w-[430px] border-collapse text-left"><caption className="sr-only">Top offers by net revenue in {displayCurrency} for the last {displayDays} days</caption><thead><tr><th scope="col" className="whitespace-nowrap border-b border-[#edf1ee] px-2 py-2.5 text-[9px] font-semibold text-[#76837a]">Offer</th><th scope="col" className="whitespace-nowrap border-b border-[#edf1ee] px-2 py-2.5 text-[9px] font-semibold text-[#76837a]">Net revenue</th><th scope="col" className="whitespace-nowrap border-b border-[#edf1ee] px-2 py-2.5 text-[9px] font-semibold text-[#76837a]">Paid orders</th></tr></thead><tbody>{topOffers.map((item) => <tr key={`${item.product_id}-${item.currency}`} className="last:[&>th]:border-b-0 last:[&>td]:border-b-0"><th scope="row" className="max-w-[190px] border-b border-[#edf1ee] px-2 py-2.5 text-[10px] font-semibold leading-[1.4] text-[#111827]">{item.title}<small className="mt-0.5 block text-[9px] font-medium text-[#879289]">{item.currency}</small></th><td className="whitespace-nowrap border-b border-[#edf1ee] px-2 py-2.5 text-[10px] font-semibold text-[#111827] [font-variant-numeric:tabular-nums]">{money(item.net_revenue, item.currency)}</td><td className="whitespace-nowrap border-b border-[#edf1ee] px-2 py-2.5 text-[10px] text-[#55665c]">{item.paid_orders.toLocaleString()}</td></tr>)}</tbody></table></div> : <AnalyticsEmptyState title="No offer sales in this period" description="Offers with confirmed sales will appear here."/>}
          </article>
          <article className="min-h-[260px] min-w-0 rounded-[13px] border border-[#e1e8e3] bg-white px-[19px] py-[18px] max-[1000px]:min-h-0 max-[700px]:px-3 max-[700px]:py-[15px]"><div><h2 className="m-0 text-sm font-semibold tracking-[-.015em] text-[#111827]">Traffic sources</h2><p className="mb-0 mt-[5px] text-[10px] leading-[1.5] text-[#7a867e]">Recorded product views · all currencies</p></div>
            {payload.traffic_sources.length ? <><div className="mt-[15px] border-b border-[#e9eeea] pb-2.5 text-[10px] text-[#65746a]">{payload.total_traffic_views.toLocaleString()} recorded product views</div>{payload.traffic_sources.map((item) => {
              const share = payload.total_traffic_views > 0 ? Math.min(100, item.views / payload.total_traffic_views * 100) : 0;
              return <div className="mt-3 grid gap-1.5" key={item.source}><div className="flex items-center justify-between gap-2.5 text-[10px] text-[#111827]"><span>{item.source === 'Unattributed' ? 'Unattributed' : item.source}</span><small className="text-[9px] text-[#829087]">{item.views.toLocaleString()} views · {Math.round(share)}%</small></div><span className="h-1.5 overflow-hidden rounded-lg bg-[#edf2ee]" role="img" aria-label={`${Math.round(share)} percent of recorded product views`}><i className="block h-full rounded-[inherit] bg-[#286044]" style={{ width: `${share}%` }}/></span></div>;
            })}<p className="mb-0 mt-3 text-[9px] leading-[1.5] text-[#818d84]">Top sources for recorded product views.</p></> : <AnalyticsEmptyState title="No traffic sources yet" description="Sources will appear once product views are recorded."/>}
          </article>
        </section>
      </>}
    </section>
  </div></main>;
}

function AnalyticsEmptyState({ title, description }: { title: string; description: string }) {
  return <div className="mt-[13px] flex min-h-[148px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#dfe7e1] bg-[#fbfcfb] px-[15px] py-5 text-center max-[700px]:min-h-[148px]"><BarChart3 size={22} className="text-[#4c8061]"/><strong className="text-sm font-semibold leading-[1.35] text-[#111827]">{title}</strong><p className="m-0 max-w-[380px] text-xs leading-[1.55] text-[#748078] max-[700px]:text-[11px]">{description}</p></div>;
}

function AnalyticsInitialSkeleton() {
  const heading = (title: string, description: string, trend = false) => <div className="mb-0 px-5 max-[700px]:px-[14px]"><h2 className="m-0 flex items-center gap-2 text-sm font-semibold text-[#111827]">{trend && <TrendingUp size={17} className="text-[#316d4e]"/>}{title}</h2><p className="mb-0 mt-[5px] text-[10px] leading-[1.5] text-[#7a867e]">{description}</p></div>;
  return <div aria-busy="true">
    <span className="sr-only" role="status">Loading analytics data</span>
    <section className="mb-[14px] overflow-hidden rounded-[14px] border border-[#e0e8e2] bg-white" aria-label="Sales summary loading"><div className="px-5 pb-3 pt-[17px] max-[700px]:px-[14px] max-[700px]:pb-[10px] max-[700px]:pt-[14px]"><span className="text-[13px] font-semibold text-[#111827]">Sales summary</span><p className="mb-0 mt-1 text-[11px] text-[#7a867e]">Waiting for recorded orders</p></div><WorkspaceDataLoading label="sales summary" variant="metrics"/><div className="pb-2 pt-4">{heading('Net revenue trend', 'Daily totals will appear when the analytics request completes.', true)}</div><WorkspaceDataLoading label="revenue trend" variant="chart"/></section>
    <section className="mb-[14px] rounded-[13px] border border-[#e1e8e3] bg-white px-5 pb-[14px] pt-[18px] max-[700px]:px-[13px] max-[700px]:pb-3 max-[700px]:pt-[15px]">{heading('Buyer journey activity', 'Recorded product and checkout events.') }<WorkspaceDataLoading label="buyer journey" variant="metrics"/></section>
    <div className="mb-4 grid grid-cols-[minmax(0,1.1fr)_minmax(280px,.9fr)] items-stretch gap-[14px] max-[1000px]:grid-cols-1"><section className="min-w-0 rounded-[13px] border border-[#e1e8e3] bg-white px-[19px] py-[18px] max-[700px]:px-3 max-[700px]:py-[15px]">{heading('Top products', '')}<WorkspaceDataLoading label="top products" variant="table"/></section><section className="min-w-0 rounded-[13px] border border-[#e1e8e3] bg-white px-[19px] py-[18px] max-[700px]:px-3 max-[700px]:py-[15px]">{heading('Traffic sources', '')}<WorkspaceDataLoading label="traffic sources" variant="table"/></section></div>
  </div>;
}
