'use client';

import { useState } from 'react';

export default function UnsubscribeForm({ token }: { token: string }) {
  const [message, setMessage] = useState('');
  async function unsubscribe() {
    const response = await fetch('/api/email/unsubscribe?token=' + encodeURIComponent(token), { method: 'POST' });
    const data = await response.json();
    setMessage(response.ok ? 'You have been unsubscribed from this creator’s marketing emails.' : data.error || 'Could not process the request.');
  }
  return message ? <p className="text-[13px] leading-[1.6] text-muted" role="status">{message}</p> : <button className="inline-flex items-center justify-center gap-[9px] rounded-full border-0 bg-transparent px-5 py-[14px] text-[13px] font-extrabold text-inherit transition-[transform,background,color] duration-[180ms] hover:-translate-y-px disabled:cursor-not-allowed" onClick={() => void unsubscribe()} disabled={!token}>Confirm unsubscribe</button>;
}
