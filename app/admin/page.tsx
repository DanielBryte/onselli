import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AuthorizationError, getCurrentSession, requireAdmin } from '@/src/server/auth/permissions';

export default async function AdminHomePage() {
  const session = await getCurrentSession();
  if (!session?.user) redirect('/login?next=%2Fadmin');

  const currentUser = session.user as typeof session.user & { adminRole?: string | null; twoFactorEnabled?: boolean };
  if (currentUser.adminRole && !currentUser.twoFactorEnabled) {
    return <main className="min-h-screen bg-canvas"><section className="mx-auto max-w-[1120px] px-6 pt-14 pb-[88px] max-[560px]:px-[18px] max-[560px]:pt-[38px] max-[560px]:pb-[70px]"><span className="text-[10px] font-extrabold uppercase tracking-[.15em] text-display">ADMIN SECURITY</span><h1 className="my-[10px] text-[clamp(32px,5vw,48px)] leading-[1.05] tracking-[-.06em]">Secure your admin account</h1><p className="max-w-[650px] text-sm leading-[1.75] text-muted">Set up an authenticator app before opening admin tools.</p><Link href="/two-factor" className="mt-6 inline-flex items-center justify-center gap-[9px] rounded-full bg-mint px-5 py-[14px] text-[13px] font-extrabold text-[#042218] transition-[transform,background,color] duration-[180ms] hover:-translate-y-px hover:bg-mint-hover">Set up two-factor sign-in</Link></section></main>;
  }

  try {
    await requireAdmin('read_creators');
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return <main className="min-h-screen bg-canvas"><section className="mx-auto max-w-[1120px] px-6 pt-14 pb-[88px] max-[560px]:px-[18px] max-[560px]:pt-[38px] max-[560px]:pb-[70px]"><span className="text-[10px] font-extrabold uppercase tracking-[.15em] text-display">ADMIN ACCESS</span><h1 className="my-[10px] text-[clamp(32px,5vw,48px)] leading-[1.05] tracking-[-.06em]">Access restricted</h1><p className="max-w-[650px] text-sm leading-[1.75] text-muted">This account is not authorized for the admin workspace, or its two-factor sign-in is incomplete.</p><Link href="/" className="mt-6 inline-flex items-center justify-center gap-[9px] rounded-full bg-mint px-5 py-[14px] text-[13px] font-extrabold text-[#042218] transition-[transform,background,color] duration-[180ms] hover:-translate-y-px hover:bg-mint-hover">Return to Onselli</Link></section></main>;
    }
    throw error;
  }

  const user = session.user as typeof session.user & { adminRole?: string | null };
  const canApprovePayouts = user.adminRole === 'finance' || user.adminRole === 'super_admin';
  const canProcessRefunds = user.adminRole === 'finance' || user.adminRole === 'compliance' || user.adminRole === 'super_admin';

  return <main className="min-h-screen bg-canvas"><section className="mx-auto max-w-[1120px] px-6 pt-14 pb-[88px] max-[560px]:px-[18px] max-[560px]:pt-[38px] max-[560px]:pb-[70px]"><span className="text-[10px] font-extrabold uppercase tracking-[.15em] text-display">ONSELLI OPERATIONS</span><h1 className="my-[10px] text-[clamp(32px,5vw,48px)] leading-[1.05] tracking-[-.06em]">Admin workspace</h1><p className="max-w-[650px] text-sm leading-[1.75] text-muted">Signed in with {user.adminRole?.replaceAll('_', ' ')} access.</p>
    <div className="mt-8 grid gap-[10px]">
      {canApprovePayouts && <Link href="/admin/payouts" className="flex items-center justify-between gap-4 rounded-xl border border-border bg-white p-4 text-inherit no-underline"><div><span className="text-[10px] font-extrabold uppercase tracking-[.15em] text-display">FINANCE</span><h2 className="my-1.5 text-[17px]">Payout approvals</h2><p className="m-0 mt-[5px] text-[10px] text-muted">Review and record creator payout decisions.</p></div><span aria-hidden="true">→</span></Link>}
      {canProcessRefunds && <Link href="/admin/finance" className="flex items-center justify-between gap-4 rounded-xl border border-border bg-white p-4 text-inherit no-underline"><div><span className="text-[10px] font-extrabold uppercase tracking-[.15em] text-display">FINANCE</span><h2 className="my-1.5 text-[17px]">Refunds &amp; disputes</h2><p className="m-0 mt-[5px] text-[10px] text-muted">Review buyer cases, submit dispute evidence, and reconcile the Bachs platform balance.</p></div><span aria-hidden="true">→</span></Link>}
      {!canApprovePayouts && !canProcessRefunds && <div className="rounded-[15px] border border-dashed border-[#c8d8ce] bg-white/60 px-6 py-[38px] text-center"><h2 className="mb-2 mt-0 text-base">Admin tools</h2><p className="mx-auto mb-[18px] mt-0 max-w-[420px] text-xs leading-[1.7] text-muted">Your current role has no admin tools available in this workspace.</p></div>}
    </div>
  </section></main>;
}
