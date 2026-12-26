'use client';
import Input from '@/app/components/ui/Input';

import WorkspaceSelect from '@/app/components/ui/WorkspaceSelect';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BriefcaseBusiness, Check, GraduationCap, HeartHandshake, Lightbulb, LoaderCircle, Pencil, Store, X } from 'lucide-react';
import Button from '@/app/components/ui/Button';
import Surface from '@/app/components/ui/Surface';
import { WorkspaceAvatar, WorkspaceAvatarPicker } from '@/app/components/WorkspaceAvatar';

type Profile = {
  displayName: string;
  slug: string;
  headline: string;
  bio: string;
  whatsappE164: string;
  timezone: string;
  avatarKey: string;
  avatarUrl: string | null;
  persona: string;
};
type Field = 'displayName' | 'slug' | 'headline' | 'bio' | 'whatsappE164' | 'timezone' | 'avatarKey' | 'persona';

const roleChoices = [
  { id: 'creator', title: 'Creator', detail: 'Content, courses, or digital products', icon: Lightbulb },
  { id: 'entrepreneur', title: 'Entrepreneur', detail: 'Building a business and an audience', icon: BriefcaseBusiness },
  { id: 'coach', title: 'Coach or consultant', detail: 'Helping people reach a goal', icon: HeartHandshake },
  { id: 'small_business', title: 'Small business owner', detail: 'Selling products for your brand', icon: Store },
  { id: 'educator', title: 'Educator', detail: 'Teaching and serving learners', icon: GraduationCap },
  { id: 'service_provider', title: 'Service provider', detail: 'Expertise, client services, or resources', icon: BriefcaseBusiness },
] as const;

const labels: Record<Field, string> = {
  displayName: 'Name', slug: 'Username', headline: 'What you do', bio: 'About', whatsappE164: 'WhatsApp', timezone: 'Time zone', avatarKey: 'Profile image', persona: 'Role',
};

export default function ProfileSettings({ initialProfile, email, googleConnected }: { initialProfile: Profile; email: string; googleConnected: boolean }) {
  const router = useRouter();
  const [profile, setProfile] = useState(initialProfile);
  const [editing, setEditing] = useState<Field | null>(null);
  const [draft, setDraft] = useState('');
  const [avatarDraft, setAvatarDraft] = useState({ key: '', url: '' });
  const [busy, setBusy] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  function begin(field: Field) {
    setError(''); setNotice(''); setEditing(field);
    if (field === 'avatarKey') setAvatarDraft({ key: profile.avatarKey, url: profile.avatarUrl ?? '' });
    else setDraft(profile[field]);
  }

  function cancel() { setEditing(null); setError(''); }

  async function save(field: Field) {
    if (busy) return;
    const value = field === 'avatarKey' ? avatarDraft.key : draft;
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/workspace/profile', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ field, value }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not save this change.');
      setProfile(current => ({ ...current, [field]: result.value ?? value, ...(field === 'avatarKey' ? { avatarUrl: result.avatarUrl ?? null } : {}) }));
      setEditing(null); setNotice(`${labels[field]} saved.`);
      if (field === 'slug' || field === 'displayName' || field === 'avatarKey') router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save this change.'); }
    finally { setBusy(false); }
  }

  function fieldValue(field: Field) {
    if (field === 'slug') return `onselli.com/c/${profile.slug}`;
    if (field === 'avatarKey') return <WorkspaceAvatar src={profile.avatarUrl} fallbackSeed={profile.slug} className="!h-[42px] !w-[42px]"/>;
    if (field === 'persona') {
      const choice = roleChoices.find(item => item.id === profile.persona);
      if (!choice) return 'Choose a role';
      const Icon = choice.icon;
      return <span className="inline-flex min-h-[34px] items-center gap-[9px]"><span className="grid h-[34px] w-[34px] flex-none place-items-center rounded-[10px] bg-[#eaf3ee] text-[#175c40]"><Icon size={17} strokeWidth={1.9}/></span><span>{choice.title}</span></span>;
    }
    return profile[field] || '—';
  }

  function editor(field: Field) {
    if (field === 'avatarKey') return <div className="rounded-lg border border-[#e5ebe6] bg-[#fbfcfb] p-3 [&_.workspace-avatar-picker]:border-0 [&_.workspace-avatar-picker]:bg-transparent [&_.workspace-avatar-picker]:p-0 [&_.workspace-avatar-picker__current_strong]:text-sm [&_.workspace-avatar-picker__current_p]:text-[13px] [&_.workspace-avatar-picker__hint]:text-xs [&_.workspace-avatar-picker__hint]:leading-[1.45] [&_.workspace-avatar-picker__error]:text-xs [&_.workspace-avatar-picker__error]:leading-[1.45]"><WorkspaceAvatarPicker value={avatarDraft.key} previewUrl={avatarDraft.url} onChange={(key, url) => setAvatarDraft({ key, url })} onBusyChange={setAvatarBusy} title="Profile image" description="Choose an avatar or upload your brand logo."/></div>;
    const inputId = `profile-${field}`;
    if (field === 'persona') return <div className="grid w-full max-w-[680px] grid-cols-2 gap-2 max-[560px]:grid-cols-1" role="group" aria-label="Choose your role">{roleChoices.map(({ id, title, detail, icon: Icon }) => <button key={id} type="button" className={`relative flex min-h-[62px] items-center gap-2.5 rounded-[10px] border px-[10px] py-[9px] pr-[34px] text-left text-[#111827] transition-[border-color,background-color,box-shadow] hover:border-[#b8cdbd] hover:bg-[#fbfdfb] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#91c59e] ${draft === id ? 'border-[#216444] bg-[#f4f8f4] shadow-[0_0_0_2px_#21644412]' : 'border-[#e2e9e3] bg-white'} max-[560px]:min-h-[58px]`} aria-pressed={draft === id} onClick={() => setDraft(id)}><span className="grid h-[34px] w-[34px] flex-none place-items-center rounded-[10px] bg-[#eaf3ee] text-[#175c40]"><Icon size={18} strokeWidth={1.9}/></span><span className="grid min-w-0 gap-[3px]"><strong className="text-[13px] font-[650] leading-[1.3]">{title}</strong><small className="text-[11px] leading-[1.35] text-[#6b7280] max-[560px]:text-xs">{detail}</small></span>{draft === id && <Check size={16} className="absolute right-3 text-[#216444]" aria-hidden="true"/>}</button>)}</div>;
    if (field === 'bio') return <><label className="sr-only" htmlFor={inputId}>{labels[field]}</label><textarea className="min-h-[39px] w-full max-w-[480px] resize-y rounded-[7px] border border-[#d9e1db] bg-white px-[11px] py-[9px] text-sm leading-[1.55] text-[#111827] outline-none focus:border-[#4c8962] focus:shadow-[0_0_0_3px_#e9f2eb]" id={inputId} autoFocus rows={4} maxLength={2000} value={draft} onChange={event => setDraft(event.target.value)} /></>;
    if (field === 'timezone') return <><label className="sr-only" htmlFor={inputId}>{labels[field]}</label><WorkspaceSelect className="!min-h-[39px] !w-full !max-w-[480px] !rounded-[7px] !border !border-[#d9e1db] !bg-white !px-[11px] !py-[9px] !text-sm !text-[#111827] focus:!border-[#4c8962] focus:!shadow-[0_0_0_3px_#e9f2eb]" id={inputId} autoFocus value={draft || 'Africa/Lagos'} onChange={event => setDraft(event.target.value)}><option value="Africa/Lagos">Lagos (WAT)</option><option value="Africa/Accra">Accra (GMT)</option><option value="Europe/London">London</option><option value="America/New_York">New York</option><option value="America/Los_Angeles">Los Angeles</option><option value="Asia/Dubai">Dubai</option></WorkspaceSelect></>;
    return <div className={field === 'slug' ? 'flex min-h-[39px] w-full max-w-[520px] items-center rounded-[7px] border border-[#d9e1db] bg-white pl-[10px] text-[13px] text-[#6b7280] focus-within:border-[#4c8962] focus-within:shadow-[0_0_0_3px_#e9f2eb]' : undefined}>{field === 'slug' && <span>onselli.com/c/</span>}<label className="sr-only" htmlFor={inputId}>{labels[field]}</label><Input className={field === 'slug' ? 'w-full min-w-0 border-0 bg-transparent px-0 py-[9px] text-sm text-[#111827] outline-none shadow-none focus:border-0 focus:shadow-none' : 'min-h-[39px] w-full max-w-[480px] rounded-[7px] border border-[#d9e1db] bg-white px-[11px] py-[9px] text-sm text-[#111827] outline-none focus:border-[#4c8962] focus:shadow-[0_0_0_3px_#e9f2eb]'} id={inputId} type={field === 'whatsappE164' ? 'tel' : 'text'} autoFocus value={draft} maxLength={field === 'displayName' ? 100 : field === 'slug' ? 30 : field === 'whatsappE164' ? 16 : 160} onChange={event => setDraft(field === 'slug' ? event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') : event.target.value)} />{field === 'whatsappE164' && <small className="mt-[5px] block text-xs leading-[1.45] text-[#6b7280]">Include country code, for example +234…</small>}</div>;
  }

  function row(field: Field) {
    const active = editing === field;
    return <div className="border-b border-[#edf0ed] py-[17px] max-[767px]:py-[15px]" key={field}>
      <div className="flex min-h-[38px] items-center justify-between gap-4"><div className="grid min-w-0 gap-[5px]"><span className="text-[12px] font-semibold leading-[1.35] text-[#6b7280] max-[767px]:text-xs">{labels[field]}</span><strong className="[overflow-wrap:anywhere] text-sm font-[550] leading-[1.45] text-[#111827]">{fieldValue(field)}</strong>{field === 'slug' && !active && <small className="text-xs leading-[1.4] text-[#6b7280]">Your public workspace address</small>}</div>{!active && <Button variant="quiet" size="sm" icon={<Pencil size={14}/>} className="!inline-flex !min-h-9 shrink-0 !items-center !justify-center !gap-1.5 !rounded-[7px] !border !border-[#dce4dd] !bg-white !px-2.5 !text-xs !font-semibold !text-[#111827] hover:!bg-[#f6f8f6] focus-visible:!outline-[3px] focus-visible:!outline-offset-2 focus-visible:!outline-[#91c59e] max-[767px]:!min-h-10" onClick={() => begin(field)} aria-label={`Edit ${labels[field]}`}>Edit</Button>}</div>
      {active && <div className="mt-[13px] grid gap-2.5">{editor(field)}{error && <p className="m-0 text-xs leading-[1.5] text-[#a3473c]" role="alert">{error}</p>}<div className="flex gap-2"><Button variant="secondary" size="sm" icon={<X size={14}/>} className="!inline-flex !min-h-9 !items-center !justify-center !gap-1.5 !rounded-[7px] !border !border-[#dce4dd] !bg-white !px-2.5 !text-xs !font-semibold !text-[#111827] hover:!bg-[#f6f8f6] focus-visible:!outline-[3px] focus-visible:!outline-offset-2 focus-visible:!outline-[#91c59e] disabled:!cursor-wait disabled:!opacity-55" onClick={cancel} disabled={busy}>Cancel</Button><Button variant="primary" size="sm" icon={busy ? <LoaderCircle size={14} className="animate-[spin_.9s_linear_infinite]"/> : <Check size={14}/>} className="!inline-flex !min-h-9 !items-center !justify-center !gap-1.5 !rounded-[7px] !border !border-[var(--ui-color-display)] !bg-[var(--ui-color-display)] !px-2.5 !text-xs !font-semibold !text-white hover:!bg-[#0c5a41] focus-visible:!outline-[3px] focus-visible:!outline-offset-2 focus-visible:!outline-[#91c59e] disabled:!cursor-wait disabled:!opacity-55 max-[767px]:!min-h-10" onClick={() => void save(field)} disabled={busy || avatarBusy || (field === 'persona' && !draft)}>Save</Button></div></div>}
    </div>;
  }

  return <div className="min-w-0">
    <Surface as="section" className="!scroll-mt-5 !overflow-hidden !rounded-[13px] !border-[#e4eae5] !bg-white !p-0" id="workspace-profile" aria-labelledby="profile-settings-title">
      <div className="border-b border-[#e9edea] px-[21px] pt-[19px] pb-[15px] max-[767px]:px-4"><h2 className="m-0 text-lg font-[650] !tracking-[-.025em] text-[#111827]" id="profile-settings-title">Profile</h2></div>
      <div className="px-[21px] max-[767px]:px-4">{(['avatarKey', 'displayName', 'slug', 'persona', 'headline', 'bio', 'whatsappE164', 'timezone'] as Field[]).map(row)}</div>
      <div className="grid gap-[5px] border-b border-[#edf0ed] px-[21px] py-[17px] max-[767px]:px-4"><span className="text-xs font-semibold leading-[1.35] text-[#6b7280] max-[767px]:text-xs">Email</span><strong className="[overflow-wrap:anywhere] text-sm font-[550] leading-[1.45] text-[#111827]">{email || '—'}</strong><small className="text-xs leading-[1.4] text-[#6b7280]">Managed through your sign-in account</small></div>
      {notice && <p className="mx-[21px] mt-3 mb-0 text-xs text-[#356b49] max-[767px]:mx-4" role="status">{notice}</p>}
      {googleConnected && <div className="flex min-h-[62px] items-center gap-[11px] px-[21px] py-[15px] max-[767px]:flex-wrap max-[767px]:px-4"><img className="block h-5 w-5 flex-none object-contain" src="/icons/google.svg" alt="" aria-hidden="true"/><div className="grid gap-[3px]"><strong className="text-[13px] font-semibold text-[#111827]">Google</strong><small className="text-xs text-[#6b7280]">Connected as {email}</small></div><span className="ml-auto inline-flex items-center gap-1.5 text-xs text-[#4b5563]"><i className="h-[6px] w-[6px] rounded-full bg-[#42845a]"/>Connected</span></div>}
    </Surface>
  </div>;
}
