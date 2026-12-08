'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';

const topics = [
  'Setup',
  'Products & courses',
  'Payments & payouts',
  'Billing & plans',
  'Other',
] as const;

export default function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [storeUrl, setStoreUrl] = useState('');
  const [topic, setTopic] = useState<string>(topics[0]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setError('');
    setSent(false);

    try {
      const response = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, storeUrl, topic, message }),
      });
      const payload = (await response.json().catch(() => ({}))) as { error?: string; ok?: boolean };
      if (!response.ok) {
        throw new Error(payload.error || 'Could not send your message. Please try again.');
      }

      setSent(true);
      setName('');
      setEmail('');
      setStoreUrl('');
      setTopic(topics[0]);
      setMessage('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not send your message.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#e5e7eb] bg-white p-6 sm:p-8"
      noValidate
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-xs font-bold text-ink">
          <span>Name</span>
          <input
            type="text"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Amara Ade"
            maxLength={120}
            className="h-11 w-full rounded-xl border border-[#d6dce0] bg-[#fbfcfb] px-3.5 text-sm font-normal text-ink outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15"
          />
        </label>

        <label className="grid gap-1.5 text-xs font-bold text-ink">
          <span>Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="amara@yourbrand.com"
            maxLength={180}
            className="h-11 w-full rounded-xl border border-[#d6dce0] bg-[#fbfcfb] px-3.5 text-sm font-normal text-ink outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15"
          />
        </label>
      </div>

      <label className="mt-4 grid gap-1.5 text-xs font-bold text-ink">
        <span>
          Storefront URL <span className="font-medium text-muted">(optional)</span>
        </span>
        <input
          type="text"
          value={storeUrl}
          onChange={(event) => setStoreUrl(event.target.value)}
          placeholder="onselli.com/c/amara"
          maxLength={240}
          className="h-11 w-full rounded-xl border border-[#d6dce0] bg-[#fbfcfb] px-3.5 text-sm font-normal text-ink outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15"
        />
      </label>

      <label className="mt-4 grid gap-1.5 text-xs font-bold text-ink">
        <span>Topic</span>
        <select
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          className="h-11 w-full rounded-xl border border-[#d6dce0] bg-[#fbfcfb] px-3.5 text-sm font-normal text-ink outline-none transition focus:border-brand focus:bg-white"
        >
          {topics.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <label className="mt-4 grid gap-1.5 text-xs font-bold text-ink">
        <span>Message</span>
        <textarea
          required
          rows={5}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Tell us what's going on..."
          maxLength={4000}
          className="w-full resize-y rounded-xl border border-[#d6dce0] bg-[#fbfcfb] p-3.5 text-sm font-normal text-ink outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15"
        />
      </label>

      {error ? (
        <p className="mt-4 rounded-xl border border-[#f5c6c2] bg-[#fff5f4] px-3.5 py-2.5 text-xs font-medium text-[#b42318]" role="alert">
          {error}
        </p>
      ) : null}

      {sent ? (
        <div
          className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#cce5d4] bg-[#eef8f1] px-3.5 py-3 text-xs font-semibold text-display"
          role="status"
        >
          <CheckCircle2 size={16} className="shrink-0 text-brand" />
          <span>Message sent. Our team will reply to your email shortly.</span>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="mt-5 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-display px-6 text-sm font-extrabold text-white transition hover:bg-brand disabled:cursor-not-allowed disabled:opacity-65"
      >
        {busy ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Sending message...
          </>
        ) : (
          'Send message'
        )}
      </button>
    </form>
  );
}
