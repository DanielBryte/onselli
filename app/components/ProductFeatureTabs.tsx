'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Copy,
  Download,
  FilePlus2,
  Globe,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  Link2,
  LockKeyhole,
  Mail,
  MessageCircle,
  Package,
  PackageOpen,
  PanelLeftClose,
  Plus,
  RefreshCw,
  Search,
  Share,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Square,
  Store,
  UserRound,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import Logo from '@/app/components/Logo';
import { WorkspaceAvatar } from '@/app/components/WorkspaceAvatar';

function DashboardAnalyticsIcon({
  size = 15,
  className = '',
}: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M19 5H14V1C14 0.45 13.55 0 13 0H7C6.45 0 6 0.45 6 1V9H1C0.45 9 0 9.45 0 10V19C0 19.55 0.45 20 1 20H19C19.55 20 20 19.55 20 19V6C20 5.45 19.55 5 19 5ZM2 11H6V18H2V11ZM8 10V2H12V18H8V10ZM18 18H14V7H18V18Z"
        fill="currentColor"
      />
    </svg>
  );
}

const features = [
  {
    id: 'offers',
    label: 'Digital products',
    icon: BookOpen,
    eyebrow: 'Create and teach',
    title: 'Turn your knowledge into an offer.',
    body: 'Courses, digital downloads, payment links, and bundles live together in one simple workspace.',
    preview: 'offers',
  },
  {
    id: 'forms',
    label: 'Forms and leads',
    icon: ClipboardList,
    eyebrow: 'Collect better leads',
    title: 'Start with the right questions.',
    body: 'Pick a template, publish a form on your storefront, and track every response automatically.',
    preview: 'forms',
  },
  {
    id: 'sales',
    label: 'Sales and automation',
    icon: Zap,
    eyebrow: 'Sell with clarity',
    title: 'Keep every sale moving.',
    body: 'See gross sales, net earnings, daily volume, and paid orders in real time.',
    preview: 'sales',
  },
  {
    id: 'store',
    label: 'Store and payments',
    icon: Store,
    eyebrow: 'Your own storefront',
    title: 'Give every offer a home.',
    body: 'Build your creator storefront with reusable sections, live previews, and instant checkout.',
    preview: 'store',
  },
  {
    id: 'audience',
    label: 'Audience and email',
    icon: Users,
    eyebrow: 'Know your people',
    title: 'Build an audience you can serve.',
    body: 'Filter customers, leads, and email subscribers, track spend, and export anytime.',
    preview: 'audience',
  },
  {
    id: 'insights',
    label: 'Insights and payouts',
    icon: DashboardAnalyticsIcon,
    eyebrow: 'Wallet & payouts',
    title: 'Know where your business stands.',
    body: 'Review available and pending balances in NGN or USD and withdraw straight to your payout method.',
    preview: 'insights',
  },
] as const;

type PreviewType = (typeof features)[number]['preview'];
type Feature = (typeof features)[number];

const sidebarNav = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Sales', icon: CircleDollarSign },
  { label: 'Products', icon: Package },
  { label: 'Analytics', icon: DashboardAnalyticsIcon },
  { label: 'Forms & leads', icon: ClipboardList },
  { label: 'Wallet & Payouts', icon: Wallet },
  { label: 'Contacts', icon: Users, expandable: true },
  { label: 'Marketing', icon: Mail, expandable: true },
  { label: 'Website & Storefront', icon: Store },
];

function BrowserChrome({ url }: { url: string }) {
  return (
    <div
      className="grid h-10 shrink-0 grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-4 border-b border-[#e5e7eb] bg-[#f4f5f4] px-4 text-[#6b7280] max-[520px]:grid-cols-[auto_minmax(0,1fr)_auto] max-[520px]:gap-2 max-[520px]:px-2.5"
      aria-hidden="true"
    >
      <span className="flex gap-1.5">
        <i className="size-[7px] rounded-full bg-[#ff6058] shadow-[inset_0_0_0_1px_rgba(0,0,0,.1)]" />
        <i className="size-[7px] rounded-full bg-[#ffbd2e] shadow-[inset_0_0_0_1px_rgba(0,0,0,.1)]" />
        <i className="size-[7px] rounded-full bg-[#28c840] shadow-[inset_0_0_0_1px_rgba(0,0,0,.1)]" />
      </span>
      <span className="flex items-center gap-3 max-[520px]:hidden">
        <ChevronLeft size={12} />
        <ChevronRight size={12} />
      </span>
      <span className="grid h-[26px] min-w-0 grid-cols-[1fr_auto_1fr] items-center rounded-lg border border-[#e5e7eb] bg-white px-2.5">
        <LockKeyhole className="justify-self-end text-[#6b7280]" size={10} />
        <span className="mx-2 inline-flex h-[20px] min-w-0 items-center justify-center truncate rounded-full border border-[#ebedeb] bg-[#fafafa] px-3 text-[10px] text-[#6b7280]">
          {url}
        </span>
        <RefreshCw className="justify-self-start" size={10} />
      </span>
      <span className="flex items-center gap-3 max-[520px]:gap-2">
        <Share size={12} />
        <Plus size={13} />
        <Square size={11} />
      </span>
    </div>
  );
}

function WorkspaceShell({
  url,
  breadcrumb,
  activeNav,
  topbarRight,
  children,
}: {
  url: string;
  breadcrumb: string;
  activeNav: string;
  topbarRight?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e6e3] bg-white text-ink shadow-[0_6px_24px_rgba(17,24,39,0.05)]">
      <BrowserChrome url={url} />

      {/* Real Onselli Creator Workspace frame */}
      <div className="grid min-h-[390px] grid-cols-[144px_minmax(0,1fr)] max-[760px]:grid-cols-1">
        <aside
          className="flex flex-col border-r border-border-subtle bg-white px-2.5 py-2.5 max-[760px]:hidden"
          aria-label="Workspace navigation preview"
        >
          <div className="mb-2.5 flex items-center justify-between border-b border-border-subtle px-1 pb-2.5">
            <Logo className="gap-1.5 [&_.onselli-logo-mark]:size-6 [&_.onselli-logo-mark]:rounded-md [&_strong]:text-[14px] [&_strong]:tracking-[-.04em]" />
            <PanelLeftClose className="text-ink-secondary" size={13} />
          </div>

          <div className="mb-2.5 flex min-h-9 items-center gap-2 rounded-lg border border-border px-2 py-1.5">
            <WorkspaceAvatar fallbackSeed="amara" className="!h-6 !w-6 !basis-6 shrink-0 rounded-md" />
            <strong className="min-w-0 flex-1 truncate text-[10px] font-semibold text-ink">Amara</strong>
            <ChevronRight size={12} className="shrink-0 text-ink" />
          </div>

          <nav className="grid gap-0.5">
            {sidebarNav.map(({ label, icon: Icon, expandable }) => {
              const active = label === activeNav;
              return (
                <span
                  key={label}
                  className={`flex h-[25px] items-center gap-2 rounded-md px-2 text-[9px] font-medium ${
                    active ? 'bg-[#f0f3f1] font-semibold text-ink' : 'text-ink-secondary'
                  }`}
                >
                  <Icon size={12} strokeWidth={1.9} className={active ? 'text-display' : undefined} />
                  <span className="min-w-0 flex-1 truncate">{label}</span>
                  {expandable ? <ChevronDown size={10} /> : null}
                </span>
              );
            })}
          </nav>

          <div className="mt-auto pt-2.5">
            <span className="flex h-7 items-center justify-center rounded-full bg-brand px-2 text-[8px] font-semibold text-white">
              Pro Workspace
            </span>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col bg-white">
          <div className="flex h-9 shrink-0 items-center justify-between border-b border-border-subtle px-5 max-[520px]:px-3">
            <div className="flex min-w-0 items-center gap-2 text-[9px] text-muted">
              <span>Workspace</span>
              <span>/</span>
              <strong className="font-semibold text-ink">{breadcrumb}</strong>
            </div>
            {topbarRight ? <div className="shrink-0">{topbarRight}</div> : null}
          </div>

          <div className="flex-1 bg-[#fbfcfb] p-5 max-[520px]:p-3.5">{children}</div>
        </div>
      </div>
    </div>
  );
}

function OffersPreview() {
  const formats = [
    { label: 'Digital download', detail: 'Deliver files or a link.', icon: Download, box: 'bg-[#eef6f0]', iconBox: 'bg-[#deeee3] text-[#15563d]' },
    { label: 'Online course', detail: 'Teach with guided lessons.', icon: GraduationCap, box: 'bg-[#fff7e8]', iconBox: 'bg-[#ffedc6] text-[#87600e]' },
    { label: 'Payment link', detail: 'Collect fixed or open amounts.', icon: Link2, box: 'bg-[#eef3ff]', iconBox: 'bg-[#dfe8ff] text-[#3459a6]' },
    { label: 'Bundle', detail: 'Combine published offers.', icon: PackageOpen, box: 'bg-[#f6effa]', iconBox: 'bg-[#ebdef4] text-[#674383]' },
  ];

  const rows = [
    { title: 'Brand Clarity Workshop', meta: 'Course · 6 lessons', price: '₦18,000', sales: '42', status: 'Published', thumbBg: 'bg-[#e4edd9] text-[#07533e]' },
    { title: 'Creator Brand Playbook', meta: 'Digital download · PDF', price: '₦8,500', sales: '118', status: 'Published', thumbBg: 'bg-[#eee1cd] text-[#6d4916]' },
  ];

  return (
    <WorkspaceShell url="onselli.com/workspace/products" breadcrumb="Products" activeNav="Products">
      <div className="mb-3">
        <h4 className="m-0 text-[13px] font-bold tracking-[-.02em] text-ink">What would you like to publish?</h4>
        <p className="m-0 mt-0.5 text-[9px] text-[#758178]">Choose a format to start. Review everything before you publish.</p>
      </div>

      <div className="mb-3.5 grid grid-cols-2 gap-2">
        {formats.map(({ label, detail, icon: Icon, box, iconBox }) => (
          <div key={label} className={`flex items-center gap-2.5 rounded-xl p-2.5 ${box}`}>
            <span className={`grid size-7 shrink-0 place-items-center rounded-lg ${iconBox}`}>
              <Icon size={14} strokeWidth={1.9} />
            </span>
            <div className="min-w-0">
              <strong className="block truncate text-[10px] font-bold text-ink">{label}</strong>
              <span className="block truncate text-[8px] text-[#4b5563]">{detail}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-[#dfe7e2] bg-white">
        <div className="flex items-center justify-between border-b border-[#e9eeea] px-3.5 py-2">
          <div className="flex items-center gap-3 text-[9px] font-semibold">
            <span className="text-display-strong">All <b className="ml-0.5 rounded-full bg-[#f0f4f1] px-1.5 py-0.5 text-[8px] text-[#66766c]">6</b></span>
            <span className="text-[#65736a]">Published <b className="ml-0.5 rounded-full bg-[#f0f4f1] px-1.5 py-0.5 text-[8px]">4</b></span>
            <span className="text-[#65736a]">Drafts <b className="ml-0.5 rounded-full bg-[#f0f4f1] px-1.5 py-0.5 text-[8px]">2</b></span>
          </div>
          <span className="text-[8px] text-muted">Recently updated</span>
        </div>

        <div className="divide-y divide-[#edf1ee] px-3.5">
          {rows.map((row) => (
            <div key={row.title} className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-3 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className={`grid size-8 shrink-0 place-items-center rounded-lg text-[7px] font-extrabold uppercase leading-tight ${row.thumbBg}`}>
                  {row.title.slice(0, 5)}
                </span>
                <div className="min-w-0">
                  <strong className="block truncate text-[10px] font-semibold text-ink">{row.title}</strong>
                  <small className="block truncate text-[8px] text-[#7c8880]">{row.meta}</small>
                </div>
              </div>
              <span className="text-[10px] font-semibold tabular-nums text-ink">{row.price}</span>
              <span className="text-[9px] text-muted max-[480px]:hidden">{row.sales} sales</span>
              <span className="rounded-full bg-[#e8f6ec] px-2 py-0.5 text-[8px] font-bold text-[#176644]">
                {row.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </WorkspaceShell>
  );
}

function FormsPreview() {
  const templates = [
    { title: 'Contact us', detail: 'A simple way for customers to reach you.' },
    { title: 'Lead capture', detail: 'Start a conversation with a new prospect.' },
  ];

  const rows = [
    { title: 'Brand Clarity Intake', slug: '/c/amara/f/intake', responses: '142 responses', status: 'published' },
    { title: '1:1 Coaching Waitlist', slug: '/c/amara/f/waitlist', responses: '68 responses', status: 'published' },
  ];

  return (
    <WorkspaceShell
      url="onselli.com/workspace/forms"
      breadcrumb="Forms & leads"
      activeNav="Forms & leads"
      topbarRight={
        <span className="inline-flex items-center gap-1.5 text-[8px] font-semibold text-[#68766c]">
          <i className="size-1.5 rounded-full bg-[#62a977]" />
          Your lead inbox
        </span>
      }
    >
      <div className="mb-3">
        <h4 className="m-0 text-[16px] font-bold tracking-[-.03em] text-ink">Forms &amp; leads</h4>
        <p className="m-0 mt-0.5 text-[9px] text-[#5f6f65]">Collect leads and requests with forms on your store.</p>
      </div>

      <div className="mb-3 rounded-xl border border-[#e3e9e3] bg-white p-3.5">
        <p className="m-0 text-[10px] font-bold text-ink">Start with a template</p>
        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          {templates.map((tpl) => (
            <div key={tpl.title} className="rounded-xl border border-[#e3e9e3] bg-[#fbfcfb] p-3">
              <span className="grid size-6 place-items-center rounded-md bg-[#eaf4ed] text-[#176644]">
                <FilePlus2 size={12} />
              </span>
              <strong className="mt-2 block text-[10px] font-bold text-ink">{tpl.title}</strong>
              <small className="mt-0.5 block text-[8px] leading-snug text-[#5f6f65]">{tpl.detail}</small>
              <span className="mt-2 inline-flex items-center gap-1 text-[8px] font-bold text-[#176644]">
                Use template <ArrowRight size={9} />
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[#e3e9e3] bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[10px] font-bold text-ink">
            Your forms <b className="ml-1 rounded-full bg-[#eef4ef] px-1.5 py-0.5 text-[8px] font-semibold text-[#55705e]">2</b>
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-[#d4e0d8] px-2 py-1 text-[8px] text-[#718078]">
            <Search size={9} /> Search forms
          </span>
        </div>

        <div className="divide-y divide-[#edf0ed]">
          {rows.map((row) => (
            <div key={row.title} className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2.5 py-2">
              <span className="rounded-full bg-[#e8f6ec] px-2 py-0.5 text-[7px] font-extrabold uppercase text-[#176644]">
                {row.status}
              </span>
              <div className="min-w-0">
                <strong className="block truncate text-[10px] font-semibold text-ink">{row.title}</strong>
                <small className="block truncate text-[8px] text-[#7d887f]">{row.slug}</small>
              </div>
              <span className="text-[8px] text-[#718078] max-[480px]:hidden">{row.responses}</span>
              <span className="inline-flex items-center gap-1 rounded-md border border-[#cbd8cf] px-2 py-1 text-[8px] font-bold text-[#155b3b]">
                Edit <Copy size={9} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </WorkspaceShell>
  );
}

function SalesPreview() {
  const dailyBars = [22, 34, 28, 44, 38, 56, 48, 64, 58, 72, 66, 84, 76, 94];
  const orders = [
    { product: 'Brand Clarity Workshop', number: '#ONS-1042', buyer: 'Maya Johnson', paid: '₦18,000', status: 'paid' },
    { product: 'Creator Brand Playbook', number: '#ONS-1041', buyer: 'Sam Okafor', paid: '₦8,500', status: 'paid' },
  ];

  return (
    <WorkspaceShell url="onselli.com/workspace/orders" breadcrumb="Sales" activeNav="Sales">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h4 className="m-0 text-[16px] font-bold tracking-[-.03em] text-ink">Sales</h4>
          <p className="m-0 mt-0.5 text-[9px] text-[#5f6963]">Orders, revenue, and refunds at a glance.</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-lg border border-[#dfe7e1] bg-white px-2.5 py-1.5 text-[9px] font-semibold text-ink">
          <Download size={10} /> Export CSV
        </span>
      </div>

      <div className="mb-3 grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-[#e2e9e4] bg-white p-2.5">
          <span className="block text-[8px] font-medium text-[#68776e]">Gross sales</span>
          <strong className="mt-1.5 block text-[14px] font-semibold tabular-nums text-ink">₦248,500</strong>
          <small className="block text-[7px] text-[#6c7670]">Across 38 paid orders</small>
        </div>
        <div className="rounded-xl border border-[#e2e9e4] bg-white p-2.5">
          <span className="block text-[8px] font-medium text-[#68776e]">You earn</span>
          <strong className="mt-1.5 block text-[14px] font-semibold tabular-nums text-ink">₦236,075</strong>
          <small className="block text-[7px] text-[#6c7670]">After platform fees</small>
        </div>
        <div className="rounded-xl border border-[#e2e9e4] bg-white p-2.5">
          <span className="block text-[8px] font-medium text-[#68776e]">Pending</span>
          <strong className="mt-1.5 block text-[14px] font-semibold tabular-nums text-ink">2</strong>
          <small className="block text-[7px] text-[#6c7670]">₦26,500 awaiting payment</small>
        </div>
      </div>

      <div className="mb-3 rounded-xl border border-[#e1e8e3] bg-white p-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-ink">
            <BarChart3 size={12} className="text-[#075b40]" /> Daily sales
          </span>
          <span className="rounded-md border border-[#e1e8e3] px-2 py-0.5 text-[8px] font-semibold text-ink">NGN</span>
        </div>
        <div className="mt-2.5 flex h-14 items-end gap-1.5 border-b border-[#e7ede9] px-0.5">
          {dailyBars.map((h, i) => (
            <i key={i} className="flex-1 rounded-t-[3px] bg-[#0d523d] opacity-90" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e1e8e3] bg-white px-3">
        <div className="grid grid-cols-[1.3fr_1fr_auto_auto] gap-2 border-b border-[#e8eeea] py-2 text-[8px] font-semibold uppercase tracking-wider text-[#79857d]">
          <span>Order</span>
          <span>Buyer</span>
          <span>Paid</span>
          <span>Status</span>
        </div>
        {orders.map((order) => (
          <div key={order.number} className="grid grid-cols-[1.3fr_1fr_auto_auto] items-center gap-2 border-b border-[#edf1ee] py-2 last:border-0">
            <div className="min-w-0">
              <strong className="block truncate text-[9px] font-semibold text-ink">{order.product}</strong>
              <small className="block text-[7px] text-[#829087]">{order.number}</small>
            </div>
            <span className="truncate text-[9px] text-ink">{order.buyer}</span>
            <span className="text-[9px] font-bold text-[#08734e]">{order.paid}</span>
            <span className="rounded-full bg-[#eef2ef] px-2 py-0.5 text-[8px] font-semibold capitalize text-[#627168]">
              {order.status}
            </span>
          </div>
        ))}
      </div>
    </WorkspaceShell>
  );
}

function StorePreview() {
  const storeProducts = [
    {
      type: 'Course',
      title: 'Brand Clarity Workshop',
      description: 'A practical framework to clarify your positioning and launch offers.',
      price: '₦18,000',
      icon: BookOpen,
    },
    {
      type: 'Digital download',
      title: 'Creator Brand Playbook',
      description: 'Templates, scripts, and checklists for your first digital launch.',
      price: '₦8,500',
      icon: Download,
    },
  ];

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e6e3] bg-white text-ink shadow-[0_6px_24px_rgba(17,24,39,0.05)]">
      <BrowserChrome url="onselli.com/c/amara" />

      {/* Exact BuyerStorefront header (app/c/[slug]/buyer-storefront.tsx) */}
      <div className="flex h-10 items-center justify-between border-b border-border-subtle bg-white px-5 max-[520px]:px-3.5">
        <div className="flex items-center gap-2">
          <span className="grid size-6 place-items-center rounded-full border border-border bg-brand-tint text-[9px] font-bold text-display-strong">
            A
          </span>
          <strong className="text-[11px] font-semibold tracking-[-.015em] text-ink">Amara Ade</strong>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-6 items-center gap-1 rounded-full border border-border bg-white px-2 text-[9px] font-semibold text-ink">
            NGN <ChevronDown size={9} className="text-muted" />
          </span>
          <span className="grid size-6 place-items-center rounded-full border border-border bg-white text-ink">
            <ShoppingBag size={10} />
          </span>
          <span className="inline-flex h-6 items-center gap-1 rounded-full border border-border bg-white px-2 text-[9px] font-semibold text-ink">
            <UserRound size={10} /> Sign in
          </span>
        </div>
      </div>

      {/* Storefront main body */}
      <div className="flex flex-1 flex-col bg-white px-5 pb-3.5 pt-4 max-[520px]:px-3.5">
        {/* Creator profile header */}
        <div className="flex items-start gap-3.5 border-b border-border-subtle pb-3.5">
          <WorkspaceAvatar fallbackSeed="amara" className="!size-11 !basis-11 shrink-0 rounded-full border border-border-subtle" />

          <div className="min-w-0 flex-1">
            <h4 className="m-0 text-[15px] font-bold leading-tight tracking-[-.03em] text-ink">Amara Ade</h4>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-medium text-muted">@amara</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-tint px-2 py-0.5 text-[8px] font-semibold text-display-strong">
                <Sparkles size={8} />
                Verified Creator
              </span>
            </div>
            <p className="mb-0 mt-1 line-clamp-1 text-[10px] text-muted">
              Brand strategist &amp; educator sharing practical courses and digital playbooks.
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-2.5 py-0.5 text-[8px] font-semibold text-ink">
                <MessageCircle size={9} /> Contact creator
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-2.5 py-0.5 text-[8px] font-semibold text-ink">
                <Globe size={9} /> Website
              </span>
            </div>
          </div>
        </div>

        {/* Catalog toolbar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            <span className="inline-flex items-center gap-1 rounded-full border border-display bg-display px-2.5 py-1 text-[9px] font-semibold text-white">
              All products <b className="rounded-full bg-white/20 px-1 text-[8px]">4</b>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-2.5 py-1 text-[9px] font-semibold text-muted">
              Courses <b className="rounded-full bg-black/[.06] px-1 text-[8px]">2</b>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-2.5 py-1 text-[9px] font-semibold text-muted max-[480px]:hidden">
              Digital downloads <b className="rounded-full bg-black/[.06] px-1 text-[8px]">2</b>
            </span>
          </div>

          <span className="inline-flex h-6 items-center gap-1.5 rounded-full border border-border bg-white px-2.5 text-[9px] text-muted">
            <Search size={10} /> Search products...
          </span>
        </div>

        {/* Product grid matching BuyerStorefront cards */}
        <div className="mt-3 grid grid-cols-2 gap-3 max-[480px]:grid-cols-1">
          {storeProducts.map((product) => {
            const TypeIcon = product.icon;
            return (
              <div
                key={product.title}
                className="flex flex-col overflow-hidden rounded-xl border border-[#e7ede8] bg-white"
              >
                <div className="relative flex h-[74px] w-full flex-col items-center justify-center gap-1 bg-[#f4f7f5] p-2 text-center">
                  <span className="absolute left-2 top-2 rounded border border-white bg-white px-1.5 py-0.5 text-[7px] font-extrabold uppercase tracking-wider text-ink">
                    {product.type}
                  </span>
                  <span className="grid size-6 place-items-center rounded-md bg-white text-display-strong shadow-2xs">
                    <TypeIcon size={12} />
                  </span>
                  <span className="line-clamp-1 text-[8px] font-medium text-muted">{product.title}</span>
                </div>

                <div className="flex flex-1 flex-col p-2.5">
                  <span className="text-[7px] font-bold uppercase tracking-wider text-muted">{product.type}</span>
                  <strong className="mt-0.5 line-clamp-1 text-[11px] font-semibold text-ink">{product.title}</strong>
                  <p className="mb-2 mt-0.5 line-clamp-1 text-[9px] text-muted">{product.description}</p>
                  <div className="mt-auto flex items-center justify-between border-t border-[#f0f4f1] pt-1.5">
                    <strong className="text-[11px] font-extrabold tabular-nums text-ink">{product.price}</strong>
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-display">
                      View <ArrowRight size={9} />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Powered by Onselli footer */}
        <div className="mt-2.5 flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5ece6] bg-white px-2.5 py-0.5 text-[8px] font-semibold text-muted">
            <span>Powered by</span>
            <Image src="/logo.png" alt="Onselli" width={12} height={12} className="size-3 object-contain" />
            <span className="font-bold text-ink">Onselli</span>
          </span>
        </div>
      </div>
    </div>
  );
}

function AudiencePreview() {
  const rows = [
    { name: 'Maya Johnson', email: 'maya@studio.co', purchases: '2', spend: '₦26,500', last: 'Brand Clarity', status: 'Customer', pill: 'bg-[#e7f3ec] text-[#0c6948]' },
    { name: 'Tomi Ade', email: 'tomi@design.ng', purchases: '0', spend: '₦0', last: 'Intake form', status: 'Subscriber', pill: 'bg-[#e9efff] text-[#3155ad]' },
    { name: 'Sam Okafor', email: 'sam@okafor.io', purchases: '1', spend: '₦18,000', last: 'Brand Clarity', status: 'Customer', pill: 'bg-[#e7f3ec] text-[#0c6948]' },
  ];

  return (
    <WorkspaceShell url="onselli.com/workspace/contacts" breadcrumb="Contacts" activeNav="Contacts">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h4 className="m-0 text-[16px] font-bold tracking-[-.03em] text-ink">Contacts</h4>
          <p className="m-0 mt-0.5 text-[9px] text-[#758178]">Manage buyers, leads, and subscribers.</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-lg border border-[#cbd8cf] bg-white px-2.5 py-1.5 text-[9px] font-semibold text-display">
          <Download size={10} /> Export CSV
        </span>
      </div>

      <div className="mb-3 grid grid-cols-4 gap-2 max-[540px]:grid-cols-2">
        {[
          { label: 'Total contacts', value: '512', icon: Users, color: 'bg-[#e7f3ec] text-[#176346]' },
          { label: 'Customers', value: '128', icon: ShoppingBag, color: 'bg-[#e9efff] text-[#3657b7]' },
          { label: 'Avg. spend', value: '₦16,400', icon: CircleDollarSign, color: 'bg-[#fff3d8] text-[#986b0a]' },
          { label: 'Subscribers', value: '340', icon: Mail, color: 'bg-[#f3e9fb] text-[#7b3ca2]' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-xl border border-[#dfe7e2] bg-white p-2.5">
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-[8px] font-medium text-[#68776e]">{label}</span>
              <span className={`grid size-5 shrink-0 place-items-center rounded-md ${color}`}>
                <Icon size={10} />
              </span>
            </div>
            <strong className="mt-1.5 block text-[13px] font-semibold tabular-nums text-ink">{value}</strong>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e2e9e4] bg-white">
        <div className="flex gap-4 border-b border-[#e9eeea] px-3.5 py-2 text-[9px] font-semibold">
          <span className="text-display-strong">All <b className="ml-0.5 rounded-full bg-[#f0f4f1] px-1.5 py-0.5 text-[8px] text-[#6f7c73]">512</b></span>
          <span className="text-[#65736a]">Customers <b className="ml-0.5 rounded-full bg-[#f0f4f1] px-1.5 py-0.5 text-[8px]">128</b></span>
          <span className="text-[#65736a]">Subscribers <b className="ml-0.5 rounded-full bg-[#f0f4f1] px-1.5 py-0.5 text-[8px]">340</b></span>
        </div>

        <div className="grid grid-cols-[1.4fr_auto_auto_auto] gap-2 border-b border-[#e8eeea] bg-[#f8faf8] px-3.5 py-1.5 text-[8px] font-semibold uppercase tracking-wider text-[#76837b]">
          <span>Contact</span>
          <span>Spend</span>
          <span>Last activity</span>
          <span>Status</span>
        </div>

        <div className="divide-y divide-[#edf1ee] px-3.5">
          {rows.map((row) => (
            <div key={row.email} className="grid grid-cols-[1.4fr_auto_auto_auto] items-center gap-2 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#e3f1e7] text-[8px] font-extrabold text-display">
                  {row.name.slice(0, 1)}
                </span>
                <div className="min-w-0">
                  <strong className="block truncate text-[9px] font-bold text-ink">{row.name}</strong>
                  <small className="block truncate text-[7px] text-[#7b8981]">{row.email}</small>
                </div>
              </div>
              <span className="text-[9px] font-semibold tabular-nums text-ink">{row.spend}</span>
              <span className="text-[8px] text-muted max-[480px]:hidden">{row.last}</span>
              <span className={`rounded-full px-2 py-0.5 text-[8px] font-semibold ${row.pill}`}>
                {row.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </WorkspaceShell>
  );
}

function InsightsPreview() {
  return (
    <WorkspaceShell url="onselli.com/workspace/earnings" breadcrumb="Wallet & Payouts" activeNav="Wallet & Payouts">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h4 className="m-0 text-[16px] font-bold tracking-[-.03em] text-ink">Wallet &amp; payouts</h4>
          <p className="m-0 mt-0.5 text-[9px] text-[#5f6f65]">Manage your balances, payouts, and transaction history.</p>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-lg border border-[#e0e8e2] bg-[#f4f7f4] p-0.5 text-[8px] font-semibold">
            <span className="rounded-md bg-white px-2 py-1 text-[#144b37] shadow-xs">NGN</span>
            <span className="px-2 py-1 text-[#637168]">USD</span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md bg-[#07573d] px-2.5 py-1.5 text-[8px] font-semibold text-white">
            Withdraw funds <ArrowUpRight size={10} />
          </span>
        </div>
      </div>

      <div className="mb-3 grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-[#dfe7e2] bg-white p-2.5">
          <span className="block text-[8px] font-medium text-[#68776e]">Available to withdraw</span>
          <strong className="mt-1.5 block text-[14px] font-semibold tabular-nums text-ink">₦224,075</strong>
          <small className="block text-[7px] text-[#6c7670]">Settled funds ready</small>
        </div>
        <div className="rounded-xl border border-[#dfe7e2] bg-white p-2.5">
          <span className="block text-[8px] font-medium text-[#68776e]">Pending</span>
          <strong className="mt-1.5 block text-[14px] font-semibold tabular-nums text-ink">₦12,000</strong>
          <small className="block text-[7px] text-[#6c7670]">Awaiting settlement</small>
        </div>
        <div className="rounded-xl border border-[#dfe7e2] bg-white p-2.5">
          <span className="block text-[8px] font-medium text-[#68776e]">Paid out</span>
          <strong className="mt-1.5 block text-[14px] font-semibold tabular-nums text-ink">₦480,000</strong>
          <small className="block text-[7px] text-[#6c7670]">Sent to bank</small>
        </div>
      </div>

      <div className="grid grid-cols-[1.08fr_0.92fr] gap-2.5 max-[540px]:grid-cols-1">
        <div className="rounded-xl border border-[#e1e8e3] bg-white p-3">
          <strong className="block text-[11px] font-bold text-ink">Withdraw funds</strong>
          <p className="m-0 mt-0.5 text-[8px] text-[#758279]">Sent to your default NGN payout destination.</p>
          <div className="mt-2.5 grid gap-1.5">
            <div className="rounded-lg border border-[#dce5de] px-2.5 py-1.5 text-[9px] font-medium text-ink">
              Access Bank · •••• 4821 · Default
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[#dce5de] px-2.5 py-1.5 text-[9px]">
              <span className="font-bold text-[#65746a]">NGN</span>
              <strong className="font-semibold tabular-nums text-ink">150,000</strong>
            </div>
            <span className="mt-0.5 inline-flex h-7 items-center justify-center gap-1 rounded-lg bg-[#07573d] text-[9px] font-semibold text-white">
              Review withdrawal <ArrowUpRight size={10} />
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#e1e8e3] bg-white p-3">
          <strong className="block text-[11px] font-bold text-ink">Selected payout method</strong>
          <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-[#e7ece8] bg-[#fafcfb] p-2">
            <span className="grid size-7 shrink-0 place-items-center rounded-md bg-[#eaf3ed] text-[#286747]">
              <Landmark size={13} />
            </span>
            <div className="min-w-0">
              <small className="block text-[7px] text-[#869188]">NGN destination</small>
              <strong className="block truncate text-[9px] font-semibold text-ink">Access Bank · •••• 4821</strong>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-[#edf0ed] pt-2 text-[8px]">
            <span className="font-semibold text-[#287143]">Ready for payouts</span>
            <span className="inline-flex items-center gap-1 font-semibold text-ink">
              <ShieldCheck size={11} className="text-[#287143]" /> Verified
            </span>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}

function Preview({ type }: { type: PreviewType }) {
  if (type === 'offers') return <OffersPreview />;
  if (type === 'forms') return <FormsPreview />;
  if (type === 'sales') return <SalesPreview />;
  if (type === 'store') return <StorePreview />;
  if (type === 'audience') return <AudiencePreview />;
  return <InsightsPreview />;
}

export default function ProductFeatureTabs() {
  const [activeId, setActiveId] = useState<Feature['id']>('offers');
  const active = features.find((feature) => feature.id === activeId) ?? features[0];

  return (
    <div className="mt-11 w-full overflow-hidden rounded-[24px] border border-[#e5e7eb] bg-white max-[760px]:mt-8 max-[760px]:rounded-[18px]">
      <div className="border-b border-[#eaebea] bg-white px-4 py-4 sm:px-8">
        <div
          className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:justify-center"
          role="tablist"
          aria-label="Onselli products"
        >
          {features.map((feature) => {
            const Icon = feature.icon;
            const selected = active.id === feature.id;
            return (
              <button
                key={feature.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(feature.id)}
                className={`inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-[13px] font-bold transition-colors ${
                  selected
                    ? 'border-display bg-display text-white'
                    : 'border-[#e5e7eb] bg-[#f7f8f7] text-ink-secondary hover:border-[#d1d5db] hover:bg-[#eff1ef] hover:text-ink'
                }`}
              >
                <Icon size={15} strokeWidth={2} className={selected ? 'text-white' : 'text-muted'} />
                <span>{feature.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white">
        <div className="grid grid-cols-1 items-center gap-10 px-6 py-9 sm:px-10 sm:py-12 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-10 lg:px-11 lg:py-12">
          <div className="text-left">
            <span className="block text-[11px] font-extrabold uppercase tracking-[.16em] text-brand">
              {active.eyebrow}
            </span>

            <h3 className="mt-4 max-w-[460px] text-[clamp(28px,3.2vw,46px)] font-[650] leading-[1.04] tracking-[-.05em] text-ink">
              {active.title}
            </h3>

            <p className="mt-4 max-w-[410px] text-[15px] leading-[1.68] text-muted">
              {active.body}
            </p>

            <Link
              href="/signup"
              className="mt-7 inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-display px-6 text-sm font-extrabold text-white shadow-[0_2px_0_rgba(0,34,18,0.2)] transition hover:bg-brand"
            >
              Start for free
              <ArrowRight size={16} />
            </Link>
          </div>

          <Preview type={active.preview} />
        </div>
      </div>
    </div>
  );
}
