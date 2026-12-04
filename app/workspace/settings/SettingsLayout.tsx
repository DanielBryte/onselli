import { WorkspaceTopbar } from '@/app/workspace/WorkspaceTopbar';
import Link from 'next/link';
import { CreditCard, PlugZap, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';
import CreatorNav from '../CreatorNav';
import { workspaceContentClass } from '../workspaceStyles';

export default function SettingsLayout({ section, children }: { section: 'profile' | 'payouts' | 'integrations'; children: ReactNode }) {
  const currentLabel = section === 'profile' ? 'Profile' : section === 'payouts' ? 'Payout methods' : 'Integrations';
  return <main className="creator-dashboard grid min-h-dvh min-w-0 grid-cols-[270px_minmax(0,1fr)] bg-[#f7f8f6] font-[var(--font-manrope)] text-[#111827] has-[.is-collapsed]:grid-cols-[76px_minmax(0,1fr)] max-[1023px]:block max-[1023px]:min-h-dvh max-[1023px]:overflow-x-clip"><CreatorNav/><div className="creator-dashboard__main min-w-0 bg-white max-[1023px]:w-full">
    <WorkspaceTopbar><div className="creator-breadcrumb flex min-w-0 max-w-full flex-wrap items-center gap-[11px] text-[13px] tracking-[.005em] text-[#99a29c] max-[850px]:gap-1.5 max-[850px]:text-xs max-[850px]:[&>strong]:min-w-0 max-[850px]:[&>strong]:[overflow-wrap:anywhere] [&>strong]:font-bold [&>strong]:text-[#111827]"><Link href="/workspace">Workspace</Link><span>/</span><Link href="/workspace/settings/profile">Settings</Link><span>/</span><strong>{currentLabel}</strong></div></WorkspaceTopbar>
    <div className={`${workspaceContentClass} creator-dashboard__body grid gap-5 text-sm`}>
      <h1 className="sr-only">{currentLabel}</h1>
      <div className="grid grid-cols-[220px_minmax(0,1fr)] items-start gap-4 max-[1000px]:grid-cols-[190px_minmax(0,1fr)] max-[767px]:grid-cols-1">
        <aside className="sticky top-[18px] grid gap-1 rounded-[13px] border border-[#e5ebe6] bg-[var(--ui-color-surface)] p-3 max-[767px]:static max-[767px]:flex max-[767px]:gap-[3px] max-[767px]:overflow-x-auto max-[767px]:p-[7px]" aria-label="Settings sections">
          <span className="px-[9px] py-2 text-[11px] font-extrabold tracking-[.075em] text-[#94a097] max-[767px]:hidden">SETTINGS</span>
          <Link className={`flex min-h-[42px] items-center gap-[9px] rounded-lg px-[9px] text-[13px] font-[650] leading-[1.35] !text-[#66756b] hover:bg-[#eef4ef] hover:!text-[#1d4930] focus-visible:!outline-[3px] focus-visible:!outline-offset-2 focus-visible:!outline-[#77bd8c] max-[767px]:flex-none max-[767px]:text-xs ${section === 'profile' ? 'bg-[#eef4ef] !text-[#1d4930]' : ''}`} href="/workspace/settings/profile" aria-current={section === 'profile' ? 'page' : undefined}><UserRound size={16}/> Profile</Link>
          <Link className={`flex min-h-[42px] items-center gap-[9px] rounded-lg px-[9px] text-[13px] font-[650] leading-[1.35] !text-[#66756b] hover:bg-[#eef4ef] hover:!text-[#1d4930] focus-visible:!outline-[3px] focus-visible:!outline-offset-2 focus-visible:!outline-[#77bd8c] max-[767px]:flex-none max-[767px]:text-xs ${section === 'payouts' ? 'bg-[#eef4ef] !text-[#1d4930]' : ''}`} href="/workspace/settings/payouts" aria-current={section === 'payouts' ? 'page' : undefined}><CreditCard size={16}/> Payout methods</Link>
          <Link className={`flex min-h-[42px] items-center gap-[9px] rounded-lg px-[9px] text-[13px] font-[650] leading-[1.35] !text-[#66756b] hover:bg-[#eef4ef] hover:!text-[#1d4930] focus-visible:!outline-[3px] focus-visible:!outline-offset-2 focus-visible:!outline-[#77bd8c] max-[767px]:flex-none max-[767px]:text-xs ${section === 'integrations' ? 'bg-[#eef4ef] !text-[#1d4930]' : ''}`} href="/workspace/settings/integrations" aria-current={section === 'integrations' ? 'page' : undefined}><PlugZap size={16}/> Integrations</Link>
        </aside>
        <div className="grid min-w-0 gap-[14px]">{children}</div>
      </div>
    </div>
  </div></main>;
}
