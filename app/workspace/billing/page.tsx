'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, CircleAlert, LoaderCircle } from 'lucide-react';

type Result = { ok: boolean; pending?: boolean; error?: string; planId?: string };

export default function BillingReturnPage() {
  const [result, setResult] = useState<Result | null>(null);
  useEffect(() => {
    const reference = new URLSearchParams(window.location.search).get('reference');
    if (!reference) {
      setResult({ ok: false, error: 'We could not find a payment reference. Check your billing status or contact support.' });
      return;
    }
    let active = true;
    void (async () => {
      try {
        for (let attempt = 0; attempt < 10; attempt += 1) {
          const response = await fetch(`/api/billing/verify?reference=${encodeURIComponent(reference)}`, { cache: 'no-store' });
          const data = await response.json().catch(() => ({}));
          if (response.status === 202 && data.pending) {
            if (attempt < 9) await new Promise((resolve) => window.setTimeout(resolve, 1500));
            continue;
          }
          if (!response.ok) throw new Error(data.error || 'We could not confirm your payment.');
          if (active) setResult({ ok: true, planId: data.planId });
          return;
        }
        if (active) setResult({ ok: false, pending: true, error: 'Your payment is still syncing. Your plan will activate as soon as Bachs confirms it.' });
      } catch (error: unknown) {
        if (active) setResult({ ok: false, error: error instanceof Error ? error.message : 'We could not confirm your payment.' });
      }
    })();
    return () => { active = false; };
  }, []);

  return <main className="grid min-h-screen place-items-center bg-[var(--ui-color-surface)] p-6"><section className="w-full max-w-[480px] rounded-[18px] border border-[#e6ebe8] p-9 text-center shadow-[0_16px_48px_#122c2014] max-[540px]:px-5 max-[540px]:py-7" aria-live="polite">
    {!result ? <><LoaderCircle className="mx-auto animate-spin text-[#086246]" size={30}/><h1 className="mb-2 mt-4 text-[clamp(1.45rem,4vw,1.9rem)] !tracking-[-.035em] text-[#111827]">Confirming your payment</h1><p className="m-0 leading-[1.6] text-[#66756d]">Bachs is confirming your subscription. This usually takes a few seconds.</p></>
      : result.ok ? <><CheckCircle2 className="mx-auto text-[#086246]" size={32}/><h1 className="mb-2 mt-4 text-[clamp(1.45rem,4vw,1.9rem)] !tracking-[-.035em] text-[#111827]">Your {result.planId === 'studio' ? 'Studio' : 'Pro'} plan is active</h1><p className="m-0 leading-[1.6] text-[#66756d]">Your workspace access has been updated. You can continue using your dashboard.</p></>
        : <><CircleAlert className={`mx-auto ${result.pending ? 'animate-spin text-[#086246]' : 'text-[#bd5b39]'}`} size={32}/><h1 className="mb-2 mt-4 text-[clamp(1.45rem,4vw,1.9rem)] !tracking-[-.035em] text-[#111827]">{result.pending ? 'Payment received' : 'Payment not confirmed'}</h1><p className="m-0 leading-[1.6] text-[#66756d]">{result.error}</p></>}
    <div className="mt-6 flex items-center justify-center gap-[18px] max-[540px]:flex-col"><Link className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-transparent bg-[#174f37] px-4 text-[11px] font-[750] text-[var(--ui-color-surface)] no-underline shadow-[0_4px_10px_#174f3718] transition duration-150 hover:-translate-y-px hover:bg-[#0d6140]" href="/workspace">Go to dashboard <ArrowRight size={15}/></Link>{result && !result.ok && !result.pending && <a className="no-underline" href="mailto:support@onselli.com?subject=Subscription%20payment%20help">Contact support</a>}</div>
  </section></main>;
}
