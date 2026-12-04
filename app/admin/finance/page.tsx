import { redirect } from 'next/navigation';
import { AuthorizationError, getCurrentSession, requireAdmin } from '@/src/server/auth/permissions';
import FinanceConsole from './FinanceConsole';

export default async function AdminFinancePage() {
  const session = await getCurrentSession();
  if (!session?.user) redirect('/login?next=%2Fadmin%2Ffinance');
  try {
    await requireAdmin('process_refunds');
  } catch (error) {
    if (error instanceof AuthorizationError) return <main className="min-h-screen bg-canvas"><section className="mx-auto max-w-[1120px] px-6 pt-14 pb-[88px] max-[560px]:px-[18px] max-[560px]:pt-[38px] max-[560px]:pb-[70px]"><span className="text-[10px] font-extrabold uppercase tracking-[.15em] text-display">ADMIN ACCESS</span><h1 className="my-[10px] text-[clamp(32px,5vw,48px)] leading-[1.05] tracking-[-.06em]">Finance access restricted</h1><p className="max-w-[650px] text-sm leading-[1.75] text-muted">This workspace requires an authorized finance or compliance role with two-factor sign-in.</p></section></main>;
    throw error;
  }
  return <FinanceConsole />;
}
