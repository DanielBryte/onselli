'use client';
import Input from '@/app/components/ui/Input';

import { useRef, useState, type ChangeEvent } from 'react';
import { ImagePlus, LoaderCircle } from 'lucide-react';
import { getDefaultWorkspaceAvatarId, getWorkspaceAvatarPreset, getWorkspaceAvatarPresetFromKey, workspaceAvatarPresetKey, WORKSPACE_AVATAR_PRESETS } from '@/src/shared/workspace-avatar-presets';

export function WorkspaceAvatar({ src, fallbackSeed, className = '' }: { src?: string | null; fallbackSeed: string; className?: string }) {
  const fallback = getWorkspaceAvatarPreset(getDefaultWorkspaceAvatarId(fallbackSeed))!;
  return <span className={`workspace-avatar block size-8 shrink-0 overflow-hidden rounded-[9px] bg-[#edf4ef] ${className}`.trim()} aria-hidden="true">
    <img className="block size-full object-cover" src={src || fallback.src} alt="" />
  </span>;
}

export function WorkspaceAvatarPicker({ value, previewUrl, onChange, onBusyChange, title = 'Workspace image', description = 'Choose an illustrated avatar or upload your brand logo.' }: {
  value: string;
  previewUrl: string;
  onChange: (value: string, previewUrl: string) => void;
  onBusyChange?: (busy: boolean) => void;
  title?: string;
  description?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const selectedPreset = getWorkspaceAvatarPresetFromKey(value);
  const activePreview = previewUrl || selectedPreset?.src || getWorkspaceAvatarPreset('fern')!.src;

  async function uploadLogo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setError('Choose a PNG, JPG, or WebP image smaller than 2 MB.');
      return;
    }
    setBusy(true);
    onBusyChange?.(true);
    setError('');
    try {
      const body = new FormData();
      body.append('logo', file);
      const response = await fetch('/api/workspace/workspaces/logo', { method: 'POST', body });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || typeof result.key !== 'string' || typeof result.url !== 'string') throw new Error(result.error || 'Logo upload failed. Try again.');
      onChange(result.key, result.url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Logo upload failed. Try again.');
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }

  return <section className="workspace-avatar-picker grid min-w-0 gap-2.5" aria-label="Workspace image">
    <div className="workspace-avatar-picker__current flex items-center gap-[11px]">
      <WorkspaceAvatar src={activePreview} fallbackSeed="fern" className="!h-[54px] !w-[54px] !flex-[0_0_54px] !rounded-[11px]" />
      <div className="min-w-0"><strong className="block text-[13px] font-semibold text-[#26372c]">{title}</strong><p className="mt-1 mb-0 text-xs leading-[1.45] text-[#758078]">{description}</p></div>
    </div>
    <div className="workspace-avatar-picker__choices flex flex-wrap items-center gap-2 max-[560px]:gap-1.5" role="group" aria-label="Choose an illustrated workspace avatar">
      {WORKSPACE_AVATAR_PRESETS.map((preset) => {
        const selected = selectedPreset?.id === preset.id;
        return <button key={preset.id} type="button" className={`grid h-[42px] w-[42px] cursor-pointer place-items-center rounded-[10px] border bg-[var(--ui-color-surface)] p-[2px] text-[#53645a] transition-[border-color,background-color,transform,box-shadow] duration-150 hover:-translate-y-px hover:border-[#9bbba5] hover:bg-[#f8fbf8] max-[560px]:h-[38px] max-[560px]:w-[38px] ${selected ? 'border-[#07573d] bg-[#e9f3ed] shadow-[0_0_0_2px_#07573d1a]' : 'border-[#e1e7e2]'}`} aria-label={`${preset.label} avatar`} aria-pressed={selected} onClick={() => { setError(''); onChange(workspaceAvatarPresetKey(preset.id), ''); }}>
          <img className="block h-full w-full rounded-[7px] object-cover" src={preset.src} alt="" />
        </button>;
      })}
      <button type="button" className="workspace-avatar-picker__upload flex h-[42px] min-w-[84px] cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#e1e7e2] bg-[var(--ui-color-surface)] px-2.5 py-0 text-[12px] font-[550] text-[#53645a] transition-[border-color,background-color,transform] duration-150 hover:-translate-y-px hover:border-[#9bbba5] hover:bg-[#f8fbf8] disabled:cursor-wait disabled:opacity-60 disabled:hover:translate-y-0 max-[560px]:h-[38px] max-[560px]:min-w-[76px] max-[560px]:px-2 max-[560px]:text-[11px]" onClick={() => inputRef.current?.click()} disabled={busy} aria-label="Upload a workspace logo">
        {busy ? <LoaderCircle size={19} className="animate-[spin_.9s_linear_infinite]"/> : <ImagePlus size={19}/>}<span>{busy ? 'Uploading' : 'Upload'}</span>
      </button>
    </div>
    <Input ref={inputRef} className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => void uploadLogo(event)} aria-label="Choose a PNG, JPG, or WebP logo" />
    <p className="workspace-avatar-picker__hint m-0 text-[11px] text-[#87938b]">PNG, JPG, or WebP · up to 2 MB</p>
    {error && <p className="workspace-avatar-picker__error m-0 text-xs leading-[1.45] text-[#a33b31]" role="alert">{error}</p>}
  </section>;
}
