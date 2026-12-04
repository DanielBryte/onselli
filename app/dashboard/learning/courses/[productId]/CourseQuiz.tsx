'use client';
import Input from '@/app/components/ui/Input';

import { useEffect, useRef, useState } from 'react';
import { CircleHelp, LoaderCircle, Send } from 'lucide-react';

type Option = { id: string; text: string };
type Question = { id: string; prompt: string; options: Option[]; correctOptionId?: string };
type Quiz = { version: number; passingScore: number; maxAttempts: number | null; revealCorrectAnswers: boolean; questions: Question[] };
type Attempt = { id: string; status: 'in_progress' | 'submitted'; quiz: Quiz; answers: Record<string, string>; score?: number; passed?: boolean; correctCount?: number; totalCount?: number };

export default function CourseQuiz({ productId, lessonId, onPassed }: { productId: string; lessonId: string; onPassed: () => void }) {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [remaining, setRemaining] = useState<number | null>(null);
  const [used, setUsed] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const onPassedRef = useRef(onPassed);
  onPassedRef.current = onPassed;
  const base = `/api/learning/courses/${encodeURIComponent(productId)}/lessons/${encodeURIComponent(lessonId)}/quiz`;

  async function readState() {
    const response = await fetch(base, { cache: 'no-store' });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || 'This quiz could not be loaded.');
    setQuiz(payload.quiz); setAttempt(payload.attempt); setAnswers(payload.attempt?.answers ?? {}); setRemaining(payload.attemptsRemaining); setUsed(payload.attemptsUsed ?? 0);
    if (payload.attempt?.passed) onPassedRef.current();
  }
  useEffect(() => { let current = true; setLoading(true); void fetch(base, { cache: 'no-store' }).then(async (response) => { const payload = await response.json().catch(() => ({})); if (!response.ok) throw new Error(payload.error || 'This quiz could not be loaded.'); if (!current) return; setQuiz(payload.quiz); setAttempt(payload.attempt); setAnswers(payload.attempt?.answers ?? {}); setRemaining(payload.attemptsRemaining); setUsed(payload.attemptsUsed ?? 0); if (payload.attempt?.passed) onPassedRef.current(); }).catch((cause) => { if (current) setError(cause instanceof Error ? cause.message : 'This quiz could not be loaded.'); }).finally(() => { if (current) setLoading(false); }); return () => { current = false; }; }, [base]);

  async function start() {
    setBusy(true); setError('');
    try { const response = await fetch(base, { method: 'POST' }); const payload = await response.json().catch(() => ({})); if (!response.ok) throw new Error(payload.error || 'An attempt could not be started.'); setAttempt(payload.attempt); setAnswers({}); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'An attempt could not be started.'); }
    finally { setBusy(false); }
  }
  async function submit() {
    if (!attempt) return;
    setBusy(true); setError('');
    try { const response = await fetch(`${base}/attempts/${encodeURIComponent(attempt.id)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answers }) }); const payload = await response.json().catch(() => ({})); if (!response.ok) throw new Error(payload.error || 'Your answers could not be submitted.'); setAttempt(payload.attempt); if (payload.attempt.passed) onPassed(); await readState(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Your answers could not be submitted.'); }
    finally { setBusy(false); }
  }

  if (loading) return <p className="rounded-lg bg-[#f7f5f0] p-[18px] text-[13px] text-[#68583f]" role="status">Loading quiz…</p>;
  if (!quiz) return <p className="rounded-lg bg-[#f7f5f0] p-[18px] text-[13px] text-[#68583f]" role="alert">{error || 'This quiz is unavailable.'}</p>;
  const activeQuiz = attempt?.quiz ?? quiz;
  return <section className="grid max-w-[760px] gap-4" aria-label="Course quiz">
    <header className="flex items-start gap-3 border-b border-[#e8eeea] pb-[14px] text-display-strong"><CircleHelp size={20}/><div><strong className="text-base text-[#1c3026]">Quiz</strong><p className="mt-1 mb-0 text-[13px] leading-[1.5] text-[#69786e]">Pass with {activeQuiz.passingScore}% or higher. {activeQuiz.maxAttempts === null ? 'You can retry as needed.' : `${activeQuiz.maxAttempts} attempts per version.`}</p></div></header>
    {attempt?.status === 'submitted' ? <div className={`rounded-[9px] border px-[15px] py-[13px] ${attempt.passed ? 'border-[#b9dfca] bg-[#eff8f2]' : 'border-[#efddbd] bg-[#fff9ed]'}`} role="status"><strong className="text-[#26392e]">{attempt.passed ? 'Passed' : 'Not passed yet'} · {attempt.score}%</strong><p className="mt-1 mb-0 text-[13px] leading-[1.5] text-[#69786e]">{attempt.passed ? 'Your course progress has been updated.' : remaining === 0 ? 'No attempts remain for this version.' : 'Review the material and try again when you are ready.'}</p>{attempt.quiz.revealCorrectAnswers && <p className="mt-1 mb-0 text-[13px] leading-[1.5] text-[#69786e]">{attempt.correctCount} of {attempt.totalCount} correct. Correct choices are marked below.</p>}</div> : null}
    {attempt?.status === 'in_progress' && activeQuiz.questions.map((question, index) => <fieldset className="m-0 grid gap-2 rounded-[10px] border border-[#e1e9e3] p-[14px]" key={question.id}><legend className="max-w-full px-[5px] text-sm font-semibold text-[#172b20]">{index + 1}. {question.prompt}</legend>{question.options.map((option) => <label className="flex cursor-pointer items-start gap-[9px] rounded-lg bg-[#f7f9f7] px-[10px] py-[9px] text-sm text-[#33463a]" key={option.id}><Input className="mt-[3px] accent-[var(--ui-color-display-strong)]" type="radio" name={`quiz-${attempt.id}-${question.id}`} checked={answers[question.id] === option.id} onChange={() => setAnswers((current) => ({ ...current, [question.id]: option.id }))}/><span>{option.text}</span></label>)}</fieldset>)}
    {attempt?.status === 'submitted' && activeQuiz.revealCorrectAnswers && activeQuiz.questions.map((question) => <div className="rounded-[9px] border border-[#e6ece8] p-3" key={question.id}><strong className="text-[13px]">{question.prompt}</strong>{question.options.map((option) => { const correct = option.id === question.correctOptionId; const selected = answers[question.id] === option.id; return <p className={`mt-2 mb-0 text-[13px] ${correct ? 'font-semibold text-[#087046]' : selected ? 'text-[#a34b2b]' : 'text-[#64736a]'}`} key={option.id}>{option.text}{correct ? ' · Correct answer' : selected ? ' · Your answer' : ''}</p>; })}</div>)}
    {attempt?.status === 'in_progress' ? <button className="inline-flex items-center justify-center gap-[9px] rounded-full bg-mint px-5 py-[14px] text-[13px] font-extrabold text-[#042218] transition-transform duration-[180ms] hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-50" type="button" onClick={() => void submit()} disabled={busy || activeQuiz.questions.some((question) => !answers[question.id])}><Send size={15}/>{busy ? 'Submitting…' : 'Submit answers'}</button> : attempt?.passed ? null : remaining === 0 ? null : <button className="inline-flex items-center justify-center gap-[9px] rounded-full bg-mint px-5 py-[14px] text-[13px] font-extrabold text-[#042218] transition-transform duration-[180ms] hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-50" type="button" onClick={() => void start()} disabled={busy}><LoaderCircle size={15} className={busy ? 'animate-spin' : ''}/>{busy ? 'Starting…' : attempt ? 'Try again' : 'Start quiz'}</button>}
    {error && <p className="flex items-center gap-3 text-[13px] text-[#a53630]" role="alert">{error}<button type="button" className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#d7e0da] bg-white px-4 py-2 text-[13px] font-semibold text-[#24573c] transition-colors hover:bg-[#f2f7f3] disabled:cursor-not-allowed disabled:opacity-50" onClick={() => void readState()}>Retry</button></p>}
    {attempt?.status !== 'in_progress' && !attempt?.passed && remaining !== 0 && <small className="text-xs text-[#738177]">{remaining === null ? `${used} attempts submitted · unlimited retries` : `${used} of ${activeQuiz.maxAttempts} attempts used`}</small>}
  </section>;
}
