import { WorkspaceTopbar } from '@/app/workspace/WorkspaceTopbar';
import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import { ArrowRight, Bell, CircleDollarSign, Wallet } from 'lucide-react';
import CreatorNav from '../CreatorNav';
import { workspaceContentClass } from '../workspaceStyles';
import { requireCreator } from '@/src/server/auth/permissions';
import { getDatabase } from '@/src/server/db';
import { orders, payouts } from '@/src/server/db/schema';

type ActivityItem = { id: string; kind: 'order' | 'payout'; title: string; detail: string; date: Date; href: string };
const statusCopy: Record<string, string> = {
  paid: 'Payment confirmed', refunded: 'Refund issued', failed: 'Payment failed', expired: 'Checkout expired', cancelled: 'Cancelled', pending: 'Payment pending', needs_review: 'Needs review',
  requested: 'Requested', approved: 'Approved', processing: 'Processing', completed: 'Paid', rejected: 'Declined',
};

function amount(minor: bigint, currency: string) {
  try { return new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(minor) / 100); }
  catch { return `${currency} ${(Number(minor) / 100).toLocaleString('en-NG')}`; }
}

export default async function WorkspaceNotificationsPage() {
  const { creator } = await requireCreator();
  const db = getDatabase();
  const [recentOrders, recentPayouts] = await Promise.all([
    db.select({ id: orders.id, number: orders.number, status: orders.status, totalMinor: orders.totalMinor, currency: orders.currency, date: orders.updatedAt })
      .from(orders).where(eq(orders.creatorId, creator.id)).orderBy(desc(orders.updatedAt)).limit(15),
    db.select({ id: payouts.id, status: payouts.status, amountMinor: payouts.amountMinor, currency: payouts.currency, date: payouts.updatedAt })
      .from(payouts).where(eq(payouts.creatorId, creator.id)).orderBy(desc(payouts.updatedAt)).limit(15),
  ]);

  const activity: ActivityItem[] = [
    ...recentOrders.map((order): ActivityItem => ({ id: order.id, kind: 'order', title: `Order #${order.number}`, detail: `${statusCopy[order.status] ?? order.status}${order.status === 'paid' ? ` · ${amount(order.totalMinor, order.currency)}` : ''}`, date: order.date, href: '/workspace/orders' })),
    ...recentPayouts.map((payout): ActivityItem => ({ id: payout.id, kind: 'payout', title: 'Payout update', detail: `${statusCopy[payout.status] ?? payout.status} · ${amount(payout.amountMinor, payout.currency)}`, date: payout.date, href: '/workspace/earnings' })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 30);

  function formatDate(date: Date) {
    try { return new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short', timeZone: creator.timezone }).format(date); }
    catch { return new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' }).format(date); }
  }

  return <main className="creator-dashboard grid min-h-dvh min-w-0 grid-cols-[270px_minmax(0,1fr)] bg-[#f7f8f6] font-[var(--font-manrope)] text-[#111827] has-[.is-collapsed]:grid-cols-[76px_minmax(0,1fr)] max-[1023px]:block max-[1023px]:min-h-dvh max-[1023px]:overflow-x-clip"><CreatorNav/><div className="creator-dashboard__main min-w-0 bg-white max-[1023px]:w-full">
    <WorkspaceTopbar><div className="creator-breadcrumb flex min-w-0 max-w-full flex-wrap items-center gap-[11px] text-[13px] tracking-[.005em] text-[#99a29c] max-[850px]:gap-1.5 max-[850px]:text-xs max-[850px]:[&>strong]:min-w-0 max-[850px]:[&>strong]:[overflow-wrap:anywhere] [&>strong]:font-bold [&>strong]:text-[#111827]"><Link href="/workspace">Workspace</Link><span>/</span><strong>Notifications</strong></div></WorkspaceTopbar>
    <div className={`${workspaceContentClass} creator-dashboard__body max-w-[1120px]`}>
      <header className="mb-6 grid min-w-0 gap-[6px] max-[700px]:mb-[18px]"><h1 className="m-0 text-[clamp(29px,2.6vw,36px)] font-bold leading-[1.16] tracking-[-.04em] text-[#111827] max-[700px]:text-[clamp(27px,7vw,32px)]">Notifications</h1><p className="m-0 max-w-[680px] text-sm leading-[1.6] text-[#5f6f65]">Recent updates about orders and payouts.</p></header>
      <section className="overflow-hidden rounded-xl border border-[#e4e9e5] bg-[var(--ui-color-surface)]" aria-labelledby="notifications-activity-title">
        <header className="flex min-h-[54px] items-center border-b border-[#edf0ed] px-[18px] max-[560px]:min-h-[50px] max-[560px]:px-[14px]"><h2 id="notifications-activity-title" className="m-0 text-[15px] font-[650] !tracking-[-.02em] text-[#111827]">Recent activity</h2></header>
        {activity.length ? <div className="grid">{activity.map(item => <article className="flex min-w-0 items-center gap-[13px] border-b border-[#f0f2f0] px-[18px] py-[14px] last:border-0 max-[560px]:gap-[10px] max-[560px]:px-3 max-[560px]:py-[13px]" key={`${item.kind}-${item.id}`}>
          <span className="grid h-9 w-9 flex-none place-items-center rounded-[10px] bg-[#edf5ef] text-[#397954] max-[560px]:h-[34px] max-[560px]:w-[34px]">{item.kind === 'order' ? <CircleDollarSign size={18}/> : <Wallet size={18}/>}</span>
          <div className="grid min-w-0 flex-1 gap-[3px]"><strong className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-[650] text-[#111827] max-[560px]:text-[12px]">{item.title}</strong><span className="overflow-hidden text-ellipsis whitespace-nowrap text-[12px] text-[#66746b] max-[560px]:text-[11px]">{item.detail}</span><time className="text-[10px] text-[#8a958d]" dateTime={item.date.toISOString()}>{formatDate(item.date)}</time></div>
          <Link href={item.href} className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[7px] border border-[#e1e8e2] px-[9px] text-[11px] font-semibold !text-[#285c3c] no-underline hover:border-[#b9cfbd] hover:bg-[#f7faf7] focus-visible:!outline-[3px] focus-visible:!outline-offset-2 focus-visible:!outline-[#8dc39b] max-[560px]:min-h-10 max-[560px]:px-2 max-[560px]:text-[10px]">View<ArrowRight size={14}/></Link>
        </article>)}</div> : <div className="flex min-h-[230px] flex-col items-center justify-center gap-[9px] p-6 text-center max-[560px]:min-h-[190px]"><span className="grid h-10 w-10 flex-none place-items-center rounded-[10px] bg-[#edf5ef] text-[#397954]"><Bell size={20}/></span><strong className="text-[14px] font-[650] text-[#111827]">No activity yet</strong><p className="m-0 text-[12px] leading-[1.5] text-[#738078]">Sales and payout updates will appear here.</p></div>}
      </section>
    </div>
  </div></main>;
}
