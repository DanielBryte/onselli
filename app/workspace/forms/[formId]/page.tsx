'use client';
import Input from '@/app/components/ui/Input';

import { WorkspaceTopbar } from '@/app/workspace/WorkspaceTopbar';


import WorkspaceSelect from '@/app/components/ui/WorkspaceSelect';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowLeft, ArrowRight, Check, ClipboardList, Copy, GripVertical, Plus, Trash2 } from 'lucide-react';
import CreatorNav from '../../CreatorNav';
import { workspaceContentClass } from '../../workspaceStyles';
import { formFieldTypes, type FormField } from '@/src/server/forms/validation';

type PostSubmitAction = 'message' | 'redirect' | 'lead_magnet' | 'whatsapp';
type Settings = {
  description: string;
  buttonText: string;
  postSubmitAction: PostSubmitAction;
  successMessage: string;
  redirectUrl?: string;
  leadMagnetTitle?: string;
  leadMagnetUrl?: string;
  whatsappNumber?: string;
  whatsappMessage?: string;
  notificationEmails: string[];
  confirmationEmail: boolean;
  confirmationMessage?: string;
  closesAt?: string;
  maxSubmissions?: number;
  onePerEmail: boolean;
  poweredBy: boolean;
};
type EditorForm = { id: string; title: string; slug: string; status: 'draft' | 'published'; fields: FormField[]; settings: Settings; submissionsCount: number };
const fieldLabels: Record<typeof formFieldTypes[number], string> = { short_text: 'Short text', long_text: 'Long text', email: 'Email', phone: 'Phone', number: 'Number', dropdown: 'Dropdown', single_choice: 'Single choice', multiple_choice: 'Multiple choice', date: 'Date' };
const initialSettings: Settings = { description: '', buttonText: 'Submit', postSubmitAction: 'message', successMessage: 'Thanks for reaching out.', notificationEmails: [], confirmationEmail: false, onePerEmail: false, poweredBy: true };

function SortableField({ field, onChange, onRemove }: { field: FormField; onChange: (field: FormField) => void; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: field.id });
  return <article ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? .65 : 1 }} className="grid gap-3 rounded-[12px] border border-[#e2e9e4] bg-[#fbfcfb] p-4">
    <header className="flex items-center gap-2 border-b border-[#e8eee9] pb-2"><button className="grid size-8 place-items-center rounded-lg text-[#6b7280] hover:bg-[#eef4ef]" type="button" {...attributes} {...listeners} aria-label={'Reorder ' + field.label}><GripVertical size={15}/></button><span className="text-[11px] font-bold uppercase tracking-[.06em] text-[#6b7280]">{fieldLabels[field.type]}</span><button type="button" className="ml-auto grid size-8 place-items-center rounded-lg text-[#a65d55] hover:bg-[#fff0ef]" aria-label="Remove field" onClick={onRemove}><Trash2 size={14}/></button></header>
    <div className="grid grid-cols-2 gap-3 max-[600px]:grid-cols-1 [&_label]:grid [&_label]:gap-1.5 [&_label]:text-[13px] [&_label]:font-bold [&_label]:text-[#374151] [&_input:not([type='checkbox'])]:min-h-11 [&_input:not([type='checkbox'])]:w-full [&_input:not([type='checkbox'])]:rounded-[9px] [&_input:not([type='checkbox'])]:border [&_input:not([type='checkbox'])]:border-[#d9e3dc] [&_input:not([type='checkbox'])]:bg-white [&_input:not([type='checkbox'])]:px-3 [&_input:not([type='checkbox'])]:text-sm [&_input:not([type='checkbox'])]:font-normal [&_input:not([type='checkbox'])]:outline-none focus-within:[&_input:not([type='checkbox'])]:border-[#087653]">
      <label>Question<Input value={field.label} maxLength={120} onChange={(event) => onChange({ ...field, label: event.target.value })}/></label><label>Placeholder<Input value={field.placeholder ?? ''} maxLength={160} onChange={(event) => onChange({ ...field, placeholder: event.target.value })}/></label></div>
    <label>Help text<Input value={field.helpText ?? ''} maxLength={300} onChange={(event) => onChange({ ...field, helpText: event.target.value })}/></label>
    {['dropdown','single_choice','multiple_choice'].includes(field.type) && <label>Options, separated by commas<Input value={(field.options ?? []).join(', ')} onChange={(event) => onChange({ ...field, options: event.target.value.split(',').map((value) => value.trim()).filter(Boolean).slice(0,50) })}/></label>}
    <label className="!mb-0 !flex min-h-8 w-fit cursor-pointer items-center gap-2 text-[13px] font-semibold text-[#374151]"><input className="!h-4 !w-4 !min-h-0 shrink-0 cursor-pointer rounded border-[#d1d5db] accent-[#087653]" type="checkbox" checked={field.required} onChange={(event) => onChange({ ...field, required: event.target.checked })}/> Required question</label>
  </article>;
}

export default function FormEditorPage() {
  const params = useParams<{ formId: string }>();
  const [form, setForm] = useState<EditorForm | null>(null);
  const [creatorSlug, setCreatorSlug] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [newFieldType, setNewFieldType] = useState<typeof formFieldTypes[number]>('short_text');
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const load = useCallback(async () => {
    const response = await fetch('/api/workspace/forms/' + encodeURIComponent(params.formId), { cache: 'no-store' });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'Form could not be loaded.');
    const record = result.form;
    setCreatorSlug(result.creatorSlug);
    setForm({ ...record, fields: (record.fields ?? []) as FormField[], settings: { ...initialSettings, ...(record.settings ?? {}) } });
  }, [params.formId]);
  useEffect(() => { let active = true; void load().catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Form could not be loaded.'); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [load]);
  function updateField(index: number, field: FormField) { if (!form) return; const fields = [...form.fields]; fields[index] = field; setForm({ ...form, fields }); }
  function dragEnd(event: DragEndEvent) {
    if (!form || !event.over || event.active.id === event.over.id) return;
    const from = form.fields.findIndex((field) => field.id === event.active.id);
    const to = form.fields.findIndex((field) => field.id === event.over?.id);
    if (from < 0 || to < 0) return;
    const fields = [...form.fields]; const [item] = fields.splice(from, 1); fields.splice(to, 0, item!); setForm({ ...form, fields });
  }
  function addField() {
    if (!form || form.fields.length >= 50) return;
    const id = crypto.randomUUID();
    const label = fieldLabels[newFieldType];
    setForm({ ...form, fields: [...form.fields, { id, type: newFieldType, label, required: false, ...(['dropdown','single_choice','multiple_choice'].includes(newFieldType) ? { options: ['Option 1', 'Option 2'] } : {}) }] });
  }
  async function save(status = form?.status) {
    if (!form || !status) return;
    setSaving(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/workspace/forms/' + encodeURIComponent(form.id), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: form.title, slug: form.slug, status, fields: form.fields, settings: form.settings }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not save the form.');
      setForm((current) => current ? { ...current, ...result.form, fields: result.form.fields as FormField[], settings: { ...initialSettings, ...result.form.settings } } : current);
      setNotice(status === 'published' ? 'Your form is live.' : 'Changes saved.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save the form.'); }
    finally { setSaving(false); }
  }
  async function copyLink() { if (!form) return; await navigator.clipboard.writeText(new URL('/c/' + creatorSlug + '/f/' + form.slug, window.location.origin).toString()); setNotice('Form link copied.'); }

  return <main className="creator-dashboard grid min-h-dvh min-w-0 grid-cols-[270px_minmax(0,1fr)] bg-[#f7f8f6] font-[var(--font-manrope)] text-[#111827] has-[.is-collapsed]:grid-cols-[76px_minmax(0,1fr)] max-[1023px]:block max-[1023px]:min-h-dvh max-[1023px]:overflow-x-clip"><CreatorNav/><div className="creator-dashboard__main min-w-0 bg-white max-[1023px]:w-full"><WorkspaceTopbar><Link href="/workspace/forms" className="inline-flex shrink-0 items-center gap-3 text-[18px] font-semibold text-[#4b5563] transition-colors hover:text-[#155b3b] max-[850px]:text-base"><ArrowLeft size={22}/> All forms</Link><div className="flex max-w-full items-center gap-2 overflow-x-auto overscroll-x-contain pb-0.5 max-[850px]:gap-[7px]"><Link className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[12px] border border-[#dce5dd] px-4 text-[15px] font-semibold text-[#315440] hover:bg-[#f2f7f3] max-[850px]:min-h-11 max-[850px]:px-3 max-[850px]:text-sm" href={'/workspace/forms/' + params.formId + '/submissions'}><ClipboardList size={18}/> Submissions</Link><button className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[12px] border border-[#dce5dd] px-4 text-[15px] font-semibold text-[#315440] hover:bg-[#f2f7f3] disabled:opacity-50 max-[850px]:px-3 max-[850px]:text-sm" onClick={() => void copyLink()} disabled={!form}><Copy size={18}/> Share</button><button className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[12px] border border-[#dce5dd] px-4 text-[15px] font-semibold text-[#315440] hover:bg-[#f2f7f3] disabled:opacity-50 max-[850px]:px-3 max-[850px]:text-sm" onClick={() => void save('draft')} disabled={saving}><Check size={18}/> Save</button><button className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[12px] bg-[#087653] px-5 text-[15px] font-bold text-white hover:bg-[#075d42] disabled:opacity-50 max-[850px]:px-3.5 max-[850px]:text-sm" onClick={() => void save(form?.status === 'published' ? 'draft' : 'published')} disabled={saving}>{saving ? 'Saving…' : form?.status === 'published' ? 'Unpublish' : 'Publish'}<ArrowRight size={18}/></button></div></WorkspaceTopbar>
    <div className={`${workspaceContentClass} creator-dashboard__body`}>
      {loading ? <div className="grid min-h-[130px] place-items-center text-sm text-[#6b7280]">Loading form editor…</div> : error && !form ? <p className="rounded-[9px] bg-[#fff0ef] px-[13px] py-[11px] text-xs text-[#a1261e]" role="alert">{error}</p> : form && <>
        <header className="mb-5 flex flex-wrap items-end justify-between gap-3"><div className="min-w-0"><span className="text-[10px] font-extrabold uppercase tracking-[.15em] text-[var(--ui-color-display)]">Form builder</span><h1 className="m-0 mt-2 text-[#111827]">{form.title || 'Untitled form'}</h1><p className="m-0 mt-2 max-w-[640px] text-[13px] leading-[1.65] text-[#6b7280]">Write your questions, set the post-submit experience, and publish when it is ready.</p></div><span className={`inline-flex flex-none items-center rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[.04em] ${form.status === 'published' ? 'bg-[#e8f6ec] text-[#176644]' : 'bg-[#f0f3f0] text-[#4b5563]'}`}>{form.status}</span></header>
        <div className="grid grid-cols-[minmax(0,1.7fr)_minmax(250px,.9fr)] items-start gap-4 max-[850px]:grid-cols-1 [&_article]:min-w-0 [&_article]:rounded-[14px] [&_article]:border [&_article]:border-[#e2e9e4] [&_article]:bg-white [&_article]:p-[18px] max-[600px]:[&_article]:p-4 [&_article>h2]:mb-4 [&_label]:mb-3 [&_label]:grid [&_label]:gap-1.5 [&_label_input:not([type='checkbox'])]:min-h-11 [&_label_input:not([type='checkbox'])]:w-full [&_label_input:not([type='checkbox'])]:rounded-[9px] [&_label_input:not([type='checkbox'])]:border [&_label_input:not([type='checkbox'])]:border-[#d9e3dc] [&_label_input:not([type='checkbox'])]:bg-white [&_label_input:not([type='checkbox'])]:px-3 [&_label_input:not([type='checkbox'])]:text-sm [&_label_input:not([type='checkbox'])]:font-normal [&_label_input:not([type='checkbox'])]:text-[#111827] [&_label_input:not([type='checkbox'])]:outline-none [&_label_textarea]:min-h-[96px] [&_label_textarea]:w-full [&_label_textarea]:resize-y [&_label_textarea]:rounded-[9px] [&_label_textarea]:border [&_label_textarea]:border-[#d9e3dc] [&_label_textarea]:bg-white [&_label_textarea]:p-3 [&_label_textarea]:text-sm [&_label_textarea]:font-normal [&_label_textarea]:text-[#111827] [&_label_textarea]:outline-none [&_label_small]:font-normal [&_label_small]:text-[#6b7280] [&_label_span]:font-normal [&_label_span]:text-[#6b7280]">
          <section className="grid min-w-0 content-start gap-4">
          <article><h2>Form details</h2><div className="mb-3 grid grid-cols-2 gap-3 max-[600px]:grid-cols-1"><label>Title<Input value={form.title} maxLength={140} onChange={(event) => setForm({ ...form, title: event.target.value })}/></label><label>Public address<div className="flex min-h-11 min-w-0 items-center overflow-hidden rounded-[9px] border border-[#d9e3dc] bg-white focus-within:border-[#087653]"><span className="shrink-0 border-r border-[#e5ebe6] bg-[#f8faf8] px-2.5 py-2 text-xs font-normal text-[#6b7280]">/c/{creatorSlug}/f/</span><Input className="min-w-0 flex-1 border-0 bg-transparent px-2.5 !text-[13px] outline-none" value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g,'') })}/></div></label></div><label>Description<textarea rows={3} maxLength={1000} value={form.settings.description} onChange={(event) => setForm({ ...form, settings: { ...form.settings, description: event.target.value } })}/></label></article>
          <article className="grid min-w-0 content-start gap-4 rounded-[14px] border border-[#e2e9e4] bg-white p-[18px] max-[600px]:p-4"><div className="flex items-start justify-between gap-3 max-[600px]:flex-wrap"><div><h2 className="m-0">Questions</h2><p className="mt-1 mb-0 text-xs text-[#6b7280]">Drag to reorder · {form.fields.length}/50</p></div><div className="flex items-center gap-2 max-[600px]:w-full"><WorkspaceSelect aria-label="Field type" value={newFieldType} onChange={(event) => setNewFieldType(event.target.value as typeof newFieldType)}>{formFieldTypes.map((type) => <option key={type} value={type}>{fieldLabels[type]}</option>)}</WorkspaceSelect><button className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-[9px] bg-[#087653] px-3 text-xs font-bold text-white hover:bg-[#075d42] disabled:opacity-50 max-[600px]:flex-1 max-[600px]:justify-center" onClick={addField} disabled={form.fields.length >= 50}><Plus size={14}/> Add field</button></div></div>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={dragEnd}><SortableContext items={form.fields.map((field) => field.id)} strategy={verticalListSortingStrategy}><div className="grid gap-3">{form.fields.map((field, index) => <SortableField key={field.id} field={field} onChange={(next) => updateField(index, next)} onRemove={() => setForm({ ...form, fields: form.fields.filter((item) => item.id !== field.id) })}/>)}</div></SortableContext></DndContext>
            {!form.fields.length && <div className="grid min-h-[150px] justify-items-center content-center gap-2 rounded-[12px] border border-dashed border-[#cbd8cf] bg-[#fbfcfb] p-5 text-center text-[#6b7280]"><ClipboardList size={22}/><strong className="text-sm text-[#111827]">Add a question</strong><small className="text-xs">Start with an email field or add a short text question.</small><button className="mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-[9px] border border-[#cbd8cf] px-3 text-xs font-bold text-[#155b3b] hover:bg-[#f0f8f2]" onClick={addField}><Plus size={14}/> Add first field</button></div>}
          </article>
          <article>
            <h2>After submission</h2>
            <label>Button label<Input value={form.settings.buttonText} maxLength={40} onChange={(event) => setForm({ ...form, settings: { ...form.settings, buttonText: event.target.value } })}/></label>
            <label>Post-submit action
              <WorkspaceSelect value={form.settings.postSubmitAction} onChange={(event) => setForm({ ...form, settings: { ...form.settings, postSubmitAction: event.target.value as PostSubmitAction } })}>
                <option value="message">Show confirmation message</option>
                <option value="redirect">Redirect to an Onselli offer or URL</option>
                <option value="lead_magnet">Deliver a lead magnet (file/link unlock)</option>
                <option value="whatsapp">Continue on WhatsApp</option>
              </WorkspaceSelect>
            </label>
            <label>Success message<textarea rows={2} maxLength={500} value={form.settings.successMessage} onChange={(event) => setForm({ ...form, settings: { ...form.settings, successMessage: event.target.value } })}/></label>
            {form.settings.postSubmitAction === 'redirect' && (
              <label>Redirect URL <Input type="url" value={form.settings.redirectUrl ?? ''} onChange={(event) => setForm({ ...form, settings: { ...form.settings, redirectUrl: event.target.value || undefined } })} placeholder="https://onselli.com/c/your-offer"/></label>
            )}
            {form.settings.postSubmitAction === 'lead_magnet' && (
              <div className="grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
                <label>Unlock button label <Input value={form.settings.leadMagnetTitle ?? ''} maxLength={120} onChange={(event) => setForm({ ...form, settings: { ...form.settings, leadMagnetTitle: event.target.value || undefined } })} placeholder="Download free guide"/></label>
                <label>File or resource URL <Input type="url" value={form.settings.leadMagnetUrl ?? ''} onChange={(event) => setForm({ ...form, settings: { ...form.settings, leadMagnetUrl: event.target.value || undefined } })} placeholder="https://..."/></label>
              </div>
            )}
            {form.settings.postSubmitAction === 'whatsapp' && (
              <div className="grid gap-3">
                <label>WhatsApp number (with country code) <Input value={form.settings.whatsappNumber ?? ''} maxLength={25} onChange={(event) => setForm({ ...form, settings: { ...form.settings, whatsappNumber: event.target.value || undefined } })} placeholder="+2348012345678"/></label>
                <label>Pre-filled WhatsApp message <textarea rows={2} maxLength={500} value={form.settings.whatsappMessage ?? ''} onChange={(event) => setForm({ ...form, settings: { ...form.settings, whatsappMessage: event.target.value || undefined } })} placeholder="Hi, I'm {name} from {form}."/><small>Use {'{name}'} and {'{form}'} to personalize automatically.</small></label>
              </div>
            )}
          </article>
        </section><aside className="grid min-w-0 content-start gap-4">
          <article><h2>Notifications</h2><label>Email addresses<textarea rows={3} value={form.settings.notificationEmails.join(', ')} onChange={(event) => setForm({ ...form, settings: { ...form.settings, notificationEmails: event.target.value.split(',').map((email) => email.trim()).filter(Boolean) } })} placeholder="you@business.com"/><small>Leave blank to use the account email.</small></label><label className="!mb-0 !flex !flex-row min-h-8 cursor-pointer items-center gap-2.5 text-xs font-medium text-[#374151]"><input className="!h-4 !w-4 !min-h-0 shrink-0 cursor-pointer rounded border-[#d1d5db] accent-[#087653]" type="checkbox" checked={form.settings.confirmationEmail} onChange={(event) => setForm({ ...form, settings: { ...form.settings, confirmationEmail: event.target.checked } })}/> Email a confirmation to the submitter</label>{form.settings.confirmationEmail && <label className="mt-3">Confirmation note<textarea rows={3} maxLength={500} value={form.settings.confirmationMessage ?? ''} onChange={(event) => setForm({ ...form, settings: { ...form.settings, confirmationMessage: event.target.value } })}/></label>}</article>
          <article><h2>Response limits</h2><label>Close on date<Input type="datetime-local" value={form.settings.closesAt ? form.settings.closesAt.slice(0,16) : ''} onChange={(event) => setForm({ ...form, settings: { ...form.settings, closesAt: event.target.value ? new Date(event.target.value).toISOString() : undefined } })}/></label><label>Maximum responses<Input type="number" min="1" value={form.settings.maxSubmissions ?? ''} onChange={(event) => setForm({ ...form, settings: { ...form.settings, maxSubmissions: event.target.value ? Number(event.target.value) : undefined } })}/></label><div className="grid gap-2 pt-1"><label className="!mb-0 !flex !flex-row min-h-7 cursor-pointer items-center gap-2.5 text-xs font-medium text-[#374151]"><input className="!h-4 !w-4 !min-h-0 shrink-0 cursor-pointer rounded border-[#d1d5db] accent-[#087653]" type="checkbox" checked={form.settings.onePerEmail} onChange={(event) => setForm({ ...form, settings: { ...form.settings, onePerEmail: event.target.checked } })}/> One submission per email</label><label className="!mb-0 !flex !flex-row min-h-7 cursor-pointer items-center gap-2.5 text-xs font-medium text-[#374151]"><input className="!h-4 !w-4 !min-h-0 shrink-0 cursor-pointer rounded border-[#d1d5db] accent-[#087653]" type="checkbox" checked={form.settings.poweredBy} onChange={(event) => setForm({ ...form, settings: { ...form.settings, poweredBy: event.target.checked } })}/> Show Onselli credit</label></div></article>
          <article className="grid min-w-0 gap-2 rounded-[14px] border border-[#dce9df] bg-[#f7faf7] p-[18px]"><span className="text-[10px] font-extrabold tracking-[.12em] text-[#176644]">PUBLIC FORM</span><strong className="text-base text-[#111827]">{form.submissionsCount} responses</strong><p className="m-0 text-xs leading-[1.5] text-[#6b7280]">Embed-free, mobile-ready, and easy to share.</p><button className="mt-2 inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-[9px] border border-[#cbd8cf] bg-white px-3 text-[13px] font-bold text-[#155b3b] hover:bg-[#f0f8f2]" onClick={() => void copyLink()}><Copy size={14}/> Copy link</button><Link className="inline-flex min-h-11 items-center gap-1.5 text-[13px] font-bold text-[#155b3b]" href={'/workspace/forms/' + form.id + '/submissions'}>Open Lead Inbox <ArrowRight size={14}/></Link></article>
        </aside></div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3e9e3] bg-white p-4">{error && <p className="m-0 rounded-[9px] bg-[#fff0ef] px-[13px] py-[11px] text-xs text-[#a1261e]" role="alert">{error}</p>}{notice && <p className="m-0 rounded-[9px] bg-[#e9f9ef] px-3 py-2 text-xs text-[#155b35]" role="status">{notice}</p>}<button className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-[9px] bg-[#087653] px-4 text-[13px] font-bold text-white hover:bg-[#075d42] disabled:opacity-50" onClick={() => void save(form.status)} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}<Check size={14}/></button></div>
      </>}
    </div>
  </div></main>;
}
