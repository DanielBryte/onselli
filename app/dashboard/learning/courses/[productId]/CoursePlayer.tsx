'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, CirclePlay, Download, FileText } from 'lucide-react';
import CourseQuiz from './CourseQuiz';

type LessonResource = { id: string; name: string; sizeBytes: string };
type Lesson = { id: string; title: string; type: 'text' | 'video' | 'quiz'; text: string; embedUrl: string; videoSource?: 'external' | 'hosted'; videoStatus?: string | null; resumePositionSeconds?: number; isFreePreview: boolean; completed: boolean; resources: LessonResource[] };
type Section = { id: string; title: string; lessons: Lesson[] };

const PLAYER_ORIGIN = 'https://player.mediadelivery.net';
const PLAYER_PROTOCOL_VERSION = '0.0.11';

function playerMessage(method: string, value?: unknown, listener?: string) {
  return JSON.stringify({ context: 'player.js', version: PLAYER_PROTOCOL_VERSION, method, ...(value === undefined ? {} : { value }), ...(listener ? { listener } : {}) });
}

export default function CoursePlayer({ productId, title, creatorName, sections, resumeLessonId }: { productId: string; title: string; creatorName: string; sections: Section[]; resumeLessonId: string }) {
  const flattened = useMemo(() => sections.flatMap((section) => section.lessons.map((lesson) => ({ ...lesson, sectionTitle: section.title }))), [sections]);
  const initialLesson = flattened.find((lesson) => lesson.id === resumeLessonId && !lesson.completed) ?? flattened.find((lesson) => !lesson.completed && lesson.resumePositionSeconds && lesson.resumePositionSeconds > 0) ?? flattened.find((lesson) => !lesson.completed) ?? flattened[0];
  const [activeId, setActiveId] = useState(initialLesson?.id ?? '');
  const [completedIds, setCompletedIds] = useState(() => new Set(flattened.filter((lesson) => lesson.completed).map((lesson) => lesson.id)));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progressSaving, setProgressSaving] = useState(false);
  const [progressPending, setProgressPending] = useState(false);
  const [error, setError] = useState('');
  const [downloadingId, setDownloadingId] = useState('');
  const [hostedEmbed, setHostedEmbed] = useState<{ lessonId: string; url: string } | null>(null);
  const [hostedUnavailable, setHostedUnavailable] = useState('');
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const pendingPosition = useRef<{ lessonId: string; seconds: number } | null>(null);
  const positionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savingPosition = useRef(false);
  const activeRef = useRef<Lesson & { sectionTitle: string } | undefined>(undefined);
  const activeIndex = flattened.findIndex((lesson) => lesson.id === activeId);
  const active = flattened[activeIndex];
  activeRef.current = active;
  const completeCount = completedIds.size;
  const percent = flattened.length ? Math.round(completeCount / flattened.length * 100) : 0;
  const markQuizPassed = useCallback((lessonId: string) => setCompletedIds((current) => new Set(current).add(lessonId)), []);

  const saveCompletion = useCallback(async (lessonId: string, completed: boolean) => {
    const response = await fetch(`/api/learning/courses/${encodeURIComponent(productId)}/progress`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'completion', lessonId, completed }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || 'Progress could not be saved.');
    setCompletedIds((current) => { const next = new Set(current); completed ? next.add(lessonId) : next.delete(lessonId); return next; });
  }, [productId]);

  const flushPosition = useCallback(async (keepalive = false) => {
    if (savingPosition.current || !pendingPosition.current) return;
    savingPosition.current = true;
    setProgressSaving(true);
    const update = pendingPosition.current;
    pendingPosition.current = null;
    try {
      const response = await fetch(`/api/learning/courses/${encodeURIComponent(productId)}/progress`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'position', lessonId: update.lessonId, positionSeconds: update.seconds }), keepalive,
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Playback position could not be saved.');
      setError('');
      if (!pendingPosition.current) setProgressPending(false);
    } catch (cause) {
      const pending = pendingPosition.current as { lessonId: string; seconds: number } | null;
      if (!pending || pending.lessonId !== update.lessonId) pendingPosition.current = update;
      setProgressPending(true);
      setError(cause instanceof Error ? cause.message : 'Playback position could not be saved.');
    } finally {
      savingPosition.current = false;
      setProgressSaving(false);
      if (pendingPosition.current && pendingPosition.current !== update && typeof navigator !== 'undefined' && navigator.onLine) void flushPosition();
    }
  }, [productId]);

  const queuePosition = useCallback((lessonId: string, seconds: number, immediate = false) => {
    if (!Number.isFinite(seconds) || seconds < 0) return;
    const rounded = Math.floor(seconds);
    if (pendingPosition.current?.lessonId === lessonId && Math.abs(pendingPosition.current.seconds - rounded) < 5) return;
    pendingPosition.current = { lessonId, seconds: rounded };
    setProgressPending(true);
    if (positionTimer.current) clearTimeout(positionTimer.current);
    if (immediate) void flushPosition(true);
    else positionTimer.current = setTimeout(() => void flushPosition(), 12_000);
  }, [flushPosition]);

  useEffect(() => {
    setHostedEmbed(null); setHostedUnavailable('');
    if (!active || active.type !== 'video' || active.videoSource !== 'hosted' || active.videoStatus !== 'ready') return;
    let current = true;
    void fetch(`/api/learning/courses/${encodeURIComponent(productId)}/lessons/${encodeURIComponent(active.id)}/playback`, { cache: 'no-store' })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok || typeof payload.playbackUrl !== 'string') throw new Error(payload.error || 'This video could not be opened.');
        if (current) setHostedEmbed({ lessonId: active.id, url: payload.playbackUrl });
      })
      .catch((cause) => { if (current) setHostedUnavailable(cause instanceof Error ? cause.message : 'This video could not be opened.'); });
    return () => { current = false; };
  }, [productId, active?.id, active?.type, active?.videoSource, active?.videoStatus]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || !active || hostedEmbed?.lessonId !== active.id) return;
    const lesson = active;
    const listenerName = `onselli-progress-${lesson.id}`;
    const send = (method: string, value?: unknown, listener?: string) => iframe.contentWindow?.postMessage(playerMessage(method, value, listener), PLAYER_ORIGIN);
    const initializePlayer = () => {
      send('addEventListener', 'timeupdate', listenerName);
      send('addEventListener', 'pause', `${listenerName}-pause`);
      send('addEventListener', 'ended', `${listenerName}-ended`);
      const resume = activeRef.current?.id === lesson.id ? activeRef.current.resumePositionSeconds ?? 0 : 0;
      if (resume > 5) send('setCurrentTime', resume);
    };
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== PLAYER_ORIGIN || event.source !== iframe.contentWindow) return;
      let data: any;
      try { data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data; } catch { return; }
      if (!data || data.context !== 'player.js') return;
      if (data.event === 'ready') initializePlayer();
      else if (data.event === 'timeupdate' && (data.listener === listenerName || data.listener === undefined)) {
        const seconds = Number(data.value?.seconds);
        if (Number.isFinite(seconds)) queuePosition(lesson.id, seconds);
      } else if (data.event === 'pause') {
        const position = pendingPosition.current;
        if (position?.lessonId === lesson.id) void flushPosition(true);
      } else if (data.event === 'ended') {
        const position = pendingPosition.current;
        if (position?.lessonId === lesson.id) void flushPosition(true);
        void saveCompletion(lesson.id, true).catch((cause) => setError(cause instanceof Error ? cause.message : 'Lesson completion could not be saved.'));
      }
    };
    window.addEventListener('message', onMessage);
    iframe.addEventListener('load', initializePlayer);
    initializePlayer();
    return () => {
      window.removeEventListener('message', onMessage);
      iframe.removeEventListener('load', initializePlayer);
      if (positionTimer.current) clearTimeout(positionTimer.current);
      const queued = pendingPosition.current;
      if (queued?.lessonId === lesson.id) void flushPosition(true);
    };
  }, [active?.id, hostedEmbed?.lessonId, flushPosition, queuePosition, saveCompletion]);

  useEffect(() => {
    const retry = () => { if (pendingPosition.current) void flushPosition(); };
    window.addEventListener('online', retry);
    const persistOnExit = () => { if (pendingPosition.current) void flushPosition(true); };
    window.addEventListener('pagehide', persistOnExit);
    return () => { window.removeEventListener('online', retry); window.removeEventListener('pagehide', persistOnExit); };
  }, [flushPosition]);

  async function toggleComplete() {
    if (!active || busy) return;
    setBusy(true); setError('');
    try { await saveCompletion(active.id, !completedIds.has(active.id)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Progress could not be saved.'); }
    finally { setBusy(false); }
  }

  async function downloadResource(resource: LessonResource) {
    setDownloadingId(resource.id); setError('');
    try {
      const response = await fetch(`/api/learning/courses/${encodeURIComponent(productId)}/resources/${encodeURIComponent(resource.id)}`, { cache: 'no-store' });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || typeof payload.url !== 'string') throw new Error(payload.error || 'This resource could not be opened.');
      const link = document.createElement('a'); link.href = payload.url; link.download = resource.name; link.rel = 'noreferrer'; document.body.append(link); link.click(); link.remove();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'This resource could not be opened.'); }
    finally { setDownloadingId(''); }
  }

  return <div className="grid gap-[22px] max-[700px]:gap-[14px]">
    <header className="flex items-end justify-between gap-6 max-[700px]:items-start max-[700px]:flex-col max-[700px]:gap-3"><div><span className="block text-[11px] font-bold tracking-[.08em] text-[#66786d]">COURSE</span><h1 className="my-[5px] text-[clamp(24px,3vw,34px)] tracking-[-.045em] text-[#17251d] max-[700px]:text-2xl">{title}</h1><p className="m-0 text-sm text-[#68786e] max-[700px]:text-[13px]">By {creatorName}</p></div><div className="grid w-[min(280px,35%)] gap-2 text-xs text-[#68786e] max-[700px]:w-full max-[700px]:gap-1.5" aria-label={`${percent}% complete`}><span>{completeCount} of {flattened.length} lessons complete</span><div className="h-[7px] overflow-hidden rounded-[9px] bg-[#e3ebe6]"><i className="block h-full rounded-[inherit] bg-[var(--ui-color-display-strong)] transition-[width] duration-200 ease-in-out" style={{ width: `${percent}%` }}/></div></div></header>
    <button type="button" className="hidden min-h-[46px] items-center justify-between rounded-[9px] border border-[#e1e9e3] bg-white px-3 text-left text-[13px] font-semibold text-[#27392e] max-[700px]:flex" onClick={() => setSidebarOpen((open) => !open)} aria-expanded={sidebarOpen}><span>Course content</span><span className="flex items-center gap-[5px] text-[11px] font-medium text-[#65756b]">{active?.sectionTitle ?? ''}<ChevronDown size={16}/></span></button>
    <div className="grid grid-cols-[300px_minmax(0,1fr)] items-start gap-[18px] max-[900px]:grid-cols-[250px_minmax(0,1fr)] max-[700px]:grid-cols-1 max-[700px]:gap-[9px]">
      <aside className={`sticky top-4 max-h-[calc(100vh-32px)] overflow-auto rounded-[13px] border border-[#e1e9e3] bg-white p-2 max-[700px]:static max-[700px]:hidden max-[700px]:max-h-[45vh] ${sidebarOpen ? 'max-[700px]:block' : ''}`} aria-label="Course lessons">{sections.map((section, sectionIndex) => <section className="border-b border-[#edf1ee] px-[5px] pt-[9px] pb-[13px] last:border-b-0" key={section.id}><h2 className="mb-[7px] mx-[5px] grid gap-[3px] text-[13px] font-semibold text-[#2b3d32]"><span className="text-[10px] font-semibold uppercase tracking-[.06em] text-[#7a887f]">Module {sectionIndex + 1}</span>{section.title}</h2>{section.lessons.map((lesson) => { const isActive = lesson.id === activeId; return <button key={lesson.id} type="button" className={`flex w-full items-center gap-[9px] rounded-lg px-[7px] py-[9px] text-left text-[#53645a] hover:bg-[#f6f9f7] ${isActive ? 'bg-brand-tint text-display-strong' : ''}`} onClick={() => { setActiveId(lesson.id); setSidebarOpen(false); setError(''); }}><span className={`grid size-7 flex-none place-items-center rounded-[7px] bg-[#f0f4f1] text-[#587063] ${isActive ? 'bg-white text-display-strong' : ''}`}>{completedIds.has(lesson.id) ? <Check size={15}/> : lesson.type === 'video' ? <CirclePlay size={15}/> : lesson.type === 'quiz' ? <CircleHelp size={15}/> : <FileText size={15}/>}</span><span className="grid min-w-0 gap-[3px]"><strong className="overflow-hidden text-ellipsis whitespace-nowrap text-xs font-semibold text-[#26382d]">{lesson.title}</strong><small className="text-[10px] text-[#7a887f]">{lesson.type === 'video' ? 'Video' : lesson.type === 'quiz' ? 'Quiz' : 'Lesson'}{lesson.isFreePreview ? ' · Preview' : ''}</small></span></button>; })}</section>)}</aside>
      <article className="min-h-[440px] rounded-[13px] border border-[#e1e9e3] bg-white p-[clamp(18px,3vw,34px)] max-[700px]:min-h-[350px] max-[700px]:p-[17px]">{active ? <><div className="mb-[22px] flex items-start justify-between gap-[14px] max-[700px]:mb-[17px]"><div><span className="text-xs text-[#738177]">{active.sectionTitle}</span><h2 className="mt-1 mb-0 text-[clamp(21px,2.5vw,28px)] tracking-[-.035em] text-[#17251d] max-[700px]:text-[21px]">{active.title}</h2></div><span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#f0f4f1] px-[9px] py-1.5 text-[11px] text-[#52655a]">{active.type === 'video' ? <><CirclePlay size={14}/> Video</> : active.type === 'quiz' ? <><CircleHelp size={14}/> Quiz</> : <><FileText size={14}/> Lesson</>}</span></div>{active.type === 'video' ? active.videoSource === 'hosted' ? hostedEmbed?.lessonId === active.id ? <div className="relative aspect-video w-full overflow-hidden rounded-[10px] bg-[#101713]"><iframe className="absolute inset-0 size-full border-0" ref={iframeRef} src={hostedEmbed.url} title={active.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/></div> : <p className="rounded-lg bg-[#f7f5f0] p-[18px] text-[13px] text-[#68583f]" role="status">{active.videoStatus === 'processing' || active.videoStatus === 'uploading' ? 'This video is still processing. It will be available here when it is ready.' : active.videoStatus === 'failed' ? 'This video could not be processed. Please contact the creator.' : hostedUnavailable || 'This video is not available right now.'}</p> : active.embedUrl ? <div className="relative aspect-video w-full overflow-hidden rounded-[10px] bg-[#101713]"><iframe className="absolute inset-0 size-full border-0" src={active.embedUrl} title={active.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/></div> : <p className="rounded-lg bg-[#f7f5f0] p-[18px] text-[13px] text-[#68583f]">This video is not available right now. Contact the creator for help.</p> : active.type === 'quiz' ? <CourseQuiz productId={productId} lessonId={active.id} onPassed={() => markQuizPassed(active.id)}/> : <div className="max-w-[780px] whitespace-pre-wrap text-base leading-[1.85] text-[#36483d] max-[700px]:text-[15px] max-[700px]:leading-[1.75]">{active.text.split(/\n{2,}/).map((paragraph, index) => <p className="mb-[18px] mt-0 last:mb-0" key={index}>{paragraph}</p>)}</div>}{active.resources.length > 0 && <section className="mt-[22px] grid gap-2 border-t border-[#e7ede9] pt-[17px]" aria-labelledby="lesson-resources-heading"><h3 className="mb-0 mt-0 text-sm text-[#27392e]" id="lesson-resources-heading">Lesson resources</h3>{active.resources.map((resource) => <button key={resource.id} type="button" className="flex min-h-11 items-center gap-2.5 rounded-lg border border-[#e1e9e3] bg-white px-[11px] py-[9px] text-left text-[#17543e] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#d5eadc] disabled:cursor-wait disabled:opacity-[.65]" disabled={downloadingId === resource.id} onClick={() => void downloadResource(resource)}><Download size={15}/><span className="min-w-0 flex-1 wrap-anywhere text-[13px] font-semibold text-[#26382d]">{resource.name}</span><small className="whitespace-nowrap text-[11px] text-[#738078]">{downloadingId === resource.id ? 'Preparing…' : `${(Number(resource.sizeBytes) / 1024 / 1024).toFixed(1)} MB`}</small></button>)}</section>}<div className="mt-7 flex items-center justify-between gap-3 border-t border-[#edf1ee] pt-4 max-[700px]:mt-5">{active.type !== 'quiz' && <button type="button" className={`inline-flex min-h-10 items-center justify-center gap-[9px] rounded-full px-5 py-[14px] text-[13px] font-extrabold transition-transform duration-[180ms] hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-50 ${completedIds.has(active.id) ? 'border border-white/35 bg-transparent text-white' : 'border-0 bg-mint text-[#042218]'}`} onClick={() => void toggleComplete()} disabled={busy}>{completedIds.has(active.id) ? <><Check size={15}/> Completed</> : busy ? 'Saving…' : 'Mark as complete'}</button>}<span className="text-xs text-[#68786e]" role="status" aria-live="polite">{progressSaving ? 'Saving progress…' : progressPending ? 'Unsaved playback progress' : ''}</span><div className="flex gap-[7px]"><button type="button" className="inline-flex min-h-10 items-center justify-center gap-[9px] rounded-full border border-white/35 bg-transparent px-5 py-[14px] text-[13px] font-extrabold text-white transition-transform duration-[180ms] hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-50" onClick={() => setActiveId(flattened[Math.max(0, activeIndex - 1)]?.id ?? active.id)} disabled={activeIndex <= 0} aria-label="Previous lesson"><ChevronLeft size={17}/></button><button type="button" className="inline-flex min-h-10 items-center justify-center gap-[9px] rounded-full border border-white/35 bg-transparent px-5 py-[14px] text-[13px] font-extrabold text-white transition-transform duration-[180ms] hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-50" onClick={() => setActiveId(flattened[Math.min(flattened.length - 1, activeIndex + 1)]?.id ?? active.id)} disabled={activeIndex >= flattened.length - 1} aria-label="Next lesson"><ChevronRight size={17}/></button></div></div>{error && <p className="text-[13px] text-[#a53630]" role="alert">{error}</p>}</> : <div className="grid min-h-[350px] content-center justify-items-center gap-2 text-center text-[#64756a]"><FileText size={24}/><h2 className="m-0 text-[19px] text-[#26382d]">No lessons published yet</h2><p className="m-0 text-[13px]">The creator is still preparing the course content.</p></div>}</article>
    </div>
  </div>;
}
