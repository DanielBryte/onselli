'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';

export default function DownloadButton({ fileId, fileName }: { fileId: string; fileName: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function download() {
    setBusy(true); setError('');
    const response = await fetch(`/api/learning/files/${fileId}`, { cache: 'no-store' });
    const payload = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok || typeof payload.url !== 'string') { setError(payload.error || 'Could not prepare this download.'); return; }
    window.location.assign(payload.url);
  }

  return <div className="mt-3"><button className="inline-flex items-center justify-center gap-[9px] rounded-full border border-[#cbd8cf] bg-transparent px-5 py-[14px] text-[13px] font-extrabold text-[#014733] transition-transform duration-[180ms] hover:-translate-y-px disabled:cursor-not-allowed" type="button" onClick={() => void download()} disabled={busy}><Download size={14}/>{busy ? 'Preparing…' : `Download ${fileName}`}</button>{error && <p className="mt-2 mb-3 rounded-[9px] bg-[#fff0ef] px-[13px] py-[11px] text-xs text-[#a1261e]" role="alert">{error}</p>}</div>;
}
