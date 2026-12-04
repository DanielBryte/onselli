'use client';

import { WorkspaceTopbar } from '@/app/workspace/WorkspaceTopbar';

import Link from 'next/link';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowDownRight, ArrowRight, ArrowUpRight, ChartNoAxesColumnIncreasing, CircleHelp, Package, Plus } from 'lucide-react';
import CreatorNav from './CreatorNav';
import { useCreatorWorkspaceIdentity } from './CreatorWorkspaceIdentity';
import Badge from '@/app/components/ui/Badge';
import { workspaceContentClass, workspacePrimaryActionClass } from './workspaceStyles';

type Overview = {
  creator: { id: string; name: string; slug: string; headline: string | null; userName: string };
  currency: 'NGN' | 'USD';
  offers: { id: string; title: string; type: string; status: string; priceMinor: string; createdAt: string }[];
  daily: { day: string; orderCount: number; revenueMinor: string }[];
  topProducts: { productId: string | null; title: string; type: string | null; status: string | null; currency: string; units: number; orders: number; views: number; revenueMinor: string }[];
  traffic: { productViews: number; checkoutStarts: number; sources: { source: string; views: number }[] };
  metrics: { days: number; allTimeOrders: number; totalOrders: number; previousOrders: number; salesMinor: string; previousSalesMinor: string; averageOrderValueMinor: string; availableToWithdrawMinor: string; pendingPayoutMinor: string; payoutMethodReady: boolean };
  hasActivity: boolean;
};

const money = (minor: string | number, currency = 'NGN') => new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-NG', { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(minor) / 100);
const compactMoney = (minor: number, currency: string) => new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-NG', { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 }).format(minor / 100);
const dateLabel = (value: string, options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }) => new Intl.DateTimeFormat('en-NG', options).format(new Date(value));

function changeLabel(current: number, previous: number, format: (value: number) => string) {
  const difference = current - previous;
  if (previous === 0) return difference > 0 ? `+${format(difference)} vs previous period` : 'No change vs previous period';
  const percentage = Math.round((difference / previous) * 1000) / 10;
  return `${difference >= 0 ? '+' : ''}${percentage.toFixed(1)}% vs previous period`;
}

function percentChangeLabel(current: number, previous: number) {
  if (previous === 0) return current > 0 ? 'New' : '0.0%';
  const change = Math.round(((current - previous) / previous) * 1000) / 10;
  return `${change > 0 ? '+' : ''}${change.toFixed(1)}%`;
}

export default function StudioPage() {
  const identity = useCreatorWorkspaceIdentity();
  const router = useRouter();
  const [data, setData] = useState<Overview | null>(null);
  const [days, setDays] = useState(30);
  const [currency, setCurrency] = useState<'NGN' | 'USD'>('NGN');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);
  const visibleDays = data?.metrics.days ?? days;

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    void (async () => {
      let attempt = 0;
      while (active && !controller.signal.aborted) {
        try {
          const query = new URLSearchParams({ days: String(days), currency });
          const response = await fetch(`/api/workspace/overview?${query.toString()}`, { cache: 'no-store', signal: controller.signal });
          const result = await response.json().catch(() => ({}));
          if (!active || controller.signal.aborted) return;
          if (response.status === 401) { router.replace('/login?next=%2Fworkspace'); return; }
          if (response.status === 403 && result.error?.includes('onboarding')) { router.replace('/onboarding'); return; }
          if (response.status === 403 && result.error?.includes('creator setup')) { router.replace('/workspace/setup'); return; }
          if (!response.ok) {
            if ([502, 503, 504].includes(response.status) && attempt === 0) {
              attempt += 1;
              await new Promise((resolve) => window.setTimeout(resolve, 650));
              continue;
            }
            throw new Error(result.requestId ? `${result.error || 'Your workspace could not load.'} Reference: ${result.requestId}` : result.error || 'Your workspace could not load.');
          }
          setData(result as Overview);
          setError('');
          setLoading(false);
          return;
        } catch (cause) {
          if (!active || controller.signal.aborted) return;
          if (attempt === 0 && cause instanceof TypeError) {
            attempt += 1;
            await new Promise((resolve) => window.setTimeout(resolve, 650));
            continue;
          }
          setError(cause instanceof Error ? cause.message : 'Your workspace could not load.');
          setLoading(false);
          return;
        }
      }
    })();
    return () => { active = false; controller.abort(); };
  }, [days, currency, retryKey, router]);

  const chartEntries = useMemo(() => {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const rows = new Map((data?.daily ?? []).map((row) => [row.day, row]));
    return Array.from({ length: visibleDays }, (_, index) => {
      const day = new Date(today);
      day.setUTCDate(today.getUTCDate() - (visibleDays - index - 1));
      const key = day.toISOString().slice(0, 10);
      const row = rows.get(key);
      return { day: key, orders: row?.orderCount ?? 0, revenue: Number(row?.revenueMinor ?? 0) / 100 };
    });
  }, [data?.daily, visibleDays]);

  const hasChartSales = chartEntries.some((item) => item.orders > 0 || item.revenue > 0);
  const visibleProducts = data?.topProducts ?? [];
  const chartPaths = useMemo(() => {
    const width = 760;
    const height = 230;
    const xPad = 12;
    const yPad = 16;
    const pointsFor = (values: number[], maxValue: number) => values.map((value, index) => {
      const x = xPad + (values.length === 1 ? 0.5 : index / (values.length - 1)) * (width - xPad * 2);
      const y = height - yPad - (value / maxValue) * (height - yPad * 2);
      return { x, y };
    });
    const curve = (points: { x: number; y: number }[]) => points.slice(0, -1).map((point, index) => {
      const previous = points[Math.max(0, index - 1)]!;
      const next = points[index + 1]!;
      const after = points[Math.min(points.length - 1, index + 2)]!;
      const controlOne = { x: point.x + (next.x - previous.x) / 6, y: point.y + (next.y - previous.y) / 6 };
      const controlTwo = { x: next.x - (after.x - point.x) / 6, y: next.y - (after.y - point.y) / 6 };
      return ` C ${controlOne.x},${controlOne.y} ${controlTwo.x},${controlTwo.y} ${next.x},${next.y}`;
    }).join('');
    const orderMax = Math.max(1, ...chartEntries.map((item) => item.orders));
    const revenueMax = Math.max(1, ...chartEntries.map((item) => item.revenue));
    const barWidth = Math.min(18, ((width - xPad * 2) / Math.max(1, chartEntries.length)) * 0.42);
    const orderBars = chartEntries.map((entry, index) => {
      const x = xPad + (chartEntries.length === 1 ? 0.5 : index / (chartEntries.length - 1)) * (width - xPad * 2) - barWidth / 2;
      const barHeight = (entry.orders / orderMax) * (height - yPad * 2);
      return { day: entry.day, x, y: height - yPad - barHeight, width: barWidth, height: barHeight };
    });
    const revenuePoints = pointsFor(chartEntries.map((item) => item.revenue), revenueMax);
    const baseline = height - yPad;
    const firstPoint = revenuePoints[0] ?? { x: xPad, y: baseline };
    const lastPoint = revenuePoints[revenuePoints.length - 1] ?? firstPoint;
    const revenue = `M ${firstPoint.x},${firstPoint.y}${curve(revenuePoints)}`;
    const area = `M ${firstPoint.x},${baseline} L ${firstPoint.x},${firstPoint.y}${curve(revenuePoints)} L ${lastPoint.x},${baseline} Z`;
    return {
      width, height, revenueMax, orderMax,
      orderBars,
      revenue,
      area,
    };
  }, [chartEntries]);

  const displayName = identity.workspaceSlug.trim();
  const orderChange = data ? changeLabel(data.metrics.totalOrders, data.metrics.previousOrders, (value) => value.toLocaleString()) : '';
  const salesChange = data ? changeLabel(Number(data.metrics.salesMinor), Number(data.metrics.previousSalesMinor), (value) => money(value, currency)) : '';
  const chartSalesChange = data ? percentChangeLabel(Number(data.metrics.salesMinor), Number(data.metrics.previousSalesMinor)) : '';
  const emptyChartCta = data?.metrics.allTimeOrders
    ? { href: '/workspace/orders', label: 'View all orders', external: false }
    : data?.offers.some((offer) => offer.status === 'published')
      ? { href: `/c/${data.creator.slug}`, label: 'View storefront', external: true }
      : { href: '/workspace/products', label: 'Create an offer', external: false };

  return <main className="creator-dashboard grid min-h-dvh min-w-0 grid-cols-[270px_minmax(0,1fr)] bg-white font-[var(--font-manrope)] text-[#111827] has-[.is-collapsed]:grid-cols-[76px_minmax(0,1fr)] max-[1023px]:block max-[1023px]:min-h-dvh max-[1023px]:overflow-x-clip"><CreatorNav/><div className="creator-dashboard__main min-w-0 bg-white max-[1023px]:w-full">
    <WorkspaceTopbar variant="reference">
      <div className="creator-breadcrumb flex min-w-0 max-w-full flex-wrap items-center gap-[11px] text-[13px] tracking-[.005em] text-[#99a29c] max-[850px]:gap-1.5 max-[850px]:text-xs max-[850px]:[&>strong]:min-w-0 max-[850px]:[&>strong]:[overflow-wrap:anywhere] [&>strong]:font-bold [&>strong]:text-[#111827]"><span>Workspace</span><span aria-hidden="true">/</span><strong>Overview</strong></div>
    </WorkspaceTopbar>
    <div className={`${workspaceContentClass} creator-dashboard__body !pt-[clamp(16px,2vw,26px)] max-[560px]:!pt-[14px]`}>
      <section className="mb-[21px] flex items-start justify-between gap-6 max-[767px]:mb-5 max-[767px]:flex-col max-[767px]:gap-[14px] max-[560px]:mb-4"><div><h1 className="m-0 text-[clamp(29px,3vw,40px)] font-[650] leading-[1.15] tracking-[-.055em] text-[#111827] max-[767px]:text-[clamp(27px,8vw,36px)] max-[767px]:[overflow-wrap:anywhere]">{displayName ? `Hi ${displayName},` : 'Your overview'}</h1><p className="mt-2 mb-0 text-[clamp(13px,1.35vw,17px)] leading-[1.55] text-[#68756d] max-[767px]:text-sm">{data && !data.hasActivity ? 'Your business, at a glance.' : 'Here’s how your business is performing today'}</p></div><CurrencySwitch currency={currency} setCurrency={setCurrency}/>
      </section>
      {data && loading && <p className="mb-[14px] mt-[-12px] text-[11px] text-[#758178]" role="status">Updating overview…</p>}
      {data && error && <p className="mb-[14px] mt-0 rounded-[10px] border border-[#f1d8b5] bg-[#fff9ef] px-[13px] py-[11px] text-xs leading-[1.5] text-[#875b1c]" role="status">Couldn’t refresh this view. Showing the last loaded data. {error}</p>}
      {!data ? <DashboardContentSkeleton days={days} setDays={setDays} error={error} onRetry={() => setRetryKey((key) => key + 1)}/> : <>
        {!data.hasActivity && <section className="grid min-h-[82px] grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-[14px] rounded-xl border border-[#e4e9e5] bg-[var(--ui-color-surface)] px-[17px] py-[14px] max-[760px]:grid-cols-[40px_minmax(0,1fr)] max-[760px]:gap-[11px] max-[760px]:p-[15px] max-[560px]:min-h-0 max-[560px]:grid-cols-[34px_minmax(0,1fr)] max-[560px]:p-[13px]" aria-labelledby="studio-first-product-title"><span className="grid size-[38px] place-items-center rounded-[10px] bg-[var(--ui-color-brand-tint)] text-[#126044] max-[560px]:size-[34px]"><Package size={22}/></span><div className="min-w-0"><h2 id="studio-first-product-title" className="m-0 text-[15px] font-[650] tracking-[-.02em] text-[#111827] max-[560px]:text-sm">Add your first product</h2><p className="mt-1 mb-0 text-xs leading-[1.45] text-[#69766e] max-[560px]:text-[10px]">Set up a course, download, bundle, or payment link.</p></div><Link href="/workspace/products" className={`${workspacePrimaryActionClass} max-[760px]:col-start-2 max-[760px]:justify-self-start max-[760px]:mt-[3px]`}><Plus size={16}/> Add product <ArrowRight size={15}/></Link></section>}
        <section className="mb-4 grid grid-cols-4 gap-[13px] max-[1100px]:gap-[9px] max-[767px]:grid-cols-2 max-[767px]:gap-[10px] max-[560px]:mb-[11px]" aria-label="Business summary">
          <MetricCard title={`Revenue · ${currency}`} value={money(data.metrics.salesMinor, currency)} detail={Number(data.metrics.salesMinor) ? salesChange : 'No paid revenue in this period'} trend={salesChange.startsWith('+')} negative={salesChange.startsWith('-')}/>
          <MetricCard title="Total orders" value={data.metrics.totalOrders.toLocaleString()} detail={data.metrics.totalOrders ? orderChange : 'No orders in this period'} trend={orderChange.startsWith('+')} negative={orderChange.startsWith('-')}/>
          <MetricCard title="Available balance" value={money(data.metrics.availableToWithdrawMinor, currency)} detail={data.metrics.payoutMethodReady ? 'Ready to withdraw' : 'Set up payouts to withdraw'} action={<Link className="inline-flex flex-none items-center gap-1 text-xs font-bold text-[#153f30] hover:underline hover:underline-offset-[3px]" href="/workspace/earnings">View wallet <ArrowRight size={13}/></Link>}/>
          <MetricCard title="Pending payout" value={money(data.metrics.pendingPayoutMinor, currency)} detail={Number(data.metrics.pendingPayoutMinor) ? 'Reserved for an in-progress payout' : 'No payout in progress'}/>
        </section>
        <article className="!min-w-0 !overflow-hidden !rounded-[14px] !border !border-[#e3e8e5] !bg-[var(--ui-color-surface)] !shadow-[0_2px_7px_rgba(22,60,36,0.02)] !mb-[14px]"><div className="flex min-h-[58px] items-center justify-between gap-3 border-b border-[#edf0ee] px-[18px] py-3 max-[767px]:items-start max-[560px]:flex-row max-[560px]:gap-2 max-[560px]:p-3"><div><h2 className="m-0 text-xl font-[680] leading-[1.2] tracking-[-.035em] text-[#111827] max-[560px]:text-[17px]">Sales overview</h2><p className="mt-[5px] mb-0 text-[13px] leading-[1.4] text-[#758178] max-[560px]:text-[11px]">A little more momentum, every day.</p></div><RangeSwitch days={days} setDays={setDays} compact/></div>
          <div className="flex items-center gap-[9px] px-[18px] pt-[10px] max-[560px]:gap-[6px] max-[560px]:px-3 max-[560px]:pt-[11px]">
            <strong className="text-[26px] font-bold tracking-[-.04em] text-[#111827] [font-variant-numeric:tabular-nums] max-[560px]:text-[22px]">{money(data.metrics.salesMinor, currency)}</strong>
            <span className={`inline-flex items-center gap-[3px] rounded-md px-2 py-[5px] text-[9px] font-bold ${Number(data.metrics.salesMinor) > Number(data.metrics.previousSalesMinor) ? 'bg-[#eaf5ee] text-[#08734d]' : Number(data.metrics.salesMinor) < Number(data.metrics.previousSalesMinor) ? 'bg-[#fbf2e6] text-[#9a6417]' : 'bg-[#f2f4f2] text-[#69776f]'}`}>{Number(data.metrics.salesMinor) >= Number(data.metrics.previousSalesMinor) ? <ArrowUpRight size={13}/> : <ArrowDownRight size={13}/>} {chartSalesChange}</span>
            <div className="ml-auto flex items-center gap-[14px] text-[9px] text-[#758178] max-[560px]:gap-[7px] max-[560px]:text-[8px]"><span className="flex items-center gap-[5px]"><i className="size-2 rounded-full bg-[#006b4e]"/>Revenue</span><span className="flex items-center gap-[5px]"><i className="size-2 rounded-full bg-[#cfe6a0]"/>Orders</span></div>
          </div>
          {hasChartSales ? <div className="relative mx-[18px] mt-[6px] h-[190px] px-0 pt-[10px] pb-6 max-[760px]:h-[190px] max-[560px]:mx-[10px] max-[560px]:h-[175px]">
            <div className="absolute inset-[10px_30px_30px_40px] flex flex-col justify-between max-[560px]:right-6 max-[560px]:left-[37px]">{[0, 1, 2, 3].map((line) => <span className="border-t border-[#edf1ee]" key={line}/>)}</div>
            <div className="pointer-events-none absolute top-[10px] bottom-[30px] left-0 z-[2] flex max-w-[37px] flex-col items-start justify-between text-[8px] leading-none tabular-nums text-[#7b887f] max-[560px]:max-w-[34px] max-[560px]:text-[7px]"><span>{compactMoney(chartPaths.revenueMax * 100, currency)}</span><span>{compactMoney(chartPaths.revenueMax * 50, currency)}</span><span>{compactMoney(0, currency)}</span></div>
            <div className="pointer-events-none absolute top-[10px] right-0 bottom-[30px] z-[2] flex w-6 flex-col items-end justify-between text-[8px] leading-none tabular-nums text-[#7b887f] max-[560px]:w-5 max-[560px]:text-[7px]"><span>{chartPaths.orderMax}</span><span>{chartPaths.orderMax > 2 ? Math.round(chartPaths.orderMax / 2) : ''}</span><span>0</span></div>
            <svg className="relative z-[1] ml-10 h-full w-[calc(100%-70px)] max-w-full overflow-visible max-[560px]:ml-[37px] max-[560px]:w-[calc(100%-61px)]" viewBox={`0 0 ${chartPaths.width} ${chartPaths.height}`} role="img" aria-label={`Revenue and orders over ${days === 1 ? 'today' : `the last ${visibleDays} days`}`} preserveAspectRatio="none"><path d={chartPaths.area} fill="#dcefe455"/>{chartPaths.orderBars.map((bar) => <rect key={bar.day} x={bar.x} y={bar.y} width={bar.width} height={bar.height} rx={4} fill="#cfe6a0" opacity=".92"/>)}<path d={chartPaths.revenue} fill="none" stroke="#006b4e" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/></svg>
            <div className="absolute right-[30px] bottom-1 left-10 flex justify-between text-[8px] text-[#89958c] max-[560px]:right-6 max-[560px]:left-[37px] max-[560px]:text-[7px]">{days === 1 ? <span>{dateLabel(chartEntries[0]?.day ?? '', { month: 'short', day: 'numeric' })}</span> : <><span>{dateLabel(chartEntries[0]?.day ?? '', { month: 'short', day: 'numeric' })}</span><span>{dateLabel(chartEntries[Math.floor(chartEntries.length / 2)]?.day ?? '', { month: 'short', day: 'numeric' })}</span><span>{dateLabel(chartEntries[chartEntries.length - 1]?.day ?? '', { month: 'short', day: 'numeric' })}</span></>}</div>
          </div> : <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 px-4 py-5 text-center max-[560px]:min-h-[220px]"><span className="mb-0.5 grid size-[38px] place-items-center rounded-[10px] bg-[#edf5ef] text-[#397954]"><ChartNoAxesColumnIncreasing size={19}/></span><strong className="text-lg font-[680] tracking-[-.015em] text-[#111827]">{Number(data.metrics.allTimeOrders) ? 'No sales in this period' : 'Your sales chart starts here'}</strong><span className="max-w-[330px] text-[13px] leading-[1.5] text-[#748078]">{Number(data.metrics.allTimeOrders) ? 'Try a longer date range to include earlier sales.' : 'Create and share an offer to start tracking paid revenue and orders.'}</span><Link href={emptyChartCta.href} className="mt-[5px] inline-flex min-h-[42px] items-center justify-center gap-[7px] rounded-[9px] border border-[#dce7df] bg-[var(--ui-color-surface)] px-4 text-[13px] font-[650] text-[#145b3e] no-underline hover:border-[#b8d2c2] hover:bg-[#f7fbf8] hover:no-underline" target={emptyChartCta.external ? '_blank' : undefined} rel={emptyChartCta.external ? 'noreferrer' : undefined}>{emptyChartCta.label}<ArrowRight size={14}/></Link></div>}
        </article>
        <section className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-[14px]">
          <article className="!min-w-0 !overflow-hidden !rounded-[14px] !border !border-[#e3e8e5] !bg-[var(--ui-color-surface)] !shadow-[0_2px_7px_rgba(22,60,36,0.02)] !mb-[14px]"><div className="flex min-h-[72px] items-center justify-between gap-3 border-b border-[#edf0ee] p-[16px_20px] max-[767px]:items-start max-[560px]:flex-col max-[560px]:items-start max-[560px]:gap-[10px] max-[560px]:p-[14px]"><div><h2 className="m-0 text-xl font-[680] tracking-[-.035em] text-[#111827]">Top products</h2><p className="mt-1 mb-0 text-xs leading-[1.45] text-[#758178]">Products driving paid orders in the selected period.</p></div><div className="flex min-w-0 items-center justify-end gap-3 max-[560px]:w-full max-[560px]:justify-between max-[560px]:gap-2"><Link className="inline-flex flex-none items-center justify-center gap-[5px] whitespace-nowrap text-[11px] font-bold text-[#246848] no-underline hover:underline hover:underline-offset-[3px]" href="/workspace/products">View all products <ArrowRight size={14}/></Link></div></div>
            {visibleProducts.length ? <div className="w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain [scrollbar-width:thin] [-webkit-overflow-scrolling:touch]"><table className="w-full min-w-[540px] border-collapse text-left whitespace-normal max-[760px]:min-w-[600px] max-[480px]:min-w-[580px] [&_th]:bg-[#f7f9f7] [&_th]:px-[14px] [&_th]:py-[15px] [&_th]:text-[10px] [&_th]:font-[650] [&_th]:text-[#728078] [&_td]:border-t [&_td]:border-[#eff2ef] [&_td]:px-[14px] [&_td]:py-[15px] [&_td]:text-[11px] [&_td]:text-[#56645a] [&_th:nth-child(2)]:text-center [&_td:nth-child(2)]:text-center [&_th:last-child]:text-right [&_td:last-child]:text-right [&_tbody_td:first-child]:font-bold [&_tbody_td:first-child]:text-[#111827]"><thead><tr><th>Product</th><th>Orders</th><th>Views</th><th>Revenue</th><th>Status</th></tr></thead><tbody>{visibleProducts.map((product, index) => <tr key={`${product.productId ?? product.title}-${index}`}><td><span className="flex items-center gap-[11px]"><span className="grid size-[29px] flex-none place-items-center rounded-lg bg-[#eaf3ec] text-[10px] font-[750] text-[#357553]">{product.title.slice(0, 1).toUpperCase()}</span><span className="grid min-w-0 gap-[3px]"><strong className="overflow-hidden text-ellipsis whitespace-nowrap text-xs text-[#111827]">{product.title}</strong><small className="text-[10px] text-[#849087]">{product.type ?? 'Offer'}</small></span></span></td><td>{product.orders.toLocaleString()}</td><td>{product.views.toLocaleString()}</td><td>{money(product.revenueMinor, currency)}</td><td><Badge variant={product.status === 'published' ? 'published' : product.status === 'draft' ? 'draft' : 'archived'}>{product.status === 'published' ? 'Active' : product.status === 'draft' ? 'Draft' : product.status === 'archived' ? 'Archived' : 'Unavailable'}</Badge></td></tr>)}</tbody></table></div> : <EmptyPanel icon={<Package size={19}/>} title="No paid orders in this period" text="Products will appear here after a customer completes a purchase." link="/workspace/products" linkLabel="View products"/>}
          </article>
        </section>
        <section className="!mb-6 !min-w-0 !overflow-hidden !rounded-[14px] !border !border-[#e3e8e5] !bg-[var(--ui-color-surface)] !shadow-[0_2px_7px_rgba(22,60,36,0.02)]"><div className="flex min-h-[72px] items-center justify-between gap-3 border-b border-[#edf0ee] p-[16px_20px] max-[767px]:items-start max-[560px]:flex-col max-[560px]:items-start max-[560px]:gap-[10px] max-[560px]:p-[14px]"><div><h2 className="m-0 text-xl font-[680] tracking-[-.035em] text-[#111827]">How people find you</h2><p className="m-0 max-w-[390px] text-xs leading-[1.5] text-[#748078] max-[560px]:max-w-[290px] max-[560px]:text-[11px]">Where recorded product views came from · {days === 1 ? 'today' : `last ${visibleDays} days`}</p></div><strong className="whitespace-nowrap text-[18px] font-bold tabular-nums text-[#111827] max-[560px]:text-[15px]">{data.traffic.productViews.toLocaleString()} <span className="mt-0.5 block text-right text-[10px] font-medium text-[#7a877e] max-[560px]:text-left">product views</span></strong></div>{data.traffic.sources.length ? <div className="px-5 max-[560px]:px-[13px]">{data.traffic.sources.map((source, index) => { const share = data.traffic.productViews ? Math.round(source.views / data.traffic.productViews * 100) : 0; return <div className="grid min-h-12 grid-cols-[minmax(120px,1fr)_70px_minmax(100px,1.2fr)_42px] items-center gap-[14px] border-b border-[#edf0ee] max-[760px]:grid-cols-[minmax(90px,1fr)_45px_minmax(70px,1fr)_32px] max-[760px]:gap-[9px] max-[560px]:grid-cols-[minmax(84px,1fr)_38px_minmax(55px,.8fr)_30px] max-[560px]:gap-[7px]" key={source.source}><span className="overflow-hidden text-ellipsis whitespace-nowrap text-[11px] text-[#111827] max-[560px]:text-[9px]">{source.source}</span><span className="text-right text-[11px] tabular-nums text-[#77847b] max-[560px]:text-[9px]">{source.views.toLocaleString()}</span><span className="h-[7px] overflow-hidden rounded-full bg-[#eef2ef]" role="img" aria-label={`${share}% of recorded product views`}><i className={`block h-full rounded-full ${index === 0 ? 'bg-[#08704c]' : index === 1 ? 'bg-[#75b99a]' : index === 2 ? 'bg-[#b2ce86]' : 'bg-[#08704c]'}`} style={{width:`${share}%`}}/></span><strong className="text-right text-[10px] tabular-nums text-[#111827]">{share}%</strong></div>; })}</div> : <div className="flex min-h-[205px] flex-col items-center justify-center gap-[9px] p-6 text-center max-[560px]:min-h-[190px] max-[560px]:px-[14px] max-[560px]:py-5"><span className="grid size-[38px] place-items-center rounded-[10px] bg-[#edf5ef] text-[#397954]"><ChartNoAxesColumnIncreasing size={19}/></span><strong className="text-sm font-[650] tracking-[-.015em] text-[#111827] max-[560px]:text-[13px]">{data.offers.some((offer) => offer.status === 'published') ? 'Your traffic sources will show here' : 'Publish your first offer to get started'}</strong><p className="m-0 max-w-[390px] text-xs leading-[1.5] text-[#748078] max-[560px]:max-w-[290px] max-[560px]:text-[11px]">{data.offers.some((offer) => offer.status === 'published') ? 'Share your storefront link to bring visitors in. We’ll show which sources send them.' : 'Once your offer is live and people visit it, you’ll see where they found you.'}</p><Link href={data.offers.some((offer) => offer.status === 'published') ? `/c/${data.creator.slug}` : '/workspace/products'} className="mt-[3px] inline-flex min-h-[38px] items-center justify-center gap-[7px] rounded-lg border border-[#dce7df] bg-[var(--ui-color-surface)] px-[13px] text-xs font-[650] text-[#145b3e] no-underline hover:border-[#b8d2c2] hover:bg-[#f7fbf8] max-[560px]:min-h-10 max-[560px]:text-[11px]" target={data.offers.some((offer) => offer.status === 'published') ? '_blank' : undefined} rel={data.offers.some((offer) => offer.status === 'published') ? 'noreferrer' : undefined}>{data.offers.some((offer) => offer.status === 'published') ? 'View storefront' : 'Create an offer'}<ArrowRight size={14}/></Link></div>}<p className="m-0 px-5 pb-[17px] text-[10px] leading-[1.5] text-[#929c95] max-[560px]:px-[13px] max-[560px]:pb-[14px] max-[560px]:text-[9px]">View counts can include repeat visits. Sources without a referring site are grouped as Direct / unattributed.</p></section>
      </>}
    </div>
  </div></main>;
}

function CurrencySwitch({ currency, setCurrency }: { currency: 'NGN' | 'USD'; setCurrency: (value: 'NGN' | 'USD') => void }) {
  return <div className="flex flex-none items-center self-start gap-[10px] rounded-[10px] border border-[#e1e8e3] bg-[var(--ui-color-surface)] p-[4px_5px_4px_11px] max-[760px]:mt-0.5 max-[760px]:self-end max-[560px]:mt-0 max-[560px]:gap-1 max-[560px]:rounded-lg max-[560px]:p-[2px_3px_2px_7px]">
    <span className="whitespace-nowrap text-xs font-[650] text-[#607066] max-[560px]:p-0 max-[560px]:text-[9px]">Currency</span>
    <div className="inline-flex items-center gap-[3px] rounded-lg border border-transparent bg-[#f3f6f4] p-[3px] max-[560px]:gap-px max-[560px]:p-[2px]" role="group" aria-label="Dashboard currency">
      {(['NGN', 'USD'] as const).map((option) => <button key={option} type="button" aria-pressed={currency === option} className={`relative z-[1] min-h-9 min-w-[58px] cursor-pointer !rounded-[7px] border-0 px-[11px] text-xs leading-[normal] font-bold transition-colors focus-visible:!outline-2 focus-visible:!outline-offset-2 focus-visible:!outline-[#6f9880] max-[760px]:min-h-[38px] max-[560px]:min-h-[31px] max-[560px]:min-w-[39px] max-[560px]:px-[6px] max-[560px]:text-[10px] ${currency === option ? '!bg-[#064b38] !text-[var(--ui-color-surface)]' : '!bg-transparent !text-[#617067] hover:!bg-[#e5ece7] hover:!text-[#254e37]'}`} onClick={() => setCurrency(option)}>{option}</button>)}
    </div>
  </div>;
}

function RangeSwitch({ days, setDays, compact = false }: { days: number; setDays: (value: number) => void; compact?: boolean }) {
  const ranges = [{ days: 90, label: '90 days' }, { days: 30, label: '30 days' }, { days: 7, label: '7 days' }] as const;
  return <div className={`inline-flex items-center gap-[3px] rounded-[10px] bg-[#f4f6f4] p-1 ${compact ? 'gap-[3px] rounded-[10px] p-1 max-[560px]:w-auto max-[560px]:flex-none' : 'max-[560px]:w-full max-[560px]:justify-between'}`} role="group" aria-label="Sales chart date range">
    {ranges.map((range) => <button key={range.days} type="button" aria-pressed={days === range.days} className={`min-h-9 cursor-pointer rounded-[7px] border-0 bg-transparent px-[14px] text-[11px] font-[650] whitespace-nowrap text-[#728078] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6f9880] ${days === range.days ? 'bg-[var(--ui-color-surface)] text-[#111827] shadow-[0_2px_7px_#183c2914]' : ''} ${compact ? 'min-h-9 px-[15px] text-[13px] font-semibold leading-none tracking-[-.01em] max-[560px]:min-h-[34px] max-[560px]:px-[10px] max-[560px]:text-[11px]' : 'max-[560px]:flex-1 max-[560px]:min-h-10 max-[560px]:px-2'}`} onClick={() => setDays(range.days)}>{range.label}</button>)}
  </div>;
}

function MetricCard({ title, value, detail, trend = false, negative = false, alert = false, action }: { title: string; value: string; detail: string; trend?: boolean; negative?: boolean; alert?: boolean; action?: ReactNode }) {
  return <article className="!flex !min-h-[136px] !min-w-0 !flex-col !gap-0 !rounded-[14px] !border !border-[#dfe7e2] !bg-[var(--ui-color-surface)] !p-[19px_20px_12px] !shadow-none max-[767px]:!min-h-[132px] max-[767px]:!p-[13px] max-[700px]:!min-h-[124px] max-[700px]:!p-[14px]"><div className="flex items-center gap-[10px] text-[13px] font-[550] leading-[1.4] !text-[#68776e] max-[767px]:gap-[7px] max-[767px]:text-[11px] max-[700px]:text-xs"><span>{title}</span></div><strong className="mt-[18px] mb-2 block overflow-hidden text-ellipsis whitespace-nowrap text-[clamp(25px,2.2vw,32px)] font-[680] leading-[1.15] tracking-[-.04em] text-[#111827] [font-variant-numeric:tabular-nums] max-[767px]:mt-[13px] max-[767px]:text-[clamp(17px,5vw,24px)] max-[700px]:mt-[14px] max-[700px]:mb-[7px] max-[700px]:text-[clamp(21px,5vw,26px)]"><span>{value}</span></strong><div className="mt-auto flex min-h-7 items-end justify-between gap-2 text-xs leading-[1.4] !text-[#6c7670] max-[700px]:flex-col max-[700px]:items-start max-[700px]:gap-[5px] max-[700px]:text-[11px]"><small className={`m-0 flex min-w-0 items-center gap-[5px] text-xs leading-[1.4] ${alert ? '!font-bold !text-[#d7595e]' : trend ? 'w-max max-w-full rounded-lg bg-[#eaf5ee] px-[10px] py-[7px] !text-[#08734d] !text-xs font-bold' : negative ? 'w-max max-w-full rounded-lg bg-[#fbf2e6] px-[10px] py-[7px] !text-[#9a6417] !text-xs font-bold' : '!text-[#6c7670]'} max-[700px]:text-[11px] max-[767px]:[overflow-wrap:anywhere]`}>{trend && <ArrowUpRight size={14}/>} {negative && <ArrowDownRight size={14}/>} {alert && <CircleHelp size={14}/>} {detail}</small>{action}</div></article>;
}

function EmptyPanel({ icon, title, text, link, linkLabel, external = false }: { icon: ReactNode; title: string; text: string; link?: string; linkLabel?: string; external?: boolean }) {
  return <div className="flex min-h-[205px] flex-col items-center justify-center gap-[10px] p-[22px] text-center max-[560px]:min-h-[195px] max-[560px]:p-[18px]">
    <span className="grid size-[38px] place-items-center rounded-[11px] bg-[#edf5ef] text-[#397954]">{icon}</span>
    <strong className="mt-[3px] text-[15px] font-semibold tracking-[-.015em] text-[#111827] max-[560px]:text-sm">{title}</strong>
    <p className="m-0 max-w-[260px] text-xs leading-[1.5] text-[#748078] max-[560px]:text-[11px]">{text}</p>
    {link && <Link href={link} className="mt-1 inline-flex min-h-9 items-center justify-center gap-[7px] rounded-[7px] border border-[#dce7df] bg-[var(--ui-color-surface)] px-[11px] text-xs font-[650] text-[#145b3e] no-underline hover:border-[#b7d0be] hover:bg-[#f5f9f6] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#9bc9a8] max-[560px]:min-h-11 max-[560px]:text-[11px]" target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}>{linkLabel}<ArrowRight size={14}/></Link>}
  </div>;
}

function DashboardContentSkeleton({ days, setDays, error, onRetry }: {
  days: number; setDays: (value: number) => void;
  error: string; onRetry: () => void;
}) {
  const shimmer = 'bg-[linear-gradient(100deg,#eef2ef_20%,#f7f9f7_42%,#eef2ef_64%)] bg-[length:220%_100%] motion-safe:animate-[workspace-skeleton_1.4s_ease-in-out_infinite] motion-reduce:animate-none motion-reduce:bg-[#f0f3f0]';
  return <div className="grid gap-4 max-[560px]:gap-3" aria-busy="true" aria-label="Loading overview data">
    <span className="sr-only" role="status">Loading overview metrics and sales analytics</span>
    {error && <div className="flex items-center gap-[13px] rounded-[13px] border border-[#f0d9d4] bg-[#fff9f8] p-[18px] text-[#a9493d]" role="alert"><CircleHelp size={20}/><div className="flex-1"><strong className="text-xs">Your workspace couldn’t load</strong><p className="mt-1 mb-0 text-[11px] leading-[1.5]">{error}</p></div><button className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-[7px] whitespace-nowrap rounded-lg border border-[#edd3ce] bg-[var(--ui-color-surface)] px-[13px] text-[11px] font-semibold text-[#9e463a] hover:border-[#d9aaa2] hover:bg-[#fff4f2] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#e8b6ad]" type="button" onClick={onRetry}>Try again</button></div>}
    <div className="grid grid-cols-4 gap-[14px] max-[980px]:grid-cols-2 max-[560px]:gap-[9px] max-[380px]:grid-cols-1">{[0, 1, 2, 3].map((stat) => <div key={stat} className="flex min-h-[136px] min-w-0 flex-col justify-center gap-[11px] rounded-[14px] border border-[#dfe7e2] bg-white px-5 pt-[19px] pb-3 max-[700px]:min-h-[124px] max-[700px]:p-[14px]"><i className={`${shimmer} mb-[15px] block size-[34px] rounded-[10px]`}/><b className={`${shimmer} mb-[9px] block h-[17px] w-[48%] rounded-[6px]`}/><span className={`${shimmer} block h-[9px] w-[76%] rounded-[6px]`}/></div>)}</div>
    <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,.9fr)] gap-[14px] max-[760px]:grid-cols-1 max-[760px]:gap-[10px] max-[560px]:gap-[11px]">
      <section className="col-span-full min-h-[205px] min-w-0 overflow-hidden rounded-[14px] border border-[#e2e9e4] bg-white max-[760px]:col-auto max-[560px]:min-h-[220px]">
        <header className="flex h-[54px] min-h-[56px] items-center justify-between gap-3 border-b border-[#edf1ee] px-[17px] max-[560px]:h-[50px] max-[560px]:min-h-[50px] max-[560px]:px-[13px]"><strong className="text-sm font-[650] text-[#111827]">Sales overview</strong><RangeSwitch days={days} setDays={setDays}/></header>
        <div className="flex items-center gap-3 px-5 pt-4 max-[560px]:px-[14px] max-[560px]:pt-[14px]"><i className="block h-6 w-[130px] rounded-[6px] bg-[#eef2ef] max-[560px]:w-[104px]"/><b className="block h-[22px] w-[74px] rounded-[6px] bg-[#eef2ef]"/></div>
        <div className="relative mx-[17px] mt-5 mb-1 h-[210px] overflow-hidden bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_51px,#edf1ee_52px)] after:absolute after:inset-[22%_0_12%] after:bg-[linear-gradient(100deg,#eef2ef_20%,#f7f9f7_42%,#eef2ef_64%)] after:bg-[length:220%_100%] after:content-[''] after:[clip-path:polygon(0_65%,9%_53%,17%_68%,25%_40%,34%_60%,43%_24%,52%_49%,61%_63%,70%_30%,79%_48%,88%_18%,100%_40%,100%_100%,0_100%)] motion-safe:after:animate-[workspace-skeleton_1.4s_ease-in-out_infinite] motion-reduce:after:animate-none motion-reduce:after:bg-[#f0f3f0] max-[760px]:h-[150px] max-[560px]:mx-[13px] max-[560px]:mt-[14px] max-[560px]:h-[190px]" aria-hidden="true"/>
        <div className="mx-5 mt-2 mb-[18px] grid grid-cols-3 gap-4 border-t border-[#edf1ee] pt-[14px] max-[560px]:mx-[13px] max-[560px]:gap-2">{[0,1,2].map((item) => <span className="grid gap-2" key={item}><i className="block h-2 w-[44%] rounded-[5px] bg-[#eef2ef]"/><b className="block h-4 w-[65%] rounded-[5px] bg-[#eef2ef]"/></span>)}</div>
      </section>
      {(['Top products', 'How people find you'] as const).map((title, index) => <section className="col-span-full min-h-[205px] min-w-0 overflow-hidden rounded-[14px] border border-[#e2e9e4] bg-white max-[760px]:col-auto max-[560px]:min-h-[220px]" key={title}>
        <header className="flex h-[54px] min-h-[56px] items-center justify-between gap-3 border-b border-[#edf1ee] px-[17px] max-[560px]:h-[50px] max-[560px]:min-h-[50px] max-[560px]:px-[13px]"><strong className="text-sm font-[650] text-[#111827]">{title}</strong></header>
        <div className="grid px-[17px] max-[560px]:px-[13px]">{Array.from({length: index ? 4 : 3}, (_, row) => <i key={row} className="flex h-12 items-center justify-between border-b border-[#edf1ee] last:border-0 before:block before:h-[7px] before:rounded-[4px] before:bg-[#eef2ef] before:content-[''] before:[width:36%] after:block after:h-[7px] after:w-[17%] after:rounded-[4px] after:bg-[#eef2ef] after:content-[''] max-[760px]:h-9"/>)}</div>
      </section>)}
    </div>
  </div>;
}
