'use client';
import Input from '@/app/components/ui/Input';

import { WorkspaceTopbar } from '@/app/workspace/WorkspaceTopbar';


import WorkspaceSelect from '@/app/components/ui/WorkspaceSelect';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Eye, GripVertical, Monitor, Plus, Smartphone, Trash2 } from 'lucide-react';
import CreatorNav from '../CreatorNav';
import { siteSectionTypes, type siteDraftSchema } from '@/src/server/sites/validation';
import type { z } from 'zod';

type SiteDraft = z.infer<typeof siteDraftSchema>;
type SitePage = { id: string; slug: string; title: string; isHome: boolean; draftContent: { sections?: SiteDraft['sections'] } | null; seo: SiteDraft['seo'] };
type SiteState = { id: string; status: string; theme: SiteDraft['theme']; seo: SiteDraft['seo'] };
const labels: Record<typeof siteSectionTypes[number], string> = { hero: 'Hero', rich_text: 'Text', product_grid: 'Products', featured_product: 'Featured product', course_grid: 'Courses', form: 'Form', testimonials: 'Testimonials', stats: 'Statistics', faq: 'FAQ', image: 'Image', video: 'Video', cta: 'Call to action', social_links: 'Social links', newsletter: 'Email signup', contact: 'Contact' };
const selectableSectionTypes = siteSectionTypes;
const templates: { id: SiteDraft['theme']['template']; title: string; tone: string }[] = [
  { id: 'studio', title: 'Studio', tone: 'sage' }, { id: 'editorial', title: 'Editorial', tone: 'cream' }, { id: 'minimal', title: 'Minimal', tone: 'stone' }, { id: 'warm', title: 'Warm', tone: 'clay' }, { id: 'modern', title: 'Modern', tone: 'blue' },
];
const freshSection = (type: typeof siteSectionTypes[number], id: string): SiteDraft['sections'][number] => ({ id, type, visible: true, content: { eyebrow: '', title: labels[type], body: '', buttonText: '', buttonUrl: '' } });
const siteBuilderControlClass = 'site-builder-control grid gap-[10px] border-b border-[#edf0ec] py-[17px] [&>h2]:m-0 [&>h2]:text-[10px] [&>h2]:font-extrabold [&>h2]:text-[#111827] [&>label]:grid [&>label]:gap-[5px] [&>label]:text-[8px] [&>label]:font-bold [&>label]:text-[#69766d] [&_input:not([type=color])]:box-border [&_input:not([type=color])]:min-h-[35px] [&_input:not([type=color])]:w-full [&_input:not([type=color])]:rounded-[7px] [&_input:not([type=color])]:border [&_input:not([type=color])]:border-[#e4e9e3] [&_input:not([type=color])]:bg-white [&_input:not([type=color])]:px-[9px] [&_input:not([type=color])]:py-2 [&_input:not([type=color])]:text-[9px] [&_input:not([type=color])]:text-[#111827] [&_input:not([type=color])]:outline-none [&_input:not([type=color])]:focus:border-[#087653] [&_textarea]:box-border [&_textarea]:min-h-[35px] [&_textarea]:w-full [&_textarea]:rounded-[7px] [&_textarea]:border [&_textarea]:border-[#e4e9e3] [&_textarea]:bg-white [&_textarea]:px-[9px] [&_textarea]:py-2 [&_textarea]:text-[9px] [&_textarea]:text-[#111827] [&_textarea]:outline-none [&_textarea]:focus:border-[#087653] [&_select]:box-border [&_select]:min-h-[35px] [&_select]:w-full [&_select]:rounded-[7px] [&_select]:border [&_select]:border-[#e4e9e3] [&_select]:bg-white [&_select]:px-[9px] [&_select]:py-2 [&_select]:text-[9px] [&_select]:text-[#111827] [&_select]:outline-none [&_select]:focus:border-[#087653]';
const sitePageListClass = 'site-page-list grid gap-[5px] [&>button]:flex [&>button]:min-h-[34px] [&>button]:items-center [&>button]:justify-between [&>button]:rounded-[7px] [&>button]:border [&>button]:border-transparent [&>button]:bg-white [&>button]:px-[9px] [&>button]:text-left [&>button]:text-[9px] [&>button]:font-bold [&>button]:text-[#111827] [&>button]:cursor-pointer [&>button.is-active]:border-[#dfe8dc] [&>button.is-active]:bg-[#f3f7f1] [&>button.is-active]:text-[#286340] [&>button>span]:text-[8px] [&>button>span]:font-medium [&>button>span]:text-[#98a299] [&>.site-add-page]:justify-start [&>.site-add-page]:gap-[6px] [&>.site-add-page]:text-[#111827]';
const siteActionsClass = 'site-builder-top-actions flex items-center gap-[7px] max-[1023px]:max-w-full max-[1023px]:overflow-x-auto max-[1023px]:[overscroll-behavior-inline:contain] max-[767px]:[&>button]:min-h-11 max-[767px]:[&>button]:flex-none max-[767px]:[&>button]:text-xs max-[639px]:gap-[5px] max-[639px]:w-full max-[639px]:[&>button]:px-[10px] [&>button]:inline-flex [&>button]:min-h-[34px] [&>button]:items-center [&>button]:gap-[6px] [&>button]:rounded-lg [&>button]:border [&>button]:border-[#e3e9e2] [&>button]:bg-white [&>button]:px-[10px] [&>button]:text-[9px] [&>button]:font-bold [&>button]:text-[#5e6d62] [&>button]:cursor-pointer [&>button]:disabled:cursor-wait [&>button]:disabled:opacity-55 max-[760px]:[&>button:first-child]:hidden max-[760px]:[&>button]:px-2 max-[760px]:[&>button]:text-[8px]';

function SortableSection({ section, index, count, onMove, onRemove, onChange }: { section: SiteDraft['sections'][number]; index: number; count: number; onMove: (direction: -1 | 1) => void; onRemove: () => void; onChange: (next: SiteDraft['sections'][number]) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section.id });
  return <article ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.65 : 1 }} className="site-section-card rounded-[9px] border border-[#e7ece6] bg-white p-[10px] [&>header]:mb-2 [&>header]:flex [&>header]:items-center [&>header]:gap-[7px] [&>header]:text-[9px] [&>header]:font-extrabold [&>header]:text-[#111827] [&>header>div]:ml-auto [&>header>div]:flex [&>header>div]:gap-[3px] [&>header>button]:grid [&>header>button]:h-[25px] [&>header>button]:w-[25px] [&>header>button]:place-items-center [&>header>button]:rounded-md [&>header>button]:border-0 [&>header>button]:bg-[#f5f7f4] [&>header>button]:text-[#738077] [&>header>button]:disabled:cursor-default [&>header>button]:disabled:opacity-35 [&>header_.site-section-drag]:cursor-grab [&>label]:mt-[7px] [&>label]:grid [&>label]:gap-1 [&>label]:text-[8px] [&>label]:font-semibold [&>label]:text-[#7d897f] [&_input]:w-full [&_input]:rounded-md [&_input]:border [&_input]:border-[#e6ebe5] [&_input]:bg-white [&_input]:px-2 [&_input]:py-[7px] [&_input]:text-[9px] [&_input]:text-[#111827] [&_textarea]:w-full [&_textarea]:rounded-md [&_textarea]:border [&_textarea]:border-[#e6ebe5] [&_textarea]:bg-white [&_textarea]:px-2 [&_textarea]:py-[7px] [&_textarea]:text-[9px] [&_textarea]:text-[#111827] [&_textarea]:font-[inherit] [&_.site-section-fields]:grid [&_.site-section-fields]:grid-cols-2 [&_.site-section-fields]:gap-2">
    <header><button type="button" className="site-section-drag cursor-grab" aria-label={'Reorder ' + labels[section.type]} {...attributes} {...listeners}><GripVertical size={15}/></button><span>{labels[section.type]}</span><div><button type="button" aria-label="Move section up" disabled={index === 0} onClick={() => onMove(-1)}><ArrowUp size={14}/></button><button type="button" aria-label="Move section down" disabled={index === count - 1} onClick={() => onMove(1)}><ArrowDown size={14}/></button><button type="button" aria-label="Remove section" onClick={onRemove}><Trash2 size={14}/></button></div></header>
    <label>Heading<Input value={section.content.title ?? ''} maxLength={180} onChange={(event) => onChange({ ...section, content: { ...section.content, title: event.target.value } })}/></label>
    <label>Supporting copy<textarea value={section.content.body ?? ''} maxLength={4000} rows={3} onChange={(event) => onChange({ ...section, content: { ...section.content, body: event.target.value } })}/></label>
    {(section.type === 'hero' || section.type === 'cta') && <div className="site-section-fields grid grid-cols-2 gap-2"><label>Button label<Input value={section.content.buttonText ?? ''} maxLength={60} onChange={(event) => onChange({ ...section, content: { ...section.content, buttonText: event.target.value } })}/></label><label>Button link<Input value={section.content.buttonUrl ?? ''} maxLength={500} placeholder="/p/your-offer" onChange={(event) => onChange({ ...section, content: { ...section.content, buttonUrl: event.target.value } })}/></label></div>}
  </article>;
}

export default function WebsiteBuilderPage() {
  const [site, setSite] = useState<SiteState | null>(null);
  const [pages, setPages] = useState<SitePage[]>([]);
  const [pageId, setPageId] = useState('');
  const [draft, setDraft] = useState<SiteDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const applyPage = useCallback((page: SitePage, siteState: SiteState) => {
    const content = page.draftContent;
    setPageId(page.id);
    setDraft({
      pageId: page.id, title: page.title, slug: page.slug, isHome: page.isHome,
      sections: content?.sections ?? [],
      seo: { title: page.seo?.title ?? '', description: page.seo?.description ?? '' },
      theme: siteState.theme ?? { template: 'studio', primary: '#014733', background: '#ffffff' }, publish: false,
    });
  }, []);

  useEffect(() => {
    let active = true;
    void fetch('/api/workspace/site', { cache: 'no-store' }).then(async (response) => {
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'The site builder could not load.');
      if (!active) return;
      setSite(result.site); setPages(result.pages);
      if (result.pages[0]) applyPage(result.pages[0], result.site);
    }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'The site builder could not load.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [applyPage]);

  function moveSection(id: string, overId: string) {
    setDraft((current) => {
      if (!current) return current;
      const from = current.sections.findIndex((section) => section.id === id);
      const to = current.sections.findIndex((section) => section.id === overId);
      if (from < 0 || to < 0 || from === to) return current;
      const sections = [...current.sections]; const [item] = sections.splice(from, 1); sections.splice(to, 0, item!);
      return { ...current, sections };
    });
  }
  function dragEnd(event: DragEndEvent) {
    if (event.over && event.active.id !== event.over.id) moveSection(String(event.active.id), String(event.over.id));
  }
  function shift(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (!draft || target < 0 || target >= draft.sections.length) return;
    const sections = [...draft.sections]; const [item] = sections.splice(index, 1); sections.splice(target, 0, item!);
    setDraft({ ...draft, sections });
  }
  function patchSection(index: number, section: SiteDraft['sections'][number]) {
    if (!draft) return;
    const sections = [...draft.sections]; sections[index] = section; setDraft({ ...draft, sections });
  }
  async function addPage() {
    const title = window.prompt('Page title');
    if (!title?.trim()) return;
    const slug = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const response = await fetch('/api/workspace/site', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, slug }) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) { setError(result.error || 'Could not add this page.'); return; }
    const nextPages = [...pages, result.page as SitePage]; setPages(nextPages);
    if (site) applyPage(result.page, site);
    setError('');
  }
  async function save(publish = false) {
    if (!draft) return;
    setSaving(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/workspace/site', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...draft, publish }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not save your site.');
      const savedPage = result.page as SitePage;
      setPages((current) => current.map((page) => page.id === savedPage.id ? savedPage : page));
      if (result.site) setSite(result.site);
      setNotice(publish ? 'Your page is live.' : 'All changes saved.');
      setDraft((current) => current ? { ...current, publish: false } : current);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save your site.'); }
    finally { setSaving(false); }
  }
  const selectedPage = pages.find((page) => page.id === pageId);

  return <main className="creator-dashboard grid min-h-dvh min-w-0 grid-cols-[270px_minmax(0,1fr)] bg-[#f7f8f6] font-[var(--font-manrope)] text-[#111827] has-[.is-collapsed]:grid-cols-[76px_minmax(0,1fr)] max-[1023px]:block max-[1023px]:min-h-dvh max-[1023px]:overflow-x-clip"><CreatorNav/><div className="creator-dashboard__main min-w-0 bg-white max-[1023px]:w-full">
    <WorkspaceTopbar><div className="creator-breadcrumb flex min-w-0 max-w-full flex-wrap items-center gap-[11px] text-[13px] tracking-[.005em] text-[#99a29c] max-[850px]:gap-1.5 max-[850px]:text-xs max-[850px]:[&>strong]:min-w-0 max-[850px]:[&>strong]:[overflow-wrap:anywhere] [&>strong]:font-bold [&>strong]:text-[#111827]"><Link href="/workspace">Workspace</Link><span>/</span><strong>Website</strong></div><div className={siteActionsClass}><button type="button" className={preview ? 'is-active bg-[#edf5eb] text-[#28653f]' : ''} onClick={() => setPreview(!preview)}><Eye size={14}/>{preview ? 'Edit site' : 'Preview'}</button><button type="button" onClick={() => void save(false)} disabled={saving || loading}><Check size={14}/>{saving ? 'Saving…' : 'Save draft'}</button><button type="button" className="site-builder-publish border-[var(--ui-color-display)] bg-[var(--ui-color-display)] text-[var(--ui-color-surface)]" onClick={() => void save(true)} disabled={saving || loading}><ArrowUpRightIcon/>{saving ? 'Saving…' : 'Publish'}</button></div></WorkspaceTopbar>
    <div className="site-builder-layout grid min-h-[calc(100vh-61px)] min-w-0 grid-cols-[minmax(335px,450px)_minmax(0,1fr)] bg-[#f4f6f3] max-[1000px]:grid-cols-[350px_minmax(0,1fr)] max-[1023px]:grid-cols-1 max-[1023px]:min-h-[calc(100dvh-58px)]">
      {!preview && <aside className="site-builder-editor max-h-[calc(100vh-61px)] overflow-auto border-r border-[#e4e9e3] bg-white px-[22px] pt-[23px] pb-[60px] max-[1000px]:px-4 max-[1023px]:max-h-none max-[1023px]:border-r-0 max-[1023px]:border-b">
        <div className="site-builder-heading grid gap-[9px] border-b border-[#edf0ec] pb-[18px]"><Link href="/workspace" className="inline-flex items-center gap-[7px] text-[10px] font-[650] text-[#647269]"><ArrowLeft size={14}/> Overview</Link><h1 className="sr-only">Website builder</h1></div>
        <section className={siteBuilderControlClass}><h2>Pages</h2><div className={sitePageListClass}>{pages.map((page) => <button key={page.id} className={page.id === pageId ? 'is-active' : ''} onClick={() => site && applyPage(page, site)}>{page.title}<span>{page.isHome ? 'Home' : '/' + page.slug}</span></button>)}<button className="site-add-page" onClick={() => void addPage()}><Plus size={14}/> Add a page</button></div></section>
        {draft && <><section className={siteBuilderControlClass}><h2>Page settings</h2><label>Page title<Input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })}/></label><label>Page address<Input value={draft.slug} disabled={draft.isHome} onChange={(event) => setDraft({ ...draft, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}/></label></section>
        <section className={siteBuilderControlClass}><h2>Design</h2><label>Template<WorkspaceSelect value={draft.theme.template} onChange={(event) => setDraft({ ...draft, theme: { ...draft.theme, template: event.target.value as SiteDraft['theme']['template'] } })}>{templates.map((template) => <option key={template.id} value={template.id}>{template.title}</option>)}</WorkspaceSelect></label><div className="site-theme-colors grid grid-cols-2 gap-[10px] [&_input[type=color]]:h-[35px] [&_input[type=color]]:w-full [&_input[type=color]]:rounded-[7px] [&_input[type=color]]:border [&_input[type=color]]:border-[#e4e9e3] [&_input[type=color]]:bg-white [&_input[type=color]]:p-[3px]"><label>Brand color<Input type="color" value={draft.theme.primary} onChange={(event) => setDraft({ ...draft, theme: { ...draft.theme, primary: event.target.value } })}/></label><label>Background<Input type="color" value={draft.theme.background} onChange={(event) => setDraft({ ...draft, theme: { ...draft.theme, background: event.target.value } })}/></label></div></section>
        <section className={siteBuilderControlClass}><h2>Search appearance</h2><label>SEO title<Input maxLength={70} value={draft.seo.title} onChange={(event) => setDraft({ ...draft, seo: { ...draft.seo, title: event.target.value } })}/></label><label>Meta description<textarea maxLength={160} rows={3} value={draft.seo.description} onChange={(event) => setDraft({ ...draft, seo: { ...draft.seo, description: event.target.value } })}/></label></section>
        <section className={siteBuilderControlClass}><div className="site-sections-heading flex items-center justify-between gap-2 [&_h2]:m-0 [&_h2]:text-[10px] [&_h2]:font-extrabold [&_h2]:text-[#111827]"><h2>Sections</h2><WorkspaceSelect aria-label="Add a page section" className="w-auto min-w-[140px] max-[600px]:min-w-[120px]" value="" onChange={(event) => { const type = event.target.value as typeof siteSectionTypes[number]; if (type && draft) setDraft({ ...draft, sections: [...draft.sections, freshSection(type, crypto.randomUUID())] }); }}><option value="">Add section…</option>{selectableSectionTypes.map((type) => <option key={type} value={type}>{labels[type]}</option>)}</WorkspaceSelect></div>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={dragEnd}><SortableContext items={draft.sections.map((section) => section.id)} strategy={verticalListSortingStrategy}><div className="site-section-list grid gap-[9px]">{draft.sections.map((section, index) => <SortableSection key={section.id} section={section} index={index} count={draft.sections.length} onMove={(direction) => shift(index, direction)} onRemove={() => setDraft({ ...draft, sections: draft.sections.filter((item) => item.id !== section.id) })} onChange={(next) => patchSection(index, next)}/>)}</div></SortableContext></DndContext>
          {!draft.sections.length && <div className="site-sections-empty grid gap-[5px] rounded-[9px] border border-dashed border-[#dce5d9] px-[10px] py-[17px] text-[9px] font-bold text-[#52644f] [&>small]:text-[8px] [&>small]:font-medium [&>small]:leading-[1.5] [&>small]:text-[#929b91]"><span>Start with a section</span><small>Add a hero, product list, or any of the 15 page sections.</small></div>}
        </section></>}
      </aside>}
      <section className={'site-builder-preview min-w-0 overflow-auto bg-[#f2f4f1] p-[22px] max-[1000px]:p-[14px] max-[1023px]:min-h-[460px] max-[1023px]:p-[14px] max-[639px]:min-h-[390px] max-[639px]:p-[10px]'} style={draft ? { '--site-primary': draft.theme.primary, '--site-background': draft.theme.background } as React.CSSProperties : undefined}>
        <div className="site-preview-toolbar mx-auto mb-3 flex max-w-[920px] items-center justify-between rounded-[9px] border border-[#e5e9e3] bg-white px-[11px] py-[9px] [&>div]:flex [&>div]:items-center [&>div]:gap-1 [&>div>span]:h-[6px] [&>div>span]:w-[6px] [&>div>span]:rounded-full [&>div>span]:bg-[#d7e1d4] [&>div>small]:ml-[9px] [&>div>small]:text-[8px] [&>div>small]:text-[#8a958c] [&>button]:grid [&>button]:h-[27px] [&>button]:w-[27px] [&>button]:place-items-center [&>button]:rounded-[7px] [&>button]:border [&>button]:border-[#e6ebe5] [&>button]:bg-white [&>button]:text-[#637269] [&>button]:cursor-pointer">
          <div><span/><span/><span/><small>{site?.status === 'published' ? 'Published' : 'Draft'} · onselli.com/c/{selectedPage?.slug ?? 'your-page'}</small></div><button onClick={() => setMobile(!mobile)} aria-label={mobile ? 'Show desktop preview' : 'Show mobile preview'}>{mobile ? <Monitor size={15}/> : <Smartphone size={15}/>}</button></div>
        <div className={'site-preview-canvas mx-auto min-h-[700px] max-w-[920px] rounded-[9px] border border-[#e5e9e2] bg-[var(--site-background,var(--ui-color-surface))] px-[33px] shadow-[0_10px_35px_rgba(40,55,38,0.07)] max-[1000px]:px-5 max-[639px]:max-w-full max-[639px]:px-3' + (mobile ? ' max-w-[390px] min-h-[760px] px-[19px]' : '')}>
          <div className="site-preview-brand flex min-h-[56px] items-center justify-between border-b border-[#edf0ec] text-[10px] font-extrabold text-[#111827] [&>nav]:flex [&>nav]:gap-[14px] [&>nav]:text-[8px] [&>nav]:font-semibold [&>nav]:text-[#89958b]"><span>{site?.seo?.title || 'Your business'}</span><nav>{pages.slice(0, 4).map((page) => <span key={page.id}>{page.title}</span>)}</nav></div>
          {!draft ? <div className="site-preview-skeleton mt-[22px] h-[520px] animate-[creator-shimmer_1.4s_infinite] rounded-[10px] bg-[linear-gradient(100deg,#eef1ed_20%,#f8f9f7_40%,#eef1ed_60%)] [background-size:200%_100%]"/> : <><div className="site-preview-page-title px-5 pt-[65px] pb-[45px] text-center [&>small]:font-extrabold [&>small]:uppercase [&>small]:tracking-[.12em] [&>small]:text-[var(--site-primary,var(--ui-color-display))] [&>h2]:mx-auto [&>h2]:mt-[13px] [&>h2]:mb-2 [&>h2]:max-w-[550px] [&>h2]:text-[clamp(27px,4vw,46px)] [&>h2]:font-[650] [&>h2]:leading-[1.05] [&>h2]:tracking-[-.06em] [&>h2]:text-[#111827] [&>p]:mx-auto [&>p]:my-0 [&>p]:max-w-[470px] [&>p]:text-[10px] [&>p]:leading-[1.65] [&>p]:text-[#7d897e]"><small>{draft.title}</small><h2>{draft.seo.title || 'A home for your work.'}</h2><p>{draft.seo.description || 'Share what you do and help people find the right next step.'}</p></div>{draft.sections.map((section) => <article className={'site-preview-block site-preview-block--' + section.type + ' mx-auto mb-3 rounded-[10px] border border-[#edf0ec] bg-[#fcfdfb] p-[25px] [&>span]:text-[7px] [&>span]:font-extrabold [&>span]:uppercase [&>span]:tracking-[.12em] [&>span]:text-[#829080] [&>h3]:mt-[9px] [&>h3]:mb-[9px] [&>h3]:text-[17px] [&>h3]:tracking-[-.04em] [&>h3]:text-[#111827] [&>p]:mx-0 [&>p]:my-0 [&>p]:max-w-[650px] [&>p]:text-[9px] [&>p]:leading-[1.7] [&>p]:text-[#859087] [&>b]:mt-[13px] [&>b]:inline-block [&>b]:rounded-md [&>b]:px-[13px] [&>b]:py-[9px] [&>b]:text-[8px] [&>b]:text-white'} key={section.id}><span>{labels[section.type]}</span><h3>{section.content.title || labels[section.type]}</h3><p>{section.content.body || 'Your content will appear here as you edit this section.'}</p>{section.content.buttonText && <b style={{ background: 'var(--site-primary)' }}>{section.content.buttonText}</b>}</article>)}</>}
          <footer className="site-preview-footer py-[30px] text-center text-[8px] text-[#9aa49b]">Run. Sell. Grow.</footer>
        </div>
      </section>
    </div>
    {(error || notice) && <div className={'site-builder-toast fixed right-6 bottom-[22px] z-50 rounded-[9px] border border-[#d8e7d6] bg-[#f5faf3] px-4 py-3 text-[10px] font-bold text-[#3b7045] shadow-[0_8px_22px_rgba(29,50,30,0.13)]' + (error ? ' border-[#efd5d1] bg-[#fff8f6] text-[#a5493d]' : '')} role={error ? 'alert' : 'status'}>{error || notice}</div>}
  </div></main>;
}

function ArrowUpRightIcon() { return <ArrowRight size={14}/>; }
