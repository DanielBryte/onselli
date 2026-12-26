'use client';

import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, Check, ChevronDown, ChevronRight, LogOut, Plus, Rocket, PanelLeftClose, PanelLeftOpen, Menu, X, Wallet, CircleDollarSign, LayoutDashboard } from 'lucide-react';
import { authClient } from '@/src/server/auth/client';
import { useCreatorWorkspaceIdentity } from './CreatorWorkspaceIdentity';
import PricingModal from './PricingModal';
import { WorkspaceAvatar } from '@/app/components/WorkspaceAvatar';

const primaryItems = [
  { href: '/workspace', label: 'Overview', icon: <LayoutDashboard className="creator-nav-icon creator-nav-icon--overview" size={18} strokeWidth={1.9}/>, exact: true },
  { href: '/workspace/orders', label: 'Sales', icon: <CircleDollarSign size={18} strokeWidth={1.9}/> },
  { href: '/workspace/products', label: 'Products', icon: '/icons/products.svg' },
  { href: '/workspace/analytics', label: 'Analytics', icon: '/icons/analytics.svg' },
];

export default function CreatorNav({ desktopHidden = false }: { desktopHidden?: boolean }) {
  const { workspaceSlug, workspaceLogoUrl, activeWorkspaceId, workspaces, planId, billingEnabled } = useCreatorWorkspaceIdentity();
  const pathname = usePathname();
  const router = useRouter();
  const [marketingOpen, setMarketingOpen] = useState(pathname.startsWith('/workspace/forms') || pathname.startsWith('/workspace/campaigns') || pathname.startsWith('/workspace/automations'));
  const [contactsOpen, setContactsOpen] = useState(pathname.startsWith('/workspace/contacts'));
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [workspaceError, setWorkspaceError] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const openPricing = useCallback(() => { setDrawerOpen(false); setPricingOpen(true); }, []);
  useEffect(() => {
    window.addEventListener('onselli:open-pricing', openPricing);
    return () => window.removeEventListener('onselli:open-pricing', openPricing);
  }, [openPricing]);
  useEffect(() => setDrawerOpen(false), [pathname]);
  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = (event: MediaQueryListEvent) => { if (event.matches) setDrawerOpen(false); };
    desktopQuery.addEventListener('change', closeOnDesktop);
    return () => desktopQuery.removeEventListener('change', closeOnDesktop);
  }, []);
  useEffect(() => {
    if (!drawerOpen) return;
    const body = document.body;
    const scrollY = window.scrollY;
    const previousStyles = { overflow: body.style.overflow, position: body.style.position, top: body.style.top, left: body.style.left, right: body.style.right, width: body.style.width };
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    const drawer = drawerRef.current;
    const closeButton = drawer?.querySelector<HTMLButtonElement>('.creator-nav-drawer-close');
    closeButton?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') { event.preventDefault(); setDrawerOpen(false); return; }
      if (event.key !== 'Tab' || !drawer) return;
      const focusable = Array.from(drawer.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),select:not(:disabled),[tabindex]:not([tabindex="-1"])'));
      if (!focusable.length) { event.preventDefault(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) { event.preventDefault(); return; }
      if (event.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      body.style.overflow = previousStyles.overflow;
      body.style.position = previousStyles.position;
      body.style.top = previousStyles.top;
      body.style.left = previousStyles.left;
      body.style.right = previousStyles.right;
      body.style.width = previousStyles.width;
      window.scrollTo(0, scrollY);
      menuButtonRef.current?.focus();
    };
  }, [drawerOpen]);
  async function signOut() {
    await authClient.signOut();
    router.replace('/');
  }
  async function switchWorkspace(workspaceId: string) {
    if (workspaceId === activeWorkspaceId) { setProfileOpen(false); return; }
    setWorkspaceError('');
    const response = await fetch('/api/workspace/workspaces', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ workspaceId }) });
    if (!response.ok) { setWorkspaceError('Could not switch workspaces. Try again.'); return; }
    window.location.assign('/workspace');
  }
  function createWorkspace() {
    setProfileOpen(false);
    setDrawerOpen(false);
    router.push('/workspace/workspaces');
  }
  const isActive = (href: string, exact = false) => exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  const renderLink = ({ href, label, icon, exact, subItem = false }: { href: string; label: string; icon?: string | ReactNode; exact?: boolean; subItem?: boolean }) => {
    const active = isActive(href, exact);
    return <Link key={href} href={href} className={`flex ${subItem ? 'min-h-9 gap-[9px] px-[10px] text-[15px] max-[1023px]:min-h-10 max-[1023px]:text-sm' : 'min-h-[41px] gap-3 px-[11px] text-[17px] max-[1023px]:min-h-[42px] max-[1023px]:gap-[11px] max-[1023px]:px-[11px] max-[1023px]:text-base'} items-center rounded-[10px] font-[600] tracking-[-.02em] text-[#111827] no-underline transition-colors hover:bg-[#f4f7f5] hover:text-[#064b37] [&>svg]:h-[21px] [&>svg]:w-[21px] [&>svg]:shrink-0 [&>svg]:stroke-2 ${active ? 'active bg-[#eef3f1] text-[#111827]' : ''} ${collapsed && !subItem ? 'min-[1024px]:justify-center min-[1024px]:px-0 min-[1024px]:[&>span]:hidden' : ''}`} aria-current={active ? 'page' : undefined} title={collapsed ? label : undefined}>
      {typeof icon === 'string' ? <img className="creator-nav-icon h-[21px] w-[21px] flex-[0_0_21px] object-contain" src={icon} alt="" aria-hidden="true"/> : icon}<span className="whitespace-nowrap">{label}</span>
    </Link>;
  };
  return <>
  <header className="hidden sticky top-0 z-[120] h-[calc(60px_+_env(safe-area-inset-top))] grid-cols-[44px_minmax(0,1fr)_44px] items-center justify-between gap-2 border-b border-[#e7ebe8] bg-[var(--ui-color-surface)] pt-[env(safe-area-inset-top)] pr-4 pb-0 pl-1 backdrop-blur-none max-[1023px]:sticky max-[1023px]:grid max-[1023px]:min-h-0 max-[380px]:grid-cols-[44px_minmax(0,1fr)_44px] max-[380px]:gap-[6px] max-[380px]:pr-[10px] min-[768px]:max-[1023px]:pl-3">
    <button ref={menuButtonRef} type="button" className="col-start-1 row-start-1 grid h-11 w-11 flex-none place-items-center justify-self-start !rounded-[10px] border-0 bg-transparent !text-[#111827] transition-colors hover:bg-[#f1f4f1] hover:!text-[var(--ui-color-display)] focus-visible:!outline-[3px] focus-visible:!outline-offset-2 focus-visible:!outline-[#8dc39b]" aria-label={drawerOpen ? 'Close workspace navigation' : 'Open workspace navigation'} aria-expanded={drawerOpen} aria-controls="creator-workspace-navigation" onClick={() => setDrawerOpen((open) => !open)}><Menu size={21}/></button>
    <Link href="/workspace" className="col-start-2 row-start-1 flex w-full min-w-0 max-w-full items-center justify-start gap-2 overflow-hidden !text-[#111827] no-underline" aria-label="Onselli workspace"><img className="h-7 w-7 flex-none rounded-lg object-contain" src="/logo.png" alt=""/><strong className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-[18px] font-[750] tracking-[-.035em]">Onselli</strong></Link>
    <Link href="/workspace/notifications" className="col-start-3 row-start-1 grid h-11 w-11 flex-none place-items-center justify-self-end !rounded-[10px] border-0 bg-transparent !text-[#111827] no-underline transition-colors hover:bg-[#f1f4f1] hover:!text-[var(--ui-color-display)] focus-visible:!outline-[3px] focus-visible:!outline-offset-2 focus-visible:!outline-[#8dc39b]" aria-label="Notifications"><Bell size={22} strokeWidth={1.8}/></Link>
  </header>
  {drawerOpen && <button type="button" className="hidden cursor-pointer border-0 max-[1023px]:fixed max-[1023px]:inset-0 max-[1023px]:z-[1499] max-[1023px]:block max-[1023px]:h-full max-[1023px]:w-full max-[1023px]:!bg-[rgba(15,27,20,0.48)] max-[1023px]:backdrop-blur-[2px]" aria-label="Close workspace navigation" onClick={() => setDrawerOpen(false)}/>}
  <nav ref={drawerRef} id="creator-workspace-navigation" className={`creator-workspace__nav sticky top-0 z-20 flex h-dvh min-h-0 w-[270px] flex-col gap-0 overflow-hidden border-r border-[#e9ede9] bg-white px-[19px] pt-[22px] pb-4 [scrollbar-width:none] [@media(max-height:800px)_and_(min-width:1024px)]:pt-[13px] [@media(max-height:800px)_and_(min-width:1024px)]:pb-[10px] [@media(max-height:800px)_and_(min-width:1024px)]:overflow-y-auto max-[1023px]:fixed max-[1023px]:inset-y-0 max-[1023px]:left-0 max-[1023px]:z-[1500] max-[1023px]:h-dvh max-[1023px]:min-h-0 max-[1023px]:w-[min(86vw,320px)] max-[1023px]:overflow-x-hidden max-[1023px]:overflow-y-auto max-[1023px]:overscroll-contain max-[1023px]:px-[14px] max-[1023px]:pt-[calc(16px+env(safe-area-inset-top))] max-[1023px]:pb-[calc(16px+env(safe-area-inset-bottom))] max-[1023px]:border-0 max-[1023px]:border-r max-[1023px]:border-[#e5ebe6] max-[1023px]:shadow-[12px_0_36px_rgba(18,35,24,.12)] max-[1023px]:transition-[transform,visibility] max-[1023px]:duration-200 max-[767px]:w-[min(84vw,300px)] max-[767px]:px-3 max-[767px]:pt-[calc(13px+env(safe-area-inset-top))] max-[767px]:pb-[calc(13px+env(safe-area-inset-bottom))] ${desktopHidden ? 'min-[1024px]:hidden' : ''} ${collapsed ? 'is-collapsed min-[1024px]:w-[76px] min-[1024px]:px-3 min-[1024px]:[&_.creator-nav-brand]:hidden min-[1024px]:[&_.creator-nav-profile>strong]:hidden min-[1024px]:[&_.creator-nav-profile>svg]:hidden min-[1024px]:[&_.creator-nav-links_a>span]:hidden min-[1024px]:[&_.creator-nav-group-trigger>span]:hidden min-[1024px]:[&_.creator-nav-chevron]:hidden min-[1024px]:[&_.creator-nav-subitems]:hidden min-[1024px]:[&_.creator-nav-footer-links_span]:hidden min-[1024px]:[&_.creator-nav-profile]:justify-center min-[1024px]:[&_.creator-nav-profile]:p-0 min-[1024px]:[&_.creator-nav-links_a]:justify-center min-[1024px]:[&_.creator-nav-links_a]:px-0 min-[1024px]:[&_.creator-nav-group-trigger]:justify-center min-[1024px]:[&_.creator-nav-group-trigger]:px-0 min-[1024px]:[&_.creator-nav-footer-links_a]:justify-center min-[1024px]:[&_.creator-nav-footer-links_a]:px-0' : ''} ${drawerOpen ? 'is-drawer-open max-[1023px]:visible max-[1023px]:pointer-events-auto max-[1023px]:translate-x-0' : 'max-[1023px]:-translate-x-[105%] max-[1023px]:invisible max-[1023px]:pointer-events-none'}`} aria-label="Creator workspace" role={drawerOpen ? 'dialog' : 'navigation'} aria-modal={drawerOpen ? true : undefined}>
    <div className={`creator-nav-brand-row flex min-h-7 items-center px-0 max-[1023px]:w-full max-[1023px]:min-h-12 max-[1023px]:px-[2px] max-[1023px]:justify-between max-[1023px]:mb-[18px] max-[767px]:mb-[14px] [@media(max-height:760px)_and_(min-width:1024px)]:min-h-[26px] [@media(max-height:760px)_and_(min-width:1024px)]:mb-[7px] ${collapsed ? 'min-[1024px]:mb-[13px] min-[1024px]:justify-center' : 'mb-3 justify-between'}`}>
      <Link href="/workspace" className={`creator-nav-brand flex min-w-0 items-center gap-[9px] p-0 leading-none text-[#111827] no-underline max-[1023px]:gap-2.5 max-[1023px]:px-1 max-[1023px]:[&>img]:h-8 max-[1023px]:[&>img]:w-8 max-[1023px]:[&>strong]:text-[19px] ${collapsed ? 'hidden max-[1023px]:flex' : ''}`} aria-label="Onselli home">
        <img className="block h-7 w-7 flex-none rounded-lg border-0 bg-transparent p-0 object-cover shadow-none" src="/logo.png" alt="" />
        <strong className="block text-[18px] font-[650] leading-none tracking-[-.055em] text-[#111827]">Onselli</strong>
      </Link>
      <div className={`hidden items-center gap-1 max-[1023px]:hidden min-[1024px]:flex ${collapsed ? 'gap-0 [&>a]:h-7 [&>a]:w-7 [&>button]:h-7 [&>button]:w-7 [&>a>svg]:h-[18px] [&>a>svg]:w-[18px] [&>button>svg]:h-[18px] [&>button>svg]:w-[18px]' : ''}`}>
        <Link href="/workspace/notifications" aria-label="Notifications" title="Notifications" className={`grid h-[30px] w-[30px] flex-none place-items-center rounded-[9px] border-0 bg-transparent p-0 text-[#111827] transition-colors hover:bg-[#f0f4f1] hover:text-[#064b37] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#8dc39b] ${collapsed ? 'hidden' : ''}`}><Bell className="h-[19px] w-[19px] stroke-[2.1]" size={19} aria-hidden="true"/></Link>
        <button type="button" className="creator-nav-collapse grid h-[30px] w-[30px] flex-none cursor-pointer place-items-center rounded-[9px] border-0 bg-transparent p-0 text-[#111827] transition-colors hover:bg-[#f0f4f1] hover:text-[#064b37] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#8dc39b]" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {collapsed ? <PanelLeftOpen className="h-5 w-5 stroke-[2.2]" size={19}/> : <PanelLeftClose className="h-5 w-5 stroke-[2.2]" size={19}/>} 
        </button>
      </div>
      <button type="button" className="creator-nav-drawer-close hidden h-11 w-11 place-items-center rounded-xl border border-[#e5ebe6] bg-[var(--ui-color-surface)] text-[#111827] max-[1023px]:grid" aria-label="Close workspace navigation" onClick={() => setDrawerOpen(false)}><X size={20}/></button>
    </div>
    <div className="creator-nav-profile-wrap relative mb-[14px] max-[1023px]:mb-[15px]"><button type="button" className="creator-nav-profile flex min-h-12 w-full cursor-pointer items-center justify-between gap-2.5 rounded-[11px] border border-[#e6e8e6] bg-white px-3 text-[#111827] transition-colors hover:border-[#cbd8cf] hover:bg-[#fbfcfb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8dc39b] max-[850px]:min-h-11 max-[850px]:gap-[9px] max-[850px]:px-2" title={workspaceSlug || 'Creator workspace'} aria-expanded={profileOpen} aria-haspopup="menu" onClick={() => { setWorkspaceError(''); setProfileOpen((open) => !open); }}><WorkspaceAvatar src={workspaceLogoUrl} fallbackSeed={activeWorkspaceId || workspaceSlug || 'onselli'} className="creator-nav-profile-avatar max-[850px]:size-[30px] max-[850px]:basis-[30px] max-[850px]:rounded-lg"/><strong className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-left text-base font-semibold leading-[1.25] tracking-[-.02em] text-[#111827]">{workspaceSlug || 'Creator workspace'}</strong><ChevronRight className={`h-[19px] w-[19px] flex-[0_0_19px] text-[#111827] transition-transform duration-150 ${profileOpen ? 'rotate-90' : ''}`}/></button>{profileOpen && <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-[30] rounded-[10px] border border-[#e6e8e6] bg-[var(--ui-color-surface)] p-[5px] shadow-[0_8px_24px_#17231b18]" role="menu">
      {workspaces.length > 1 && <div className="mb-1 grid border-b border-[#edf0ed] px-[5px] pt-[7px] pb-[5px]"><span className="px-2 pt-1 pb-[7px] text-[9px] font-[750] tracking-[.1em] text-[#6b7280]">YOUR WORKSPACES</span>{workspaces.map((workspace) => <button type="button" key={workspace.id} className={`flex min-h-[34px] w-full cursor-pointer items-center justify-between gap-[9px] rounded-[7px] px-2 py-2 text-left font-[var(--font-manrope)] text-[12px] font-[500] text-[#111827] hover:bg-[#f1f4f2] ${workspace.id === activeWorkspaceId ? 'bg-[#eef4f0] text-[#07573d]' : 'bg-white'}`} onClick={() => void switchWorkspace(workspace.id)}><WorkspaceAvatar src={workspace.logoUrl} fallbackSeed={workspace.id} className="!size-[26px] !flex-[0_0_26px] !rounded-[7px] !p-0"/><span className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap">{workspace.slug}</span>{workspace.id === activeWorkspaceId && <Check size={14}/>}</button>)}</div>}
      <button className="flex w-full cursor-pointer items-center gap-[9px] rounded-[7px] border-0 bg-[var(--ui-color-surface)] p-2.5 text-left font-[var(--font-manrope)] text-[13px] font-[500] text-[#111827] hover:bg-[#f1f4f2]" type="button" onClick={createWorkspace}><Plus size={16}/>Add new workspace</button>
      {workspaceError && <p className="my-[3px] mx-2 text-[11px] text-[#a33b31]" role="alert">{workspaceError}</p>}
      <button className="flex w-full cursor-pointer items-center gap-[9px] rounded-[7px] border-0 bg-[var(--ui-color-surface)] p-2.5 text-left font-[var(--font-manrope)] text-[13px] font-[500] text-[#111827] hover:bg-[#f1f4f2]" type="button" onClick={() => void signOut()}><LogOut size={16}/>Sign out</button>
    </div>}</div>
    <Link href="/workspace/notifications" aria-label="Notifications" title="Notifications" className={`hidden h-12 w-full flex-none items-center justify-center rounded-[10px] text-[#111827] transition-colors hover:bg-[#f0f4f1] hover:text-[#064b37] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#8dc39b] ${collapsed ? 'min-[1024px]:flex' : ''}`}><Bell className="h-[22px] w-[22px] stroke-[2.1]" size={22} aria-hidden="true"/></Link>
    <div className="creator-nav-links grid flex-none gap-[5px] overflow-visible max-[1023px]:gap-1">
      {primaryItems.map(renderLink)}
      {renderLink({ href: '/workspace/earnings', label: 'Wallet & Payouts', icon: <Wallet size={18} strokeWidth={1.9}/> })}
      <button type="button" className={`creator-nav-group-trigger flex min-h-[41px] w-full cursor-pointer items-center gap-3 rounded-[10px] border-0 bg-transparent px-[11px] text-left font-[var(--font-manrope)] text-[17px] font-[600] tracking-[-.02em] text-[#111827] transition-colors hover:bg-[#f4f7f5] hover:text-[#064b37] max-[1023px]:min-h-[42px] max-[1023px]:gap-[11px] max-[1023px]:px-[11px] max-[1023px]:text-base [&>svg:first-child]:h-[21px] [&>svg:first-child]:w-[21px] [&>svg:first-child]:shrink-0 [&>svg:first-child]:stroke-2 ${pathname.startsWith('/workspace/contacts') ? 'active bg-[#eef3f1] text-[#111827]' : ''} ${collapsed ? 'min-[1024px]:justify-center min-[1024px]:px-0 [&>span]:min-[1024px]:hidden [&>.creator-nav-chevron]:min-[1024px]:hidden' : ''}`} onClick={() => setContactsOpen(!contactsOpen)} aria-expanded={contactsOpen}>
        <img className="creator-nav-icon h-[21px] w-[21px] flex-[0_0_21px] object-contain" src="/icons/contacts.svg" alt="" aria-hidden="true"/><span className="whitespace-nowrap">Contacts</span><ChevronDown className="creator-nav-chevron ml-auto h-[18px] w-[18px] flex-none stroke-[2.4]" size={18}/>
      </button>
      {contactsOpen && <div className={`creator-nav-subitems grid gap-0.5 py-0 pl-[31px] max-[1023px]:gap-[3px] max-[1023px]:py-[3px] max-[1023px]:pl-7 ${collapsed ? 'min-[1024px]:hidden' : ''}`}>{renderLink({ href: '/workspace/contacts', label: 'All contacts', subItem: true })}</div>}
      <button type="button" className={`creator-nav-group-trigger flex min-h-[41px] w-full cursor-pointer items-center gap-3 rounded-[10px] border-0 bg-transparent px-[11px] text-left font-[var(--font-manrope)] text-[17px] font-[600] tracking-[-.02em] text-[#111827] transition-colors hover:bg-[#f4f7f5] hover:text-[#064b37] max-[1023px]:min-h-[42px] max-[1023px]:gap-[11px] max-[1023px]:px-[11px] max-[1023px]:text-base [&>svg:first-child]:h-[21px] [&>svg:first-child]:w-[21px] [&>svg:first-child]:shrink-0 [&>svg:first-child]:stroke-2 ${pathname.startsWith('/workspace/forms') || pathname.startsWith('/workspace/campaigns') || pathname.startsWith('/workspace/automations') ? 'active bg-[#eef3f1] text-[#111827]' : ''} ${collapsed ? 'min-[1024px]:justify-center min-[1024px]:px-0 [&>span]:min-[1024px]:hidden [&>.creator-nav-chevron]:min-[1024px]:hidden' : ''}`} onClick={() => setMarketingOpen(!marketingOpen)} aria-expanded={marketingOpen}>
        <img className="creator-nav-icon h-[21px] w-[21px] flex-[0_0_21px] object-contain" src="/icons/marketing.svg" alt="" aria-hidden="true"/><span className="whitespace-nowrap">Marketing</span><ChevronDown className="creator-nav-chevron ml-auto h-[18px] w-[18px] flex-none stroke-[2.4]" size={18}/>
      </button>
      {marketingOpen && <div className={`creator-nav-subitems grid gap-0.5 py-0 pl-[31px] max-[1023px]:gap-[3px] max-[1023px]:py-[3px] max-[1023px]:pl-7 ${collapsed ? 'min-[1024px]:hidden' : ''}`}>{renderLink({ href: '/workspace/forms', label: 'Forms & leads', subItem: true })}<span className="creator-nav-coming-soon flex min-h-9 items-center justify-between gap-2 px-[10px] text-[14px] leading-[1.3] text-[#111827] max-[1023px]:min-h-10 max-[1023px]:text-sm"><span className="whitespace-nowrap">Email campaigns</span><small className="flex-none whitespace-nowrap text-[11px] font-medium text-[#6b7280]">Coming soon</small></span><span className="creator-nav-coming-soon flex min-h-9 items-center justify-between gap-2 px-[10px] text-[14px] leading-[1.3] text-[#111827] max-[1023px]:min-h-10 max-[1023px]:text-sm"><span className="whitespace-nowrap">Automation</span><small className="flex-none whitespace-nowrap text-[11px] font-medium text-[#6b7280]">Coming soon</small></span></div>}
      {renderLink({ href: '/workspace/media', label: 'Media Library', icon: '/icons/media-library.svg' })}
      {renderLink({ href: '/workspace/website', label: 'Website & Storefront', icon: '/icons/website.svg' })}
    </div>
    <div className="creator-nav-footer-links mt-auto grid flex-none gap-1.5 pt-2 max-[1023px]:gap-1 max-[1023px]:pt-[15px]">
      <a className={`flex min-h-[42px] items-center gap-3 rounded-[10px] px-[11px] text-[17px] font-[600] leading-[1.25] tracking-[-.02em] text-[#111827] no-underline hover:bg-[#f4f7f5] hover:text-[#064b37] max-[1023px]:min-h-10 max-[1023px]:gap-[11px] max-[1023px]:px-[11px] max-[1023px]:text-base [&>img]:h-[21px] [&>img]:w-[21px] [&>img]:shrink-0 ${collapsed ? 'min-[1024px]:justify-center min-[1024px]:px-0 [&>span]:min-[1024px]:hidden' : ''}`} href="mailto:support@onselli.com?subject=Onselli%20support" title={collapsed ? 'Support' : undefined}><img className="creator-nav-icon h-[21px] w-[21px] flex-[0_0_21px] object-contain" src="/icons/support.svg" alt="" aria-hidden="true"/><span className="whitespace-nowrap">Support</span></a>
      <Link href="/workspace/settings/profile" className={`flex min-h-[42px] items-center gap-3 rounded-[10px] px-[11px] text-[17px] font-[600] leading-[1.25] tracking-[-.02em] text-[#111827] no-underline hover:bg-[#f4f7f5] hover:text-[#064b37] max-[1023px]:min-h-10 max-[1023px]:gap-[11px] max-[1023px]:px-[11px] max-[1023px]:text-base [&>img]:h-[21px] [&>img]:w-[21px] [&>img]:shrink-0 ${isActive('/workspace/settings') ? 'active bg-[#eef3f1] font-[600] text-[#111827]' : ''} ${collapsed ? 'min-[1024px]:justify-center min-[1024px]:px-0 [&>span]:min-[1024px]:hidden' : ''}`} title={collapsed ? 'Settings' : undefined}><img className="creator-nav-icon h-[21px] w-[21px] flex-[0_0_21px] object-contain" src="/icons/settings.svg" alt="" aria-hidden="true"/><span className="whitespace-nowrap">Settings</span></Link>
    </div>
    <PricingModal open={pricingOpen} onOpen={openPricing} onClose={() => setPricingOpen(false)} currentPlan={planId} billingEnabled={billingEnabled} trigger={<button type="button" className={`flex min-h-12 w-full flex-none items-center justify-center gap-2.5 rounded-full border-0 bg-[#004b35] px-[15px] py-0 font-[var(--font-manrope)] text-sm font-[600] leading-[1.2] text-[var(--ui-color-surface)] text-center no-underline transition-[background-color,box-shadow,transform] duration-[160ms] ease-[ease] hover:-translate-y-px hover:bg-[#08734f] hover:shadow-[0_5px_14px_#08734f2e] active:translate-y-0 active:bg-[#075b40] active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-[3px] focus-visible:outline-[#97c9ae] max-[1023px]:min-h-[46px] max-[1023px]:mt-[10px] max-[1023px]:px-[14px] max-[1023px]:text-sm max-[1023px]:rounded-[13px] max-[850px]:inline-flex max-[850px]:min-h-[34px] max-[850px]:mt-1 max-[850px]:rounded-full max-[850px]:px-2.5 max-[850px]:text-[11px] [@media(max-height:800px)_and_(min-width:1024px)]:min-h-[38px] [@media(max-height:800px)_and_(min-width:1024px)]:mt-1.5 [@media(max-height:800px)_and_(min-width:1024px)]:px-[11px] [@media(max-height:800px)_and_(min-width:1024px)]:text-[12.5px] ${collapsed ? 'w-11 min-h-12 mx-auto p-0 [&>span]:hidden' : ''}`} title={collapsed ? 'Grow your business with Pro' : undefined} aria-label="Grow your business with Pro"><Rocket className="h-5 w-5 flex-none max-[1023px]:h-[19px] max-[1023px]:w-[19px] max-[850px]:h-[15px] max-[850px]:w-[15px] [@media(max-height:800px)_and_(min-width:1024px)]:h-[18px] [@media(max-height:800px)_and_(min-width:1024px)]:w-[18px]"/><span className={collapsed ? 'hidden' : undefined}>Grow your business with Pro.</span></button>}/>
  </nav></>;
}
