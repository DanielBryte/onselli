import { ArrowRight, PlugZap } from 'lucide-react';
import SettingsLayout from '../SettingsLayout';

export default function WorkspaceIntegrationsPage() {
  return <SettingsLayout section="integrations">
    <section className="my-2 max-w-[640px] border-t border-[#e8ece8] py-[34px]" aria-labelledby="integrations-empty-title"><span className="grid h-10 w-10 place-items-center rounded-[10px] bg-[#edf4ef] text-[#286648]"><PlugZap size={21}/></span><h2 id="integrations-empty-title" className="mb-[6px] mt-[17px] text-[17px] font-semibold !tracking-[-.02em] text-[#111827]">No integrations connected</h2><p className="m-0 max-w-[480px] text-[13px] leading-[1.65] text-[#758078]">There aren’t any external integrations available for this workspace yet. If you need help connecting a tool, our support team can help.</p><a className="mt-[15px] inline-flex items-center gap-[7px] text-[13px] font-semibold !text-[#176644]" href="mailto:support@onselli.com?subject=Workspace%20integrations">Contact support <ArrowRight size={15}/></a></section>
  </SettingsLayout>;
}
