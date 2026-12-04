'use client';
import Input from '@/app/components/ui/Input';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import ChoiceCard from '@/app/components/ui/ChoiceCard';
import Dialog from '@/app/components/ui/Dialog';
import Button from '@/app/components/ui/Button';
import ProductMediaPickerModal from '@/app/workspace/products/ProductMediaPickerModal';
import { workspaceButtonClass, workspaceButtonOutlineClass, workspaceContentClass, workspaceSectionKickerClass } from '@/app/workspace/workspaceStyles';
import { ArrowLeft, ArrowRight, FileDown, FilePlus2, FolderOpen, LoaderCircle, RefreshCw, Trash2, Upload, X } from 'lucide-react';

type DownloadFile = { id: string; asset_id: string | null; file_name: string; size_bytes: string; status: 'PENDING' | 'READY'; position: number };
type Product = { id: string; title: string; status: string; kind: string };
type DeliverySaveResponse = { delivery?: { mode?: DeliveryMode; externalUrl?: string | null }; productStatus?: string; error?: string };
type DeliveryMode = 'uploaded_files' | 'external_link';
export type DeliveryFormState = { mode: DeliveryMode; externalUrl: string; readyFileCount: number; loaded: boolean; busy: boolean };
type FilesPayload = { product?: Product; delivery?: { mode?: DeliveryMode; externalUrl?: string | null }; files?: DownloadFile[]; maxFiles?: number; maxFileBytes?: number; error?: string };
const ACCEPTED_FILES = '.pdf,.zip,.epub,.docx,.pptx,.xlsx,.mp3,.m4a,.wav,.ogg,.mp4,.mov,.webm,.png,.jpg,.jpeg,.webp,.gif';
const ACCEPTED_EXTENSIONS = new Set(ACCEPTED_FILES.split(','));
const MAX_FILES = 20;
const MAX_FILE_BYTES = 100 * 1024 * 1024;

export default function DigitalFileManager({ productId, embedded = false, onDeliveryChange }: { productId: string; embedded?: boolean; onDeliveryChange?: (state: DeliveryFormState) => void }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const replaceTargetRef = useRef<string | null>(null);
  const deliveryInitializedRef = useRef(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [files, setFiles] = useState<DownloadFile[]>([]);
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('uploaded_files');
  const [savedDeliveryMode, setSavedDeliveryMode] = useState<DeliveryMode>('uploaded_files');
  const [externalUrl, setExternalUrl] = useState('');
  const [savedExternalUrl, setSavedExternalUrl] = useState('');
  const [maxFiles, setMaxFiles] = useState(MAX_FILES);
  const [maxFileBytes, setMaxFileBytes] = useState(MAX_FILE_BYTES);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [activeFile, setActiveFile] = useState('');
  const [replaceFileId, setReplaceFileId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [publishAfterUpload, setPublishAfterUpload] = useState(false);
  const [contentAttested, setContentAttested] = useState(false);
  const [libraryPickerOpen, setLibraryPickerOpen] = useState(false);
  const [fileToRemove, setFileToRemove] = useState<DownloadFile | null>(null);

  function openLibraryPicker() {
    setLibraryPickerOpen(true);
  }

  async function attachSelectedLibraryAssets(idsToAttach?: string[]) {
    const targetIds = idsToAttach ?? [];
    const selected = targetIds.filter((id) => !files.some((file) => file.asset_id === id));
    if (!selected.length) return;
    setBusy(true); setError(''); setNotice('');
    let added = 0;
    let failure = '';
    try {
      if (files.length + selected.length > maxFiles) throw new Error(`This download can contain up to ${maxFiles} files.`);
      if (embedded) { setDeliveryMode('uploaded_files'); setExternalUrl(''); }
      else if (deliveryMode !== 'uploaded_files' || savedDeliveryMode !== 'uploaded_files') await persistDelivery('uploaded_files', '');
      for (const assetId of selected) {
        const response = await fetch(`/api/workspace/products/${productId}/files`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ assetId }) });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) { failure = result.error || 'Could not attach one of the selected files.'; break; }
        added += 1;
      }
      await loadFiles();
      if (!failure) { setLibraryPickerOpen(false); toast.success(`${added} ${added === 1 ? 'file added' : 'files added'} from Media Library.`); }
      else if (added) toast.warning(`${added} ${added === 1 ? 'file was' : 'files were'} added. ${failure}`);
      else toast.error(failure);
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : 'Could not attach the selected files.'); }
    finally { setBusy(false); }
  }

  const loadFiles = useCallback(async (signal?: AbortSignal) => {
    const response = await fetch(`/api/workspace/products/${productId}/files`, { cache: 'no-store', signal });
    const payload = await response.json().catch(() => ({})) as FilesPayload;
    if (response.status === 401) { router.replace('/login'); return; }
    if (!response.ok || !payload.product || payload.product.kind !== 'DOWNLOAD') throw new Error(payload.error || 'Digital product not found.');
    setProduct(payload.product);
    setFiles(payload.files ?? []);
    const currentMode = payload.delivery?.mode === 'external_link' ? 'external_link' : 'uploaded_files';
    const currentUrl = payload.delivery?.externalUrl ?? '';
    if (!embedded || !deliveryInitializedRef.current) {
      setDeliveryMode(currentMode);
      setExternalUrl(currentUrl);
    }
    setSavedDeliveryMode(currentMode); setSavedExternalUrl(currentUrl);
    deliveryInitializedRef.current = true;
    setMaxFiles(payload.maxFiles ?? MAX_FILES);
    setMaxFileBytes(payload.maxFileBytes ?? MAX_FILE_BYTES);
  }, [embedded, productId, router]);

  const readyCount = files.filter((file) => file.status === 'READY').length;
  const productIsPublished = product?.status === 'published';
  useEffect(() => {
    onDeliveryChange?.({ mode: deliveryMode, externalUrl, readyFileCount: readyCount, loaded: deliveryInitializedRef.current, busy });
  }, [deliveryMode, externalUrl, readyCount, busy, onDeliveryChange]);

  async function retryLoadFiles() {
    setLoading(true); setError('');
    try { await loadFiles(); }
    catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Could not load your files.'); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    void loadFiles(controller.signal).then(() => {
      if (active) {
        setPublishAfterUpload(!embedded && new URLSearchParams(window.location.search).get('publish') === '1');
        setLoading(false);
      }
    }).catch((loadError) => {
      if (active) { setError(loadError instanceof Error ? loadError.message : 'Could not load your files.'); setLoading(false); }
    });
    return () => { active = false; controller.abort(); };
  }, [loadFiles, embedded]);

  function hasConfiguredDelivery() {
    if (deliveryMode === 'uploaded_files') return savedDeliveryMode === 'uploaded_files' && readyCount > 0;
    return Boolean(externalUrl && product && deliveryMode === savedDeliveryMode && externalUrl === savedExternalUrl);
  }

  async function persistDelivery(mode: DeliveryMode, url: string) {
    const response = await fetch(`/api/workspace/products/${productId}/files`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deliveryMode: mode, externalUrl: mode === 'external_link' ? url : null }),
    });
    const result = await response.json().catch(() => ({})) as DeliverySaveResponse;
    if (!response.ok) throw new Error(result.error || 'Delivery settings could not be saved.');
    const savedMode = result.delivery?.mode ?? mode;
    const savedUrl = result.delivery?.externalUrl ?? '';
    setDeliveryMode(savedMode); setSavedDeliveryMode(savedMode);
    setExternalUrl(savedUrl); setSavedExternalUrl(savedUrl);
    if (result.productStatus) setProduct((current) => current ? { ...current, status: result.productStatus! } : current);
    return savedMode;
  }

  async function saveDelivery() {
    setBusy(true); setError(''); setNotice('');
    try {
      const savedMode = await persistDelivery(deliveryMode, externalUrl);
      toast.success(savedMode === 'external_link' ? 'External delivery link saved.' : 'Private file delivery selected.');
    } catch (saveError) { toast.error(saveError instanceof Error ? saveError.message : 'Delivery settings could not be saved.'); }
    finally { setBusy(false); }
  }

  async function publishOffer(deliveryReadyAfterUpload = false) {
    if (!hasConfiguredDelivery() && !(deliveryReadyAfterUpload && deliveryMode === 'uploaded_files')) return;
    if (!contentAttested) {
      toast.error('Confirm you have the right to sell this content before publishing.');
      return;
    }
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/workspace/products/${productId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'published', contentAttested }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) { if (response.status === 402 && result.code === 'PLAN_LIMIT') window.dispatchEvent(new Event('onselli:open-pricing')); throw new Error(result.error || 'Could not publish this download.'); }
      toast.success('Download published.'); router.push('/workspace/products'); router.refresh();
    } catch (publishError) { toast.error(publishError instanceof Error ? publishError.message : 'Could not publish this download.'); }
    finally { setBusy(false); }
  }

  function putFile(url: string, contentType: string, file: File) {
    return new Promise<void>((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open('PUT', url);
      request.setRequestHeader('Content-Type', contentType);
      request.upload.onprogress = (event) => { if (event.lengthComputable) setProgress(Math.round((event.loaded / event.total) * 100)); };
      request.onerror = () => reject(new Error('The browser could not reach file storage. Check your connection and confirm the R2 bucket CORS policy allows PUT requests from this app origin with the Content-Type header.'));
      request.onabort = () => reject(new Error('Upload was interrupted. You can retry the file.'));
      request.ontimeout = () => reject(new Error('The upload timed out before storage responded. Check your connection and R2 bucket availability, then try again.'));
      request.timeout = 120_000;
      request.onload = () => request.status >= 200 && request.status < 300 ? resolve() : reject(new Error(`Storage rejected the file (HTTP ${request.status}). Check the R2 bucket CORS policy and upload permissions.`));
      request.send(file);
    });
  }

  function openFilePicker(targetId: string | null = null) {
    replaceTargetRef.current = targetId;
    setReplaceFileId(targetId);
    if (inputRef.current) {
      inputRef.current.multiple = targetId === null;
      inputRef.current.click();
    }
  }

  async function uploadFiles(selected: File[], targetFileId: string | null = null) {
    if (!selected.length) return;
    if (targetFileId && selected.length > 1) { setError('Choose one file when replacing an existing file.'); return; }
    const readyCount = files.filter((file) => file.status === 'READY').length;
    const pendingCount = files.filter((file) => file.status === 'PENDING').length;
    if (!targetFileId && readyCount + pendingCount + selected.length > maxFiles) { setError(`This download can contain up to ${maxFiles} files.`); return; }
    const invalid = selected.find((file) => !ACCEPTED_EXTENSIONS.has(`.${file.name.split('.').pop()?.toLowerCase() ?? ''}`) || file.size < 1 || file.size > maxFileBytes);
    if (invalid) { setError(`${invalid.name} is not supported or exceeds the ${Math.round(maxFileBytes / 1024 / 1024)} MB limit.`); return; }

    setBusy(true); setError(''); setNotice('');
    if (embedded) { setDeliveryMode('uploaded_files'); setExternalUrl(''); }
    else if (deliveryMode === 'uploaded_files' && savedDeliveryMode !== 'uploaded_files') {
      try { await persistDelivery('uploaded_files', ''); }
      catch (saveError) {
        toast.error(saveError instanceof Error ? saveError.message : 'Private file delivery could not be saved.');
        setBusy(false);
        return;
      }
    }
    let completed = 0;
    let failed = false;
    for (const file of selected) {
      let pendingFileId: string | null = null;
      setActiveFile(file.name); setProgress(0);
      try {
        const initResponse = await fetch(`/api/workspace/products/${productId}/files`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileName: file.name, sizeBytes: file.size, ...(targetFileId ? { replaceFileId: targetFileId } : {}) }),
        });
        const init = await initResponse.json().catch(() => ({}));
        if (!initResponse.ok) throw new Error(init.error || 'Could not start the upload.');
        pendingFileId = init.fileId;
        await putFile(init.uploadUrl, init.contentType, file);
        const completeResponse = await fetch(`/api/workspace/products/${productId}/files/complete`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileId: init.fileId, ...(targetFileId ? { replaceFileId: targetFileId } : {}) }),
        });
        const completion = await completeResponse.json().catch(() => ({}));
        if (!completeResponse.ok) throw new Error(completion.error || 'Could not verify the uploaded file.');
        pendingFileId = null;
        completed += 1;
        if (completion.replacementCleanupPending) toast.warning(completion.error || 'New file is ready; remove the previous copy when storage is available.');
      } catch (uploadError) {
        if (pendingFileId) await fetch(`/api/workspace/products/${productId}/files`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileId: pendingFileId }) }).catch(() => undefined);
        failed = true;
        toast.error(uploadError instanceof Error ? uploadError.message : 'Upload failed. You can retry.');
        break;
      }
      targetFileId = null;
    }
    try { await loadFiles(); } catch { toast.error('Files uploaded, but the list could not refresh. Reload to check the current status.'); }
    setBusy(false); setProgress(null); setActiveFile(''); setReplaceFileId(null);
    if (completed && !failed) toast.success(`${completed === 1 ? 'File is' : `${completed} files are`} uploaded and private.`);
    if (publishAfterUpload && completed && !failed && deliveryMode === 'uploaded_files') await publishOffer(true);
    if (inputRef.current) inputRef.current.value = '';
  }

  async function removeFile(file: DownloadFile) {
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/workspace/products/${productId}/files`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileId: file.id }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not remove the file.');
      await loadFiles(); setFileToRemove(null); toast.success('File removed.');
    } catch (removeError) { toast.error(removeError instanceof Error ? removeError.message : 'Could not remove the file. Try again.'); }
    finally { setBusy(false); }
  }

  const fileSize = (bytes: number | string) => `${(Number(bytes) / (1024 * 1024)).toFixed(Number(bytes) < 1024 * 1024 ? 2 : 1)} MB`;

  return <section className={`${embedded ? 'w-full p-0' : `${workspaceContentClass} creator-dashboard__body`} [&_button:focus-visible]:outline-[3px_solid_rgba(56,201,133,.42)] [&_button:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-[3px_solid_rgba(56,201,133,.42)] [&_a:focus-visible]:outline-offset-2 [&_input:focus-visible]:outline-[3px_solid_rgba(56,201,133,.42)] [&_input:focus-visible]:outline-offset-2`}><div className={`mx-auto w-full ${embedded ? 'max-w-none p-0' : 'max-w-[880px]'}`}>
    {!embedded && <><Link href="/workspace/products" className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#111827] hover:underline"><ArrowLeft size={14}/> Back to products</Link>
    <div className="mt-6"><span className="text-[11px] font-bold uppercase tracking-[.12em] text-[#176644]">Digital download</span><h1 className="mt-2 mb-1.5 break-words text-[clamp(25px,2.4vw,32px)] font-semibold leading-[1.15] tracking-[-.04em] text-ink">{product ? `Files · ${product.title}` : 'Product files'}</h1><p className="mb-0 text-[15px] leading-[1.5] text-muted max-[640px]:text-sm">Choose the files or secure link buyers receive after payment.</p></div></>}
    {loading ? <p className="mt-7" role="status">Loading delivery details…</p> : !product ? <div className={`grid content-center justify-items-center gap-2 min-h-[230px] p-7 text-center text-[#111827] max-[560px]:min-h-[145px] max-[560px]:p-[18px] ${embedded ? "mt-4" : "mt-6"}`} role="alert"><p className="m-0 max-w-[520px] text-[#748178] text-[11px] leading-[1.5]">{error || 'Digital product not found.'}</p><button type="button" className={`${workspaceButtonClass} ${workspaceButtonOutlineClass} mt-1 min-h-[42px] gap-[7px] px-[15px]`} onClick={() => void retryLoadFiles()}><RefreshCw size={14}/> Try again</button></div> : <>
      <section className="mt-[22px] w-full max-w-none rounded-[15px] border border-[#dfe8e2] bg-white p-[clamp(18px,2.4vw,28px)] shadow-[0_2px_8px_rgba(24,42,30,.035)] max-[640px]:p-[17px]">
        <h2 className="mt-0 text-[18px] font-bold tracking-[-.02em] text-[#111827]">How buyers receive this product</h2>
        <div className="mt-[14px] flex flex-wrap gap-3" role="radiogroup" aria-label="Download delivery method">
          <ChoiceCard
            name="delivery-mode"
            value="uploaded_files"
            checked={deliveryMode === 'uploaded_files'}
            onChange={() => setDeliveryMode('uploaded_files')}
            label="Private files"
            className={`inline-flex min-h-12 items-center gap-2.5 rounded-[10px] border border-[#d8e1dc] bg-[var(--ui-color-surface)] px-4 text-sm font-semibold leading-[1.4] text-[#1b211e] transition-[border-color,background-color,box-shadow] duration-[160ms] hover:border-[#82988b] hover:bg-[#fbfcfb] focus-within:outline-[3px_solid_#cfe5d8] focus-within:outline-offset-2 [&_input[type=radio]]:h-[18px] [&_input[type=radio]]:w-[18px] [&_input[type=radio]]:flex-none [&_input[type=radio]]:m-0 [&_input[type=radio]]:accent-[var(--ui-color-display-strong)] [&_input[type=radio]]:cursor-pointer${deliveryMode === 'uploaded_files' ? ' border-[var(--ui-color-display-strong)] bg-[#f2f7f4] text-[#171d19] shadow-[inset_0_0_0_1px_var(--ui-color-display-strong)]' : ''}`}
          />
          <ChoiceCard
            name="delivery-mode"
            value="external_link"
            checked={deliveryMode === 'external_link'}
            onChange={() => setDeliveryMode('external_link')}
            label="External link"
            className={`inline-flex min-h-12 items-center gap-2.5 rounded-[10px] border border-[#d8e1dc] bg-[var(--ui-color-surface)] px-4 text-sm font-semibold leading-[1.4] text-[#1b211e] transition-[border-color,background-color,box-shadow] duration-[160ms] hover:border-[#82988b] hover:bg-[#fbfcfb] focus-within:outline-[3px_solid_#cfe5d8] focus-within:outline-offset-2 [&_input[type=radio]]:h-[18px] [&_input[type=radio]]:w-[18px] [&_input[type=radio]]:flex-none [&_input[type=radio]]:m-0 [&_input[type=radio]]:accent-[var(--ui-color-display-strong)] [&_input[type=radio]]:cursor-pointer${deliveryMode === 'external_link' ? ' border-[var(--ui-color-display-strong)] bg-[#f2f7f4] text-[#171d19] shadow-[inset_0_0_0_1px_var(--ui-color-display-strong)]' : ''}`}
          />
        </div>
        {deliveryMode === 'external_link' ? <div className="mt-[18px]">
          <div className="mt-[17px] grid gap-[7px]"><label className="text-sm font-semibold text-ink-secondary" htmlFor="external-download-url">Redirect URL</label><Input className="min-h-[46px] w-full rounded-[10px] border border-border bg-white px-3 text-sm text-ink outline-none focus:border-brand focus:ring-[3px] focus:ring-brand/15" id="external-download-url" type="url" inputMode="url" autoComplete="url" value={externalUrl} onChange={(event) => setExternalUrl(event.target.value)} placeholder="https://example.com/your-download" maxLength={2048}/><small className="text-xs leading-[1.5] text-muted">Buyers are redirected to this URL after purchase. Use a secure HTTPS address.</small></div>
          <p className="rounded-[10px] bg-[#eff6f1] px-[15px] py-[13px] text-[11px] leading-[1.6] text-[#586a5f]">Buyers will see this link in their library after payment is confirmed. Onselli does not host or protect content at the destination, and changing this link here cannot revoke access they already have there.</p>
          {!embedded && <button className={`${workspaceButtonClass} mt-3 bg-[#014733] text-white hover:bg-[#b4ffd3] hover:text-[#042218]`} type="button" onClick={() => void saveDelivery()} disabled={busy || !externalUrl.trim()}>{busy ? 'Saving…' : 'Save external link'}</button>}
          {error && <p className="rounded-[9px] bg-[#fff0ef] px-[13px] py-[11px] text-xs text-[#a1261e] mt-[15px]" role="alert">{error}</p>}
          {notice && <p className="rounded-[10px] bg-[#eff6f1] px-[15px] py-[13px] text-[11px] leading-[1.6] text-[#586a5f] mt-[15px]" role="status">{notice}</p>}
          {files.length > 0 && <p className="rounded-[10px] bg-[#eff6f1] px-[15px] py-[13px] text-[11px] leading-[1.6] text-[#586a5f] mt-3">Your private files remain saved but will not be delivered while external-link mode is active.</p>}
        </div> : <>
        <p className="my-3 mb-[26px] rounded-[10px] bg-[#eff6f1] px-[15px] py-[13px] text-[11px] leading-[1.6] text-[#586a5f] max-[700px]:mb-5">Files stay in private storage. Buyers with a paid order and active access receive a short-lived download link.</p>
        {!embedded && savedDeliveryMode !== 'uploaded_files' && (
          <Button className="mt-3" type="button" onClick={() => void saveDelivery()} disabled={busy}>
            {busy ? 'Saving…' : 'Save private file delivery'}
          </Button>
        )}
        <div className="m-0 flex flex-wrap items-center justify-between gap-[18px] max-[700px]:items-start">
          <div className="min-w-0 flex-[1_1_360px]"><h2 className="m-0 text-[18px]">Buyer files <span className={workspaceSectionKickerClass}>{readyCount} of {maxFiles} ready</span></h2><p className="mt-[6px] mb-0">Up to {maxFiles} files, {Math.round(maxFileBytes / 1024 / 1024)} MB each. PDF, ZIP, EPUB, Office documents, audio and images.</p></div>
          <button className={`${workspaceButtonClass} flex-none bg-[#014733] text-white hover:bg-[#b4ffd3] hover:text-[#042218]`} type="button" onClick={() => void openLibraryPicker()} disabled={busy || files.length >= maxFiles}><FilePlus2 size={15}/> Add files</button>
        </div>
        <Input ref={inputRef} type="file" multiple={!replaceFileId} accept={ACCEPTED_FILES} onChange={(event) => { const selected = Array.from(event.target.files ?? []); event.target.value = ''; void uploadFiles(selected, replaceTargetRef.current); }} hidden />
        {files.length ? <div className="mt-[18px] grid gap-0 overflow-hidden rounded-[11px] border border-[#e1e9e3]">{files.map((file) => <article className="flex min-h-[68px] flex-wrap items-center gap-3 border-b border-[#e8eee9] bg-white px-[14px] py-3 last:border-b-0 max-[640px]:items-start" key={file.id}>
          <FileDown size={18} aria-hidden="true"/><div className="min-w-0 flex-1"><strong className="block [overflow-wrap:anywhere]">{file.file_name}</strong><small className="mt-1 block text-xs leading-[1.4] text-[#68776e]">{fileSize(file.size_bytes)} · {file.status === 'READY' ? 'Ready for buyers' : 'Upload incomplete'}</small></div>
          {file.status === 'READY' && <Button variant="secondary" size="sm" type="button" disabled={busy} onClick={() => openFilePicker(file.id)} aria-label={`Replace ${file.file_name}`}><RefreshCw size={14}/> Replace</Button>}
          <Button variant={file.status === 'READY' ? 'danger' : 'secondary'} size="sm" type="button" disabled={busy} onClick={() => setFileToRemove(file)} aria-label={`Remove ${file.status === 'READY' ? '' : 'incomplete '}${file.file_name}`}><Trash2 size={14}/> Remove</Button>
        </article>)}</div> : <div className="mt-5 rounded-[11px] border border-dashed border-[#cbd9d0] bg-[#fafcfb] px-[18px] py-6 text-center"><h3 className="mb-2 mt-0 text-base">No files added</h3><p className="mx-auto mb-[18px] mt-0 max-w-[420px] text-sm leading-[1.7] text-muted">Add at least one file before publishing. Buyers get every ready file in their library after payment is confirmed.</p><button className={`${workspaceButtonClass} ${workspaceButtonOutlineClass}`} type="button" onClick={() => void openLibraryPicker()} disabled={busy}><Upload size={15}/> Choose files</button></div>}
        {busy && activeFile && <div className="mt-4" aria-live="polite"><p className="mb-[7px]"><LoaderCircle size={14} className="animate-spin"/> Uploading {activeFile}{progress !== null ? ` · ${progress}%` : '…'}</p><progress value={progress ?? 0} max={100} className="w-full" /></div>}
        {error && <p className="rounded-[9px] bg-[#fff0ef] px-[13px] py-[11px] text-xs text-[#a1261e] mt-[15px]" role="alert">{error}</p>}
        {notice && <p className="rounded-[10px] bg-[#eff6f1] px-[15px] py-[13px] text-[11px] leading-[1.6] text-[#586a5f] mt-[15px]" role="status">{notice}</p>}
        {productIsPublished && <p className="rounded-[10px] bg-[#eff6f1] px-[15px] py-[13px] text-[11px] leading-[1.6] text-[#586a5f] mt-4">Your sales page is live. New buyers receive these files after payment confirmation. Removing a file also removes it from future downloads by existing buyers.</p>}
        </>}
      </section>
      {!productIsPublished && !embedded && (
        <section className="mt-4 w-full max-w-none rounded-[15px] border border-[#dfe8e2] bg-white p-[clamp(18px,2.4vw,28px)] shadow-[0_2px_8px_rgba(24,42,30,.035)] max-[640px]:p-[17px]">
          <h2 className="mt-0 text-[18px] font-bold tracking-[-.02em] text-[#111827]">Publish readiness</h2>
          <p className="text-sm leading-[1.55]">
            {deliveryMode === 'external_link'
              ? externalUrl
                ? hasConfiguredDelivery()
                  ? 'External delivery link is saved.'
                  : 'Save the external link before publishing.'
                : 'Add a valid HTTPS link before publishing.'
              : readyCount > 0
                ? `${readyCount} ${readyCount === 1 ? 'file is' : 'files are'} ready for delivery.`
                : 'Add at least one verified file to publish this download.'}
          </p>
          {deliveryMode === 'uploaded_files' && (
            <label className="my-[14px] mb-[18px] flex cursor-pointer items-start gap-[10px] rounded-[10px] border border-[#e1e9e3] bg-[#f8faf8] px-[14px] py-3 text-sm font-[550] leading-[1.45] text-[#35463c] [&>input]:mx-0 [&>input]:mt-px [&>input]:mb-0 [&>input]:h-[17px] [&>input]:w-[17px] [&>input]:flex-none [&>input]:accent-[#07573d]">
              <Input
                type="checkbox"
                checked={publishAfterUpload}
                onChange={(event) => setPublishAfterUpload(event.target.checked)}
              />
              Publish automatically after an upload is verified
            </label>
          )}
          <label className="my-[14px] mb-[18px] flex cursor-pointer items-start gap-[10px] rounded-[10px] border border-[#e1e9e3] bg-[#f8faf8] px-[14px] py-3 text-sm font-[550] leading-[1.45] text-[#35463c] [&>input]:mx-0 [&>input]:mt-px [&>input]:mb-0 [&>input]:h-[17px] [&>input]:w-[17px] [&>input]:flex-none [&>input]:accent-[#07573d]">
            <Input
              type="checkbox"
              required
              checked={contentAttested}
              onChange={(event) => setContentAttested(event.target.checked)}
            />
            <span>
              I confirm I own or have permission to sell this content, and it follows Onselli’s{' '}
              <a href="/legal/terms" target="_blank" rel="noreferrer">content rules</a>.
            </span>
          </label>
          <button
            className={`${workspaceButtonClass} bg-[#014733] text-white hover:bg-[#b4ffd3] hover:text-[#042218]`}
            type="button"
            onClick={() => void publishOffer()}
            disabled={busy || !hasConfiguredDelivery() || !contentAttested}
          >
            {busy ? 'Publishing…' : 'Publish download'} <ArrowRight size={15} />
          </button>
        </section>
      )}
      <ProductMediaPickerModal
        open={libraryPickerOpen}
        onOpenChange={setLibraryPickerOpen}
        alreadyAddedAssetIds={files.map((file) => file.asset_id).filter(Boolean) as string[]}
        maxFiles={maxFiles}
        maxFileBytes={maxFileBytes}
        acceptedFileTypes={ACCEPTED_FILES}
        busy={busy}
        onUploadFromComputer={(uploadedFiles) => {
          void uploadFiles(uploadedFiles);
        }}
        onAttachSelected={async (selectedIds) => {
          await attachSelectedLibraryAssets(selectedIds);
        }}
      />
      <Dialog open={Boolean(fileToRemove)} onOpenChange={(open) => { if (!open) setFileToRemove(null); }} title="Remove product file" describedBy="product-file-remove-description" className="!w-[min(calc(100%_-_32px),500px)] !rounded-[20px] !p-[30px] max-[600px]:!rounded-[18px] max-[600px]:!px-5 max-[600px]:!py-6" overlayClassName="!z-40 !bg-[rgba(13,27,21,.34)] !p-6 max-[600px]:!p-3">
        <button type="button" className="absolute top-[14px] right-[14px] z-10 grid size-9 cursor-pointer place-items-center rounded-lg bg-[#f4f5f4] p-0 text-[#111827] hover:bg-[#e9ecea] hover:text-[#17191a] disabled:cursor-not-allowed" aria-label="Close" onClick={() => setFileToRemove(null)}><X size={18}/></button>
        <div className="grid pr-[30px] [&_h2]:m-0 [&_h2]:text-[23px] [&_h2]:font-[650] [&_h2]:leading-[1.25] [&_h2]:tracking-[-.035em] [&_h2]:text-[#17191a] [&_p]:mt-[10px] [&_p]:mb-0 [&_p]:text-sm [&_p]:leading-[1.6] [&_p]:[overflow-wrap:anywhere] [&_p]:text-[#606a64] [&_strong]:text-[#17191a]"><h2>Remove this file?</h2><p id="product-file-remove-description"><strong>{fileToRemove?.file_name}</strong> will be removed from this product’s buyer delivery. The upload will remain in your Media Library.</p></div>
        <footer className="mt-[22px] flex justify-end gap-[10px] border-t border-[#edf0ee] pt-[14px]"><Button variant="secondary" onClick={() => setFileToRemove(null)} disabled={busy}>Cancel</Button><Button variant="danger" onClick={() => fileToRemove && void removeFile(fileToRemove)} disabled={busy}>{busy ? 'Removing…' : <><Trash2 size={15}/> Remove file</>}</Button></footer>
      </Dialog>
    </>}
  </div></section>;
}
