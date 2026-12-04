import { CreditCard } from 'lucide-react';
import { requireCreator } from '@/src/server/auth/permissions';
import PayoutMethods from '../../payouts/PayoutMethods';
import SettingsLayout from '../SettingsLayout';

export default async function CreatorPayoutSettingsPage() {
  const { creator } = await requireCreator();
  return <SettingsLayout section="payouts">
    <section className="scroll-mt-5 rounded-[13px] border border-[#e4eae5] bg-white p-[19px] max-[767px]:p-[15px]" id="payout-methods">
      <div className="flex items-center gap-[11px] border-b border-[#edf0ed] pb-[15px]"><span className="grid h-[34px] w-[34px] flex-none place-items-center rounded-[10px] bg-[#eff5f0] text-[#3d704a]"><CreditCard size={18}/></span><div><h2 className="m-0 text-[17px] font-bold tracking-[-.02em] text-[#111827]">Payout destination</h2><p className="mt-1 mb-0 text-[13px] leading-[1.5] text-[#7e8a82]">Add a bank account and track its verification status before withdrawing.</p></div></div>
      <PayoutMethods country={creator.countryCode ?? 'NG'} compactHeading/>
    </section>
  </SettingsLayout>;
}
