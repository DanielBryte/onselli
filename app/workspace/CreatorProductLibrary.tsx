'use client';

import WorkspaceSelect from '@/app/components/ui/WorkspaceSelect';
import Input from '@/app/components/ui/Input';
import SearchInput from '@/app/components/ui/SearchInput';
import Dialog from '@/app/components/ui/Dialog';
import Button from '@/app/components/ui/Button';
import Badge from '@/app/components/ui/Badge';
import EmptyState from '@/app/components/ui/EmptyState';
import DropdownMenu from '@/app/components/ui/DropdownMenu';

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ChangeEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Archive, Copy, Download, Eye, Folder, FolderPlus, GraduationCap, Link2, MoreVertical, Package, PackageOpen, Pencil, Plus, RefreshCw, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import ProductCreateFlow, { type OfferType } from './ProductCreateFlow';
import { WorkspaceDataLoading } from './WorkspaceLoading';
import { useCreatorWorkspaceIdentity } from './CreatorWorkspaceIdentity';
import { mediaCardMenuClass, mediaFolderMenuClass, mediaFolderMenuRootClass, workspaceButtonClass, workspaceButtonOutlineClass, workspaceContentClass } from './workspaceStyles';

type Product = { id: string; title: string; slug: string; type: string; status: 'draft' | 'published' | 'archived'; currency: string; priceMinor: string; updatedAt: string; salesCount: number; revenueMinor: string; coverUrl?: string | null };
type Summary = { total: number; published: number; drafts: number; archived: number; revenueByCurrency: { currency: string; amountMinor: string }[]; salesCount: number };
type Filter = 'all' | 'published' | 'draft' | 'archived';
type MediaFolder = { id: string; name: string; count: number; isDefault?: boolean };

const typeDetails: Record<string, { label: string; icon: typeof Package }> = {
  course: { label: 'Course', icon: GraduationCap },
  download: { label: 'Digital download', icon: Download },
  payment_link: { label: 'Payment link', icon: Link2 },
  bundle: { label: 'Bundle', icon: Package },
};
const creationFormats = [
  { id: 'download', label: 'Digital download', detail: 'Deliver files or a private download link.', icon: Download },
  { id: 'course', label: 'Online course', detail: 'Teach with lessons and guided content.', icon: GraduationCap },
  { id: 'payment_link', label: 'Payment link', detail: 'Collect a fixed or customer-chosen amount.', icon: Link2 },
  { id: 'bundle', label: 'Bundle', detail: 'Combine published courses and downloads.', icon: PackageOpen },
];
const formatMoney = (minor: string | number, currency: string) => new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(minor) / 100);
const formatDate = (value: string) => new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
const fileTypeLabel = (contentType: string) => {
  const labels: Record<string, string> = { 'image/png': 'PNG image', 'image/jpeg': 'JPEG image', 'image/webp': 'WebP image', 'image/gif': 'GIF image', 'audio/mpeg': 'MP3 audio', 'audio/mp4': 'M4A audio', 'video/mp4': 'MP4 video', 'video/quicktime': 'MOV video', 'video/webm': 'WebM video', 'application/pdf': 'PDF document', 'application/zip': 'ZIP archive', 'application/epub+zip': 'EPUB document' };
  if (labels[contentType]) return labels[contentType];
  if (contentType.startsWith('image/')) return `${contentType.slice(6).toUpperCase()} image`;
  if (contentType.startsWith('audio/')) return `${contentType.slice(6).toUpperCase()} audio`;
  if (contentType.startsWith('video/')) return `${contentType.slice(6).toUpperCase()} video`;
  if (contentType.includes('wordprocessingml')) return 'DOCX document';
  if (contentType.includes('presentationml')) return 'PPTX document';
  if (contentType.includes('spreadsheetml')) return 'XLSX document';
  return contentType.split('/').pop()?.toUpperCase() || 'File';
};

export default function CreatorProductLibrary({ mediaOnly = false }: { mediaOnly?: boolean }) {
  const router = useRouter();
  const { workspaceSlug: identityWorkspaceSlug } = useCreatorWorkspaceIdentity();
  const [products, setProducts] = useState<Product[]>([]);
  const [mediaAssets, setMediaAssets] = useState<(Product & { folderId: string; contentType: string; sizeBytes: string })[]>([]);
  const [summary, setSummary] = useState<Summary>({ total: 0, published: 0, drafts: 0, archived: 0, revenueByCurrency: [], salesCount: 0 });
  const [workspaceSlug, setWorkspaceSlug] = useState(identityWorkspaceSlug);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [currencyFilter, setCurrencyFilter] = useState<'all' | 'NGN' | 'USD'>('all');
  const [statusFilter, setStatusFilter] = useState<Filter>('all');
  const [mediaKind, setMediaKind] = useState<'all' | 'audio' | 'image' | 'video' | 'documents'>('all');
  const [mediaFolders, setMediaFolders] = useState<MediaFolder[]>([]);
  // The library opens at the root so the default Uploads folder is always
  // visible (including when it contains zero files). New uploads still fall
  // back to this folder unless the creator explicitly chooses another one.
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [folderName, setFolderName] = useState('');
  const [folderDialogOpen, setFolderDialogOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<string[]>([]);
  const [moveDialogOpen, setMoveDialogOpen] = useState(false);
  const [moveDestinationId, setMoveDestinationId] = useState('');
  const [renameTarget, setRenameTarget] = useState<{ id: string; name: string; kind: 'asset' | 'folder' } | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string; kind: 'asset' | 'folder' } | null>(null);
  const [productDeleteTarget, setProductDeleteTarget] = useState<Product | null>(null);
  const [sort, setSort] = useState('updated');
  const [busyId, setBusyId] = useState('');
  const [directUpload, setDirectUpload] = useState<{ name: string; percent: number | null; stage: 'preparing' | 'uploading' | 'verifying'; index: number; total: number } | null>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const [selectedType, setSelectedType] = useState<OfferType | null>(null);
  const requestVersion = useRef(0);
  const activeRequest = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    activeRequest.current?.abort();
    const requestId = ++requestVersion.current;
    const diagnosticId = `product-list-${requestId}`;
    setLoading(true); setError('');
    let finalError = '';
    for (let attempt = 0; attempt < 2 && requestId === requestVersion.current; attempt += 1) {
      const controller = new AbortController();
      activeRequest.current = controller;
      let timedOut = false;
      const timeoutId = window.setTimeout(() => { timedOut = true; controller.abort(); }, 18_000);
      try {
        const response = await fetch('/api/workspace/products', { cache: 'no-store', signal: controller.signal, headers: { 'x-request-id': `${diagnosticId}-${attempt + 1}` } });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          finalError = payload.error || 'Your products could not be loaded.';
          if (response.status < 500) break;
          continue;
        }
        if (!Array.isArray(payload.products)) { finalError = 'The products response was incomplete. Please try again.'; continue; }
        if (requestId === requestVersion.current) {
          setProducts(payload.products); setSummary(payload.summary ?? { total: 0, published: 0, drafts: 0, archived: 0, revenueByCurrency: [], salesCount: 0 }); setWorkspaceSlug(payload.workspaceSlug || identityWorkspaceSlug); setHasLoaded(true); setLoading(false);
        }
        return;
      } catch (cause) {
        if (controller.signal.aborted && !timedOut) return;
        finalError = timedOut ? 'Products are taking longer than expected. Please try again.' : cause instanceof Error ? cause.message : 'Your products could not be loaded.';
      } finally {
        window.clearTimeout(timeoutId);
        if (activeRequest.current === controller) activeRequest.current = null;
      }
      if (attempt === 0) await new Promise((resolve) => window.setTimeout(resolve, 650));
    }
    if (requestId === requestVersion.current) setError(finalError || `We couldn’t load your products. Reference: ${diagnosticId}.`);
    if (requestId === requestVersion.current) setLoading(false);
  }, [identityWorkspaceSlug]);
  useEffect(() => { if (mediaOnly) return; void load(); return () => { requestVersion.current += 1; activeRequest.current?.abort(); }; }, [load, mediaOnly]);
  useEffect(() => { setWorkspaceSlug(identityWorkspaceSlug); }, [identityWorkspaceSlug]);
  useEffect(() => {
    if (!mediaOnly) return;
    const controller = new AbortController();
    void fetch('/api/workspace/media', { cache: 'no-store', signal: controller.signal })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.error || 'Could not load media files.');
        setMediaFolders(payload.folders || []);
        setMediaAssets((payload.assets || []).map((asset: { id: string; name: string; contentType: string; sizeBytes: string; createdAt: string; previewUrl: string | null; folderId: string }) => ({
          id: asset.id, title: asset.name, slug: asset.id, type: 'media_asset', status: 'draft', currency: 'NGN', priceMinor: '0', updatedAt: asset.createdAt, salesCount: 0, revenueMinor: '0', coverUrl: asset.previewUrl, folderId: asset.folderId, contentType: asset.contentType, sizeBytes: asset.sizeBytes,
        })));
        setHasLoaded(true); setLoading(false); setError('');
      }).catch((cause) => { if (!controller.signal.aborted) { setError(cause instanceof Error ? cause.message : 'Could not load media files.'); setHasLoaded(false); setLoading(false); } });
    return () => controller.abort();
  }, [mediaOnly]);

  useEffect(() => {
    if (!mediaOnly || !hasLoaded || !error) return;
    toast.error(error);
    setError('');
  }, [error, hasLoaded, mediaOnly]);
  useEffect(() => {
    if (mediaOnly) return;
    const requested = new URLSearchParams(window.location.search).get('kind');
    if (requested === 'course' || requested === 'download' || requested === 'payment_link' || requested === 'bundle') setSelectedType(requested);
  }, [mediaOnly]);
  useEffect(() => {
    if (mediaOnly && (sort === 'sales' || sort === 'revenue')) setSort('updated');
  }, [mediaOnly, sort]);
  useEffect(() => {
    if (!mediaOnly) return;
    const closeMenusOnOutsideClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const clickedMenu = target?.closest<HTMLDetailsElement>('.media-library__card-menu, .media-library__folder-menu');
      const clickedSummary = target?.closest('summary');
      document.querySelectorAll<HTMLDetailsElement>('.media-library__card-menu[open], .media-library__folder-menu[open]').forEach((menu) => {
        if (menu !== clickedMenu || !clickedSummary) menu.open = false;
      });
    };
    const closeMenusOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      document.querySelectorAll<HTMLDetailsElement>('.media-library__card-menu[open], .media-library__folder-menu[open]').forEach((menu) => {
        menu.open = false;
        menu.querySelector<HTMLElement>('summary')?.focus();
      });
    };
    document.addEventListener('click', closeMenusOnOutsideClick);
    document.addEventListener('keydown', closeMenusOnEscape);
    return () => {
      document.removeEventListener('click', closeMenusOnOutsideClick);
      document.removeEventListener('keydown', closeMenusOnEscape);
    };
  }, [mediaOnly]);

  function startCreation(type: OfferType) {
    // Media Library uploads never open the product editor. The empty-state
    // action uses this same handler, so it must follow the direct uploader too.
    if (mediaOnly && type === 'download') {
      uploadInputRef.current?.click();
      return;
    }
    setSelectedType(type);
    if (!mediaOnly) router.push(`/workspace/products?kind=${type}`, { scroll: false });
  }

  async function uploadMediaFiles(files: File[]) {
    if (!files.length) return;
    setError(''); setDirectUpload({ name: files[0]!.name, percent: null, stage: 'preparing', index: 1, total: files.length });
    let pendingAssetId: string | null = null;
    let retryFromIndex = 0;
    try {
      for (const [fileIndex, file] of files.entries()) {
        retryFromIndex = fileIndex;
        setDirectUpload({ name: file.name, percent: null, stage: 'preparing', index: fileIndex + 1, total: files.length });
        const initResponse = await fetch('/api/workspace/media', { method: 'POST', signal: AbortSignal.timeout(30_000), headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileName: file.name, sizeBytes: file.size, folderId: activeFolderId ?? undefined }) });
        const init = await initResponse.json().catch(() => ({}));
        if (!initResponse.ok) throw new Error(init.error || `Could not prepare ${file.name}.`);
        pendingAssetId = init.assetId;
        await new Promise<void>((resolve, reject) => {
          const request = new XMLHttpRequest(); request.open('PUT', init.uploadUrl); request.setRequestHeader('Content-Type', init.contentType);
          request.timeout = 120_000;
          request.upload.onloadstart = () => setDirectUpload({ name: file.name, percent: 0, stage: 'uploading', index: fileIndex + 1, total: files.length });
          request.upload.onprogress = (event) => setDirectUpload({ name: file.name, percent: event.lengthComputable ? Math.round((event.loaded / event.total) * 100) : null, stage: 'uploading', index: fileIndex + 1, total: files.length });
          request.onerror = () => reject(new Error('The browser could not reach file storage. Check your connection and confirm the R2 bucket CORS policy allows PUT requests from this app origin with the Content-Type header.'));
          request.ontimeout = () => reject(new Error('The upload timed out before storage responded. Check your connection and R2 bucket availability, then try again.'));
          request.onload = () => request.status >= 200 && request.status < 300 ? resolve() : reject(new Error(`Storage rejected ${file.name} (HTTP ${request.status}). Check the R2 bucket CORS policy and upload permissions.`));
          request.send(file);
        });
        setDirectUpload({ name: file.name, percent: 100, stage: 'verifying', index: fileIndex + 1, total: files.length });
        const completeResponse = await fetch(`/api/workspace/media/${encodeURIComponent(init.assetId)}`, { method: 'POST', signal: AbortSignal.timeout(30_000) });
        const complete = await completeResponse.json().catch(() => ({}));
        if (!completeResponse.ok) throw new Error(complete.error || `Could not verify ${file.name}.`);
        pendingAssetId = null;
      }
      setDirectUpload(null); toast.success(`${files.length === 1 ? 'File' : `${files.length} files`} uploaded to your Media Library.`);
      const response = await fetch('/api/workspace/media', { cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'The library could not be refreshed.');
      setMediaFolders(payload.folders || []);
      setMediaAssets((payload.assets || []).map((asset: { id: string; name: string; contentType: string; sizeBytes: string; createdAt: string; previewUrl: string | null; folderId: string }) => ({ id: asset.id, title: asset.name, slug: asset.id, type: 'media_asset', status: 'draft', currency: 'NGN', priceMinor: '0', updatedAt: asset.createdAt, salesCount: 0, revenueMinor: '0', coverUrl: asset.previewUrl, folderId: asset.folderId, contentType: asset.contentType, sizeBytes: asset.sizeBytes })));
    } catch (cause) {
      if (pendingAssetId) await fetch(`/api/workspace/media/${encodeURIComponent(pendingAssetId)}`, { method: 'DELETE' }).catch(() => undefined);
      setDirectUpload(null);
      toast.error(cause instanceof Error ? cause.message : 'The media upload failed.', { action: { label: 'Try again', onClick: () => void uploadMediaFiles(files.slice(retryFromIndex)) } });
      const response = await fetch('/api/workspace/media', { cache: 'no-store' }).catch(() => null);
      if (response?.ok) {
        const payload = await response.json().catch(() => ({}));
        setMediaFolders(payload.folders || []);
        setMediaAssets((payload.assets || []).map((asset: { id: string; name: string; contentType: string; sizeBytes: string; createdAt: string; previewUrl: string | null; folderId: string }) => ({ id: asset.id, title: asset.name, slug: asset.id, type: 'media_asset', status: 'draft', currency: 'NGN', priceMinor: '0', updatedAt: asset.createdAt, salesCount: 0, revenueMinor: '0', coverUrl: asset.previewUrl, folderId: asset.folderId, contentType: asset.contentType, sizeBytes: asset.sizeBytes })));
      }
    }
  }

  function handleMediaUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []); event.target.value = ''; void uploadMediaFiles(files);
  }
  function openFolderDialog() {
    setFolderName('Untitled folder');
    setFolderDialogOpen(true);
  }
  function cancelCreation() {
    setSelectedType(null);
    if (!mediaOnly) router.replace('/workspace/products', { scroll: false });
    void load();
  }

  async function createMediaFolder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = folderName.trim();
    if (!name) return;
    const response = await fetch('/api/workspace/media', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'create_folder', name }) });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) { toast.error(payload.error || 'Could not create folder.'); return; }
    setMediaFolders((current) => [...current, { ...payload.folder, count: 0 }]);
    setFolderName('');
    setFolderDialogOpen(false);
    setActiveFolderId(payload.folder.id);
    toast.success('Folder created.');
  }

  function toggleMediaSelection(id: string) {
    setSelectedMedia((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  async function moveSelectedMedia(folderId: string) {
    const response = await fetch('/api/workspace/media', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'move', assetIds: selectedMedia, folderId }) });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) { toast.error(payload.error || 'Could not move files.'); return; }
    setMediaAssets((current) => current.map((asset) => selectedMedia.includes(asset.id) ? { ...asset, folderId } : asset));
    setMediaFolders((current) => current.map((folder) => ({ ...folder, count: mediaAssets.filter((asset) => asset.folderId === folder.id && !selectedMedia.includes(asset.id)).length + (folder.id === folderId ? selectedMedia.length : 0) })));
    setSelectedMedia([]);
    setMoveDialogOpen(false);
    setMoveDestinationId('');
    const movedCount = Number(payload.moved ?? selectedMedia.length);
    toast.success(`${movedCount} ${movedCount === 1 ? 'file' : 'files'} moved.`);
  }

  function selectMediaKind(kind: typeof mediaKind) {
    setMediaKind(kind);
    if (kind === 'all') setActiveFolderId(null);
  }

  function beginRename(target: { id: string; name: string; kind: 'asset' | 'folder' }) {
    setRenameTarget(target);
    setRenameValue(target.name);
  }

  async function saveRename(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = renameValue.trim();
    if (!renameTarget || !value) return;
    const response = await fetch(renameTarget.kind === 'asset' ? `/api/workspace/media/${encodeURIComponent(renameTarget.id)}` : '/api/workspace/media', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(renameTarget.kind === 'asset' ? { name: value } : { action: 'rename_folder', folderId: renameTarget.id, name: value }) });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) { toast.error(payload.error || 'Could not rename item.'); return; }
    if (renameTarget.kind === 'asset') setMediaAssets((current) => current.map((asset) => asset.id === renameTarget.id ? { ...asset, title: value } : asset));
    else setMediaFolders((current) => current.map((folder) => folder.id === renameTarget.id ? { ...folder, name: value } : folder));
    setRenameTarget(null);
    toast.success(`${renameTarget.kind === 'folder' ? 'Folder' : 'File'} renamed.`);
  }

  async function deleteMediaAsset(id: string) {
    const response = await fetch(`/api/workspace/media/${encodeURIComponent(id)}`, { method: 'DELETE' });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) { toast.error(payload.error || 'Could not delete file.'); return; }
    setMediaAssets((current) => current.filter((asset) => asset.id !== id));
    setMediaFolders((current) => current.map((folder) => folder.id === (mediaAssets.find((asset) => asset.id === id)?.folderId) ? { ...folder, count: Math.max(0, folder.count - 1) } : folder));
    setSelectedMedia((current) => current.filter((item) => item !== id));
    toast.success('File deleted.');
  }

  async function deleteMediaFolder(id: string) {
    const response = await fetch('/api/workspace/media', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'delete_folder', folderId: id }) });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) { toast.error(payload.error || 'Could not delete folder.'); return; }
    setMediaAssets((current) => current.map((asset) => asset.folderId === id ? { ...asset, folderId: payload.movedTo } : asset));
    setMediaFolders((current) => current.filter((folder) => folder.id !== id).map((folder) => folder.id === payload.movedTo ? { ...folder, count: folder.count + (mediaFolders.find((item) => item.id === id)?.count ?? 0) } : folder));
    if (activeFolderId === id) setActiveFolderId(null);
    toast.success('Folder deleted. Its files were moved to Uploads.');
  }

  async function confirmMediaDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    if (target.kind === 'asset') await deleteMediaAsset(target.id);
    else await deleteMediaFolder(target.id);
  }


  const listed = useMemo(() => {
    const search = query.trim().toLowerCase();
    return products.filter((product) => (!mediaOnly || product.type === 'download') && (statusFilter === 'all' || product.status === statusFilter) && (typeFilter === 'all' || product.type === typeFilter) && (currencyFilter === 'all' || product.currency === currencyFilter) && (!search || product.title.toLowerCase().includes(search) || product.slug.toLowerCase().includes(search)))
      .sort((a, b) => sort === 'name' ? a.title.localeCompare(b.title) : sort === 'sales' ? b.salesCount - a.salesCount : sort === 'revenue' ? (currencyFilter === 'all' && a.currency !== b.currency ? a.currency.localeCompare(b.currency) : BigInt(b.revenueMinor) > BigInt(a.revenueMinor) ? 1 : BigInt(b.revenueMinor) < BigInt(a.revenueMinor) ? -1 : 0) : new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [products, mediaOnly, query, statusFilter, typeFilter, currencyFilter, sort]);
  const mediaListed = mediaAssets.filter((asset) => mediaKind === 'all' || (mediaKind === 'image' ? asset.contentType.startsWith('image/') : mediaKind === 'audio' ? asset.contentType.startsWith('audio/') : mediaKind === 'video' ? asset.contentType.startsWith('video/') : !asset.contentType.startsWith('image/') && !asset.contentType.startsWith('audio/') && !asset.contentType.startsWith('video/'))).filter((asset) => !activeFolderId || asset.folderId === activeFolderId).filter((asset) => !query.trim() || asset.title.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => sort === 'name' ? a.title.localeCompare(b.title) : new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  const mediaAssetName = (product: Product) => product.title;
  const activeFolderName = mediaFolders.find((folder) => folder.id === activeFolderId)?.name;

  if (selectedType) return <ProductCreateFlow type={selectedType} onCancel={cancelCreation}/>;

  async function changeStatus(product: Product, status: Product['status']) {
    setBusyId(product.id); setError('');
    try {
      const response = await fetch(`/api/workspace/products/${encodeURIComponent(product.id)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Product status could not be updated.');
      toast.success(status === 'archived' ? `${product.title} archived.` : status === 'published' ? `${product.title} is live.` : `${product.title} moved to drafts.`);
      await load();
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : 'Product status could not be updated.'); }
    finally { setBusyId(''); }
  }

  async function deleteDraftProduct() {
    if (!productDeleteTarget || busyId) return;
    const target = productDeleteTarget;
    setBusyId(target.id);
    try {
      const response = await fetch(`/api/workspace/products/${encodeURIComponent(target.id)}`, { method: 'DELETE' });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Draft could not be deleted.');
      setProductDeleteTarget(null);
      toast.success(payload.cleanupPending ? 'Draft deleted. Some uploaded media may need provider cleanup.' : 'Draft deleted.');
      await load();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Draft could not be deleted.');
    } finally {
      setBusyId('');
    }
  }

  async function copyLink(product: Product) {
    try { await navigator.clipboard.writeText(`${window.location.origin}/c/${workspaceSlug}/${product.slug}`); toast.success('Product link copied.'); }
    catch { toast.error('Could not copy the link. Open the product page and copy its address.'); }
  }

  const title = mediaOnly ? 'Media library' : 'Products';
  const nextDraft = products.find((product) => product.status === 'draft');
  const nextDraftHref = nextDraft ? `/workspace/products/${nextDraft.id}/edit` : '';
  const countsUnavailable = !hasLoaded && (loading || Boolean(error));
  const tabs: { id: Filter | 'documents'; label: string; count: number | null }[] = mediaOnly ? [
    { id: 'all', label: 'All', count: countsUnavailable ? null : mediaAssets.length },
    { id: 'published', label: 'Audio', count: countsUnavailable ? null : mediaAssets.filter((asset) => asset.contentType.startsWith('audio/')).length },
    { id: 'draft', label: 'Image', count: countsUnavailable ? null : mediaAssets.filter((asset) => asset.contentType.startsWith('image/')).length },
    { id: 'archived', label: 'Video', count: countsUnavailable ? null : mediaAssets.filter((asset) => asset.contentType.startsWith('video/')).length },
    { id: 'documents', label: 'Documents', count: countsUnavailable ? null : mediaAssets.filter((asset) => !/^(image|audio|video)\//.test(asset.contentType)).length },
  ] : [
    { id: 'all', label: 'All', count: countsUnavailable ? null : mediaOnly ? products.filter((product) => product.type === 'download').length : summary.total },
    { id: 'published', label: 'Published', count: countsUnavailable ? null : products.filter((product) => product.status === 'published' && (!mediaOnly || product.type === 'download')).length },
    { id: 'draft', label: 'Drafts', count: countsUnavailable ? null : products.filter((product) => product.status === 'draft' && (!mediaOnly || product.type === 'download')).length },
    { id: 'archived', label: 'Archived', count: countsUnavailable ? null : products.filter((product) => product.status === 'archived' && (!mediaOnly || product.type === 'download')).length },
  ];

  return <div className={`${workspaceContentClass} creator-dashboard__body ${mediaOnly ? ' product-library--media !max-w-[1440px] !px-[clamp(20px,3vw,42px)] !pt-7 !pb-12 !text-[#111827] max-[700px]:!px-4 max-[700px]:!pb-9 max-[760px]:!pt-4' : ' product-library'}`}>
    <div className={mediaOnly ? 'mb-7 flex items-end justify-between gap-5 pb-[2px] max-[700px]:mb-[22px] max-[700px]:flex-col max-[700px]:items-start max-[700px]:gap-4' : 'mb-5 flex items-center justify-between gap-5 max-[700px]:mb-[14px] max-[700px]:items-start'}><div><h1 className={mediaOnly ? 'block w-auto overflow-visible text-[clamp(32px,3.4vw,46px)] font-[680] leading-[1.02] tracking-[-.06em] text-[#111827] max-[700px]:text-[34px]' : 'sr-only'}>{title}</h1>{mediaOnly && <p className="mt-[10px] text-[15px] leading-[1.5] text-[#607168] max-[700px]:max-w-[300px] max-[700px]:text-[13px]">Manage the files you make available to buyers.</p>}</div>{mediaOnly && <div className="ml-6 flex items-center gap-4 max-[760px]:mx-auto max-[760px]:grid max-[760px]:w-full max-[760px]:max-w-[560px] max-[760px]:grid-cols-2 max-[760px]:gap-3"><button type="button" className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#d9e3dd] bg-[var(--ui-color-surface)] px-[18px] text-[13px] font-[650] tracking-[-.01em] text-[#173c30] hover:border-[#b7cfc2] hover:bg-[#f4f8f5] max-[760px]:w-full max-[760px]:min-w-0 max-[760px]:px-[10px]" onClick={openFolderDialog}><FolderPlus size={16}/>New folder</button><button type="button" className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border-0 bg-[var(--ui-color-display-strong)] px-[18px] text-[13px] font-bold tracking-[-.01em] text-[var(--ui-color-surface)] shadow-none transition-[transform,background,border-color] duration-[160ms] hover:-translate-y-px hover:bg-[#063e2e] max-[760px]:w-full max-[760px]:min-w-0 max-[760px]:px-[10px]" onClick={() => uploadInputRef.current?.click()}><Plus size={16}/>Upload</button><Input ref={uploadInputRef} className="sr-only" type="file" multiple accept=".pdf,.zip,.epub,.docx,.pptx,.xlsx,.mp3,.m4a,.wav,.ogg,.mp4,.mov,.webm,.png,.jpg,.jpeg,.webp,.gif" onChange={handleMediaUpload}/></div>}</div>
    {mediaOnly && directUpload && <div className="fixed right-6 bottom-6 z-50 m-0 w-[min(360px,calc(100vw-32px))] rounded-[14px] border border-[#d2ddd7] bg-[var(--ui-color-surface)] p-[14px_16px] shadow-[0_6px_18px_rgba(17,43,32,0.09)] max-[700px]:right-4 max-[700px]:bottom-4 max-[700px]:w-[calc(100vw-32px)]" role="status" aria-live="polite"><div className="mb-[10px] flex items-center justify-between gap-3 text-[15px] text-[#17191a]"><strong>{directUpload.stage === 'preparing' ? 'Preparing upload' : directUpload.stage === 'verifying' ? 'Verifying upload' : `Uploading ${directUpload.index} of ${directUpload.total} ${directUpload.total === 1 ? 'file' : 'files'}`}</strong><button className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-[#7c8c84] hover:bg-[#f1f6f3] hover:text-[#006047]" type="button" aria-label="Dismiss upload status" onClick={() => setDirectUpload(null)}><X size={18}/></button></div><span className="flex flex-col gap-1"><strong className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] text-[#17191a]">{directUpload.name}</strong><small className="text-xs text-[#555e59]">{directUpload.stage === 'preparing' ? 'Getting file storage ready…' : directUpload.stage === 'verifying' ? 'Checking uploaded file…' : `Uploading · ${directUpload.percent === null ? 'In progress' : `${directUpload.percent}%`}`}</small><i className={`relative mt-[6px] block h-[5px] w-full overflow-hidden rounded-full bg-[#dce5e0] ${directUpload.percent === null ? 'is-indeterminate [&.is-indeterminate>b]:w-[35%] [&.is-indeterminate>b]:animate-[media-upload-indeterminate_1.25s_ease-in-out_infinite_alternate]' : ''}`}><b className="block h-full rounded-[inherit] bg-[#006047] transition-[width] duration-200" style={{ width: directUpload.percent === null ? undefined : `${directUpload.percent}%` }}/></i></span></div>}
      {mediaOnly && folderDialogOpen && (
      <Dialog open={folderDialogOpen} onOpenChange={setFolderDialogOpen} title="New folder" overlayClassName="!z-40 !bg-[rgba(13,27,21,.34)] !p-6 max-[600px]:!p-3" className="!w-[min(100%,560px)] !max-w-[560px] !p-8 !rounded-[20px] !border-[#e4e7e5] !shadow-[0_18px_48px_rgba(17,31,24,.16)] max-[600px]:!p-[26px_20px]" asForm onSubmit={createMediaFolder}>
        <button type="button" className="absolute top-[14px] right-[14px] z-10 grid size-9 cursor-pointer place-items-center rounded-lg bg-[#f4f5f4] p-0 text-[#111827] hover:bg-[#e9ecea] hover:text-[#17191a] disabled:cursor-not-allowed" aria-label="Close" onClick={() => setFolderDialogOpen(false)}><X size={18}/></button>
        <h2 className="m-0 mb-5 text-2xl font-semibold leading-[1.25] tracking-[-.03em] text-[#17191a]" id="media-folder-title">New folder</h2>
        <Input className="!h-[52px] !min-h-[52px] !rounded-[11px] !border-[#d6dcd8] !px-[15px] !text-base !font-medium placeholder:!text-[#777d79] focus:!border-display-strong focus:!shadow-[0_0_0_3px_rgba(7,83,60,.14)] max-[600px]:!h-12 max-[600px]:!min-h-12" autoFocus aria-label="Folder name" onFocus={(event) => event.currentTarget.select()} value={folderName} onChange={(event) => setFolderName(event.target.value)} placeholder="Untitled folder" maxLength={80}/>
        <div className="mt-[22px] flex justify-end gap-[10px] [&_button]:!min-h-11 [&_button]:!text-sm [&_button]:!font-semibold max-[600px]:mt-[18px]"><Button variant="secondary" type="button" onClick={() => setFolderDialogOpen(false)}>Cancel</Button><Button type="submit" disabled={!folderName.trim()}>Create folder</Button></div>
      </Dialog>
    )}
    {!mediaOnly && <section className="mb-6 max-[700px]:mb-5" id="product-format-overview" aria-labelledby="product-format-heading"><div className="mb-[15px] max-[700px]:mb-4"><div><h2 id="product-format-heading" tabIndex={-1} className="m-0 text-[20px] font-[670] tracking-[-.035em] text-[#111827]">What would you like to publish?</h2><p className="mt-[5px] text-[13px] leading-[1.55] text-[#758178]">Choose a format to start. Review everything before you publish.</p></div></div><div className="grid grid-cols-2 gap-4 max-[700px]:grid-cols-1 max-[700px]:gap-4">{creationFormats.map(({ id, label, detail, icon: Icon }, index) => { const palette = [
      'border-[#d4e4d8] bg-[#eef6f0] [--format-icon-bg:#deeee3] [--format-accent:#15563d] [--format-hover:#f4f8f5] hover:border-[#b7cfbe] hover:bg-[#f4f8f5] hover:shadow-[0_3px_12px_#174b2e12]',
      'border-[#f0dfb9] bg-[#fff7e8] [--format-icon-bg:#ffedc6] [--format-accent:#87600e] [--format-hover:#fffaf0] hover:border-[#e8d29c] hover:bg-[#fffaf0] hover:shadow-[0_3px_12px_#87600e12]',
      'border-[#d7e0f6] bg-[#eef3ff] [--format-icon-bg:#dfe8ff] [--format-accent:#3459a6] [--format-hover:#f5f7ff] hover:border-[#bdcbed] hover:bg-[#f5f7ff] hover:shadow-[0_3px_12px_#3459a612]',
    'border-[#e4d7ef] bg-[#f6effa] [--format-icon-bg:#ebdef4] [--format-accent:#674383] [--format-hover:#faf6fc] hover:border-[#d4c1e2] hover:bg-[#faf6fc] hover:shadow-[0_3px_12px_#67438312]',
     ][index] ?? 'border-[#d4e4d8] bg-[#eef6f0] [--format-icon-bg:#deeee3] [--format-accent:#15563d] [--format-hover:#f4f8f5]'; return <button type="button" className={`grid min-h-[128px] w-full grid-cols-[48px_minmax(0,1fr)] grid-rows-[auto_auto] content-center gap-x-[14px] gap-y-[6px] rounded-[15px] border-0 p-[19px_20px] text-left text-[#111827] shadow-[0_1px_2px_#173b2608] transition-[transform,background-color,box-shadow] duration-[160ms] hover:-translate-y-0.5 focus-visible:z-[1] focus-visible:outline-[3px] focus-visible:outline-[var(--format-accent)] focus-visible:outline-offset-[3px] active:translate-y-0 active:shadow-[0_2px_5px_#173b2610] max-[700px]:min-h-[128px] max-[700px]:grid-cols-[48px_auto] max-[700px]:grid-rows-1 max-[700px]:items-center max-[700px]:justify-center max-[700px]:gap-x-4 max-[700px]:rounded-[16px] max-[700px]:p-5 ${palette}`} onClick={() => startCreation(id as OfferType)} key={id}><span className="col-start-1 row-span-2 grid size-[46px] place-items-center rounded-[13px] bg-[var(--format-icon-bg)] text-[var(--format-accent)] max-[700px]:row-span-1 max-[700px]:size-12 max-[700px]:rounded-[13px]"><Icon size={22} strokeWidth={1.9}/></span><strong className="col-start-2 row-start-1 self-end text-[16px] font-bold tracking-[-.025em] text-[#111827] max-[700px]:self-center max-[700px]:text-[20px]">{label}</strong><small className="col-start-2 row-start-2 self-start text-[13px] leading-[1.45] text-[#111827] max-[700px]:hidden">{detail}</small></button>; })}</div></section>}
    {!mediaOnly && loading && !products.length && <section className="mb-[22px] grid grid-cols-3 gap-3 max-[700px]:grid-cols-2 max-[700px]:gap-2" aria-label="Product summary loading" aria-busy="true"><span className="sr-only" role="status">Loading product summary</span>{[['Published', 'Available on your storefront'], ['Drafts', 'Ready when you are'], ['Product revenue', '0 confirmed sales']].map(([label, detail]) => <article key={label} className={`grid min-h-[136px] gap-[7px] rounded-[14px] border border-[#dfe7e2] bg-[var(--ui-color-surface)] p-[19px_20px_12px] shadow-none max-[700px]:min-h-[124px] max-[700px]:p-[14px] ${label === 'Product revenue' ? 'max-[700px]:col-span-full' : ''}`}><span className="text-[13px] font-[550] leading-[1.4] text-[#68776e] max-[700px]:text-xs">{label}</span><strong aria-hidden="true" className="mx-0 mt-[18px] mb-2 text-[clamp(25px,2.2vw,32px)] font-[680] leading-[1.15] tracking-[-.04em] text-[#111827] tabular-nums max-[700px]:mt-[14px] max-[700px]:mb-[7px] max-[700px]:text-[clamp(21px,5vw,26px)]"><i className="block h-[18px] w-[56%] animate-[workspace-skeleton_1.4s_ease-in-out_infinite] rounded-[5px] bg-[#eef2ef] motion-reduce:animate-none motion-reduce:bg-[#f0f3f0]"/></strong><small className="mt-auto text-xs leading-[1.4] text-[#758178] max-[700px]:text-[11px]">{detail}</small></article>)}</section>}
    {!mediaOnly && products.length > 0 && !error && <section className="mb-[22px] grid grid-cols-3 gap-3 max-[700px]:grid-cols-2 max-[700px]:gap-2" aria-label="Product summary">
      <article className="grid min-h-[136px] gap-[7px] rounded-[14px] border border-[#dfe7e2] bg-[var(--ui-color-surface)] p-[19px_20px_12px] shadow-none max-[700px]:min-h-[124px] max-[700px]:p-[14px]"><span className="text-[13px] font-[550] leading-[1.4] text-[#68776e] max-[700px]:text-xs">Published</span><strong className="mx-0 mt-[18px] mb-2 text-[clamp(25px,2.2vw,32px)] font-[680] leading-[1.15] tracking-[-.04em] text-[#111827] tabular-nums max-[700px]:mt-[14px] max-[700px]:mb-[7px] max-[700px]:text-[clamp(21px,5vw,26px)]">{summary.published}</strong><small className="mt-auto text-xs leading-[1.4] text-[#758178] max-[700px]:text-[11px]">Available on your storefront</small></article>
      <article className="grid min-h-[136px] gap-[7px] rounded-[14px] border border-[#dfe7e2] bg-[var(--ui-color-surface)] p-[19px_20px_12px] shadow-none max-[700px]:min-h-[124px] max-[700px]:p-[14px]"><span className="text-[13px] font-[550] leading-[1.4] text-[#68776e] max-[700px]:text-xs">Drafts</span><strong className="mx-0 mt-[18px] mb-2 text-[clamp(25px,2.2vw,32px)] font-[680] leading-[1.15] tracking-[-.04em] text-[#111827] tabular-nums max-[700px]:mt-[14px] max-[700px]:mb-[7px] max-[700px]:text-[clamp(21px,5vw,26px)]">{summary.drafts}</strong>{nextDraft ? <Link className="mt-auto inline-flex w-max max-w-full items-center gap-1.5 text-xs font-[650] text-[var(--ui-color-display-strong)] no-underline hover:underline hover:underline-offset-[3px] focus-visible:rounded-[3px] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#a7d5b8]" href={nextDraftHref}>Continue editing <span aria-hidden="true">→</span></Link> : <small className="mt-auto text-xs leading-[1.4] text-[#758178] max-[700px]:text-[11px]">Ready when you are</small>}</article>
      <article className="grid min-h-[136px] gap-[7px] rounded-[14px] border border-[#dfe7e2] bg-[var(--ui-color-surface)] p-[19px_20px_12px] shadow-none max-[700px]:col-span-full max-[700px]:min-h-[124px] max-[700px]:p-[14px]"><span className="text-[13px] font-[550] leading-[1.4] text-[#68776e] max-[700px]:text-xs">Product revenue</span>{summary.revenueByCurrency.length ? summary.revenueByCurrency.map((entry) => <strong key={entry.currency} className="mx-0 mt-[18px] mb-2 text-[clamp(25px,2.2vw,32px)] font-[680] leading-[1.15] tracking-[-.04em] text-[#111827] tabular-nums max-[700px]:mt-[14px] max-[700px]:mb-[7px] max-[700px]:text-[clamp(21px,5vw,26px)]">{formatMoney(entry.amountMinor, entry.currency)}</strong>) : <strong className="mx-0 mt-[18px] mb-2 text-[clamp(25px,2.2vw,32px)] font-[680] leading-[1.15] tracking-[-.04em] text-[#111827] tabular-nums max-[700px]:mt-[14px] max-[700px]:mb-[7px] max-[700px]:text-[clamp(21px,5vw,26px)]">{formatMoney('0', 'NGN')}</strong>}<small className="mt-auto text-xs leading-[1.4] text-[#758178] max-[700px]:text-[11px]">{summary.salesCount.toLocaleString()} confirmed {summary.salesCount === 1 ? 'sale' : 'sales'}</small></article>
    </section>}
    {!mediaOnly && error && products.length > 0 && <div className="flex items-center gap-[13px] rounded-[13px] border border-[#f0d9d4] bg-[#fff9f8] p-[18px] text-[#a9493d]" role="alert"><span className="flex-1 text-[13px] leading-[1.5]">{error}</span><button className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-[7px] whitespace-nowrap rounded-lg border border-[#edd3ce] bg-[var(--ui-color-surface)] px-[13px] text-[11px] font-semibold text-[#9e463a] hover:border-[#d9aaa2] hover:bg-[#fff4f2] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#e8b6ad]" type="button" onClick={() => void load()}><RefreshCw size={14}/> Try again</button></div>}
    {mediaOnly && renameTarget && (
      <Dialog open={Boolean(renameTarget)} onOpenChange={(open) => { if (!open) setRenameTarget(null); }} title={`Rename ${renameTarget.kind === 'folder' ? 'folder' : 'asset'}`} overlayClassName="!z-40 !bg-[rgba(13,27,21,.34)] !p-6 max-[600px]:!p-3" className="!w-[min(calc(100%_-_32px),560px)] !max-h-[min(80vh,720px)] !overflow-auto !p-7 !border-[#dbe5df] !rounded-2xl !shadow-[0_20px_60px_rgba(14,45,31,.2)]" asForm onSubmit={saveRename}>
        <button type="button" className="absolute top-[14px] right-[14px] z-10 grid size-9 cursor-pointer place-items-center rounded-lg bg-[#f4f5f4] p-0 text-[#111827] hover:bg-[#e9ecea] hover:text-[#17191a] disabled:cursor-not-allowed" aria-label="Close" onClick={() => setRenameTarget(null)}><X size={18}/></button>
        <h2 className="m-0 text-2xl font-semibold leading-[1.25] tracking-[-.03em] text-[#17191a] max-[600px]:text-[21px]" id="media-rename-title">Rename {renameTarget.kind === 'folder' ? 'folder' : 'asset'}</h2>
        <p className="mt-2 mb-5 text-sm leading-[1.55] text-[#626a65]">Use a clear name so your library stays easy to scan.</p>
        <label className="grid gap-[7px] text-sm font-semibold text-[#17191a]"><span>Name</span><Input className="!h-12 !min-h-12 !rounded-[10px] !border-[#d4dbd7] !px-[14px] !text-base focus:!border-brand-strong focus:!shadow-[0_0_0_3px_rgba(1,71,51,.14)]" autoFocus value={renameValue} onChange={(event) => setRenameValue(event.target.value)} maxLength={renameTarget.kind === 'asset' ? 180 : 80}/></label>
        <div className="mt-[22px] flex justify-end gap-[10px] [&_button]:!min-h-11 [&_button]:!text-sm [&_button]:!font-semibold max-[600px]:mt-[18px]"><Button variant="secondary" type="button" onClick={() => setRenameTarget(null)}>Cancel</Button><Button type="submit" disabled={!renameValue.trim()}>Save</Button></div>
      </Dialog>
    )}
    {mediaOnly && deleteTarget && (
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }} title={`Delete ${deleteTarget.name}`} describedBy="media-delete-description" overlayClassName="!z-40 !bg-[rgba(13,27,21,.34)] !p-6 max-[600px]:!p-3" className="!w-[min(calc(100%_-_32px),560px)] !max-h-[min(80vh,720px)] !overflow-auto !p-7 !border-[#dbe5df] !rounded-2xl !shadow-[0_20px_60px_rgba(14,45,31,.2)]">
        <button type="button" className="absolute top-[14px] right-[14px] z-10 grid size-9 cursor-pointer place-items-center rounded-lg bg-[#f4f5f4] p-0 text-[#111827] hover:bg-[#e9ecea] hover:text-[#17191a] disabled:cursor-not-allowed" aria-label="Cancel deletion" onClick={() => setDeleteTarget(null)}><X size={18}/></button>
        <h2 className="m-0 text-2xl font-semibold leading-[1.25] tracking-[-.03em] text-[#17191a] max-[600px]:text-[21px]" id="media-delete-title">Delete “{deleteTarget.name}”?</h2>
        <p className="mt-2 mb-5 text-sm leading-[1.55] text-[#626a65]" id="media-delete-description">{deleteTarget.kind === 'folder' ? 'Files in this folder will move to Uploads.' : 'This permanently deletes the uploaded file. Files attached to products must first be removed from those products.'}</p>
        <div className="mt-[22px] flex justify-end gap-[10px] [&_button]:!min-h-11 [&_button]:!text-sm [&_button]:!font-semibold max-[600px]:mt-[18px]"><Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button><Button variant="danger" onClick={() => void confirmMediaDelete()}>Delete</Button></div>
      </Dialog>
    )}
    {!mediaOnly && productDeleteTarget && (
      <Dialog open={Boolean(productDeleteTarget)} onOpenChange={(open) => { if (!open && busyId !== productDeleteTarget.id) setProductDeleteTarget(null); }} title="Delete draft" describedBy="product-delete-description" overlayClassName="!z-40 !bg-[rgba(13,27,21,.34)] !p-6 max-[600px]:!p-3" className="!w-[min(100%_-_32px,460px)] !rounded-[22px] !border-[#e1e7e3] !bg-surface !p-[30px] !shadow-[0_24px_72px_rgba(16,38,28,.2)] max-[600px]:!w-[calc(100%_-_24px)] max-[600px]:!rounded-[19px] max-[600px]:!p-[24px_20px]">
        <button type="button" className="absolute top-[14px] right-[14px] z-10 grid size-9 cursor-pointer place-items-center rounded-lg bg-[#f4f5f4] p-0 text-[#111827] hover:bg-[#e9ecea] hover:text-[#17191a] disabled:cursor-not-allowed" aria-label="Close delete dialog" disabled={busyId === productDeleteTarget.id} onClick={() => setProductDeleteTarget(null)}><X size={18}/></button>
        <h2 className="m-0 text-[24px] leading-[1.25] tracking-[-.03em] text-[#17191a] max-[600px]:text-[21px]">Delete this draft?</h2>
        <p id="product-delete-description" className="mb-5 mt-2 text-sm leading-[1.55] text-[#626a65]"><strong className="font-[650] text-[#111827]">“{productDeleteTarget.title}”</strong> will be permanently removed from your products. This can’t be undone.</p>
        <div className="mt-[22px] flex justify-end gap-2.5 max-[600px]:mt-[18px] max-[600px]:grid max-[600px]:grid-cols-2"><Button variant="secondary" className="!min-h-11 !text-sm !font-semibold max-[600px]:!px-3" disabled={busyId === productDeleteTarget.id} onClick={() => setProductDeleteTarget(null)}>Keep draft</Button><Button variant="danger" className="!min-h-11 !text-sm !font-semibold max-[600px]:!px-3" disabled={busyId === productDeleteTarget.id} onClick={() => void deleteDraftProduct()}>{busyId === productDeleteTarget.id ? 'Deleting…' : 'Delete draft'}</Button></div>
      </Dialog>
    )}
    {mediaOnly && moveDialogOpen && (
      <Dialog open={moveDialogOpen} onOpenChange={setMoveDialogOpen} title={`Move ${selectedMedia.length === 1 ? 'file' : 'files'}`} overlayClassName="!z-40 !bg-[rgba(13,27,21,.34)] !p-6 max-[600px]:!p-3" className="!w-[min(calc(100%_-_32px),560px)] !max-h-[min(80vh,720px)] !overflow-auto !p-7 !border-[#dbe5df] !rounded-2xl !shadow-[0_20px_60px_rgba(14,45,31,.2)]">
        <button type="button" className="absolute top-[14px] right-[14px] z-10 grid size-9 cursor-pointer place-items-center rounded-lg bg-[#f4f5f4] p-0 text-[#111827] hover:bg-[#e9ecea] hover:text-[#17191a] disabled:cursor-not-allowed" aria-label="Close" onClick={() => setMoveDialogOpen(false)}><X size={18}/></button>
        <h2 className="m-0 text-2xl font-semibold leading-[1.25] tracking-[-.03em] text-[#17191a] max-[600px]:text-[21px]" id="media-move-title">Move {selectedMedia.length === 1 ? 'file' : `${selectedMedia.length} files`}</h2>
        <p className="mt-2 mb-5 text-sm leading-[1.55] text-[#626a65]">{selectedMedia.length === 1 ? 'Choose the folder where this file should live.' : `Choose the folder where these ${selectedMedia.length} files should live.`}</p>
        <label className="mt-[18px] grid gap-2 text-sm font-semibold text-[#17191a]"><span>Destination folder</span><WorkspaceSelect className="!flex !w-full !min-h-[50px] !items-center !justify-between !gap-3 !rounded-xl !border !border-[#d4dbd7] !bg-surface !px-4 !text-[15px] !font-medium !text-[#17191a] !shadow-none transition-colors hover:!border-[#b5c2ba] focus-visible:!border-display-strong focus-visible:!outline-none data-[state=open]:!border-display-strong" menuClassName="!z-[1300] !min-w-[var(--radix-select-trigger-width)] !max-h-[260px] !overflow-hidden !rounded-xl !border !border-[#d4ddd7] !bg-surface !p-[5px] !text-[#17191a] !shadow-[0_10px_24px_rgba(20,35,27,.16)] [&_.workspace-select__viewport]:!p-0 [&_.workspace-select__item]:!min-h-[42px] [&_.workspace-select__item]:!rounded-lg [&_.workspace-select__item]:!px-3 [&_.workspace-select__item]:!text-[15px] [&_.workspace-select__item]:!text-[#17191a] [&_.workspace-select__item[data-highlighted]]:!bg-[#eaf3ed] [&_.workspace-select__item[data-highlighted]]:!text-[#123d2b] [&_.workspace-select__item[data-state=checked]]:!font-semibold" value={moveDestinationId} onChange={(event) => setMoveDestinationId(event.target.value)}><option value="">Choose a folder</option>{mediaFolders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}</WorkspaceSelect></label>
        <div className="mt-[22px] flex justify-end gap-[10px] [&_button]:!min-h-11 [&_button]:!text-sm [&_button]:!font-semibold max-[600px]:mt-[18px]"><Button variant="secondary" onClick={() => setMoveDialogOpen(false)}>Cancel</Button><Button disabled={!moveDestinationId || selectedMedia.length === 0} onClick={() => void moveSelectedMedia(moveDestinationId)}>Move</Button></div>
      </Dialog>
    )}
    {mediaOnly && activeFolderId && <div className="mb-[18px] flex items-center gap-[9px] text-sm text-[#738078]" aria-label="Current folder"><button className="cursor-pointer border-0 bg-transparent p-0 text-inherit text-[#006047] hover:underline hover:underline-offset-[3px]" type="button" onClick={() => setActiveFolderId(null)}>All assets</button><span aria-hidden="true">/</span><strong className="font-[650] text-[#111827]">{activeFolderName || 'Folder'}</strong></div>}
    <section className={mediaOnly ? 'overflow-visible border-0 bg-transparent' : 'overflow-hidden rounded-2xl border border-[var(--workspace-line)] bg-[var(--ui-color-surface)] shadow-[0_1px_3px_rgba(18,46,30,0.035)]'} aria-label="Product list">
      <div className={mediaOnly ? 'mb-5 flex w-max max-w-full items-center gap-0 rounded-[14px] border border-[#e4ebe6] bg-[#f7faf8] p-1 shadow-none max-[760px]:w-full max-[760px]:max-w-full max-[760px]:overflow-x-auto max-[760px]:overflow-y-hidden max-[760px]:overscroll-x-contain max-[760px]:[scrollbar-width:none] max-[760px]:[-ms-overflow-style:none] max-[760px]:[&::-webkit-scrollbar]:hidden' : 'flex gap-5 border-b border-[#e9eeea] px-5 max-[700px]:gap-[15px] max-[700px]:overflow-auto max-[700px]:px-[13px]'} role="group" aria-label={mediaOnly ? 'Filter media by type' : 'Filter products by status'}>{tabs.map((tab) => { const active = mediaOnly ? mediaKind === tab.label.toLowerCase() : statusFilter === tab.id; return <button key={tab.id} type="button" disabled={!hasLoaded} aria-pressed={active} className={mediaOnly ? (active ? 'relative flex min-h-10 flex-none cursor-pointer snap-start items-center gap-2 rounded-[9px] border-0 bg-[var(--ui-color-surface)] px-[19px] text-[13px] font-[650] whitespace-nowrap text-[#17191a] shadow-[0_2px_8px_rgba(21,67,45,0.1)] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#a7d5b8] disabled:cursor-not-allowed disabled:opacity-[.58] max-[760px]:px-[13px] max-[760px]:text-xs' : 'relative flex min-h-10 flex-none cursor-pointer snap-start items-center gap-2 rounded-[9px] border-0 bg-transparent px-[19px] text-[13px] font-[650] whitespace-nowrap text-[#17191a] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#a7d5b8] disabled:cursor-not-allowed disabled:opacity-[.58] max-[760px]:px-[13px] max-[760px]:text-xs') : `relative flex min-h-[49px] items-center gap-2 border-0 bg-transparent px-[2px] text-xs font-semibold cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#a7d5b8] disabled:cursor-not-allowed disabled:opacity-60 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-transparent ${active ? 'text-[var(--ui-color-display-strong)] after:bg-[var(--ui-color-display-strong)]' : 'text-[#65736a]'}`} onClick={() => mediaOnly ? selectMediaKind(tab.label.toLowerCase() as typeof mediaKind) : setStatusFilter(tab.id as Filter)}>{tab.label}<span className={mediaOnly ? 'ml-1 min-w-[21px] rounded-full bg-transparent px-[6px] py-[2px] text-center text-sm font-medium text-[#17191a]' : 'min-w-[21px] rounded-full bg-[#f0f4f1] px-[6px] py-[2px] text-center text-[10px] text-[#66766c]'}>{tab.count ?? '—'}</span></button>; })}</div>
      <div className={mediaOnly ? 'mb-6 flex w-full items-center gap-3 max-[760px]:mb-5 max-[760px]:grid max-[760px]:grid-cols-2 max-[760px]:gap-2' : 'flex items-center gap-3 px-5 py-[17px] max-[700px]:grid max-[700px]:grid-cols-2 max-[700px]:gap-2 max-[700px]:p-[13px]'}>
        <div className={mediaOnly ? 'min-w-0 flex-1 max-[760px]:col-span-2' : 'min-w-0 flex-1 max-[700px]:col-span-full'}>
          <SearchInput
            disabled={!hasLoaded}
            aria-label={mediaOnly ? 'Search assets' : 'Search products'}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onClear={() => setQuery('')}
            placeholder={mediaOnly ? 'Search files…' : 'Search products…'}
            wrapperClassName={mediaOnly ? 'w-full rounded-[10px] border border-[#cfd8d2] bg-[var(--ui-color-surface)] transition-[border-color,box-shadow] focus-within:border-[#006047] focus-within:ring-[3px] focus-within:ring-[rgba(0,96,71,0.12)]' : undefined}
            className={mediaOnly ? '!min-h-[42px] !border-0 !bg-transparent !text-[13px] !text-[#17191a] !shadow-none placeholder:!text-[#777d79] hover:!border-0 focus-visible:!border-0 focus-visible:!outline-none focus-visible:!ring-0' : undefined}
          />
        </div>
        {!mediaOnly && <label><span className="sr-only">Product type</span><WorkspaceSelect className="!min-h-[44px] !min-w-[145px] !w-full !rounded-[9px] !border-[#d9e3dc] !px-3 !py-[10px] !text-xs !text-[#111827] focus-visible:!border-[#6f9b80] focus-visible:!outline-2 focus-visible:!outline-offset-1 focus-visible:!outline-[#dce9df] max-[700px]:!min-w-0" disabled={!hasLoaded} value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option value="all">All types</option>{Object.entries(typeDetails).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}</WorkspaceSelect></label>}
        {!mediaOnly && <label><span className="sr-only">Product currency</span><WorkspaceSelect className="!min-h-[44px] !min-w-[145px] !w-full !rounded-[9px] !border-[#d9e3dc] !px-3 !py-[10px] !text-xs !text-[#111827] focus-visible:!border-[#6f9b80] focus-visible:!outline-2 focus-visible:!outline-offset-1 focus-visible:!outline-[#dce9df] max-[700px]:!min-w-0" disabled={!hasLoaded} value={currencyFilter} onChange={(event) => setCurrencyFilter(event.target.value as typeof currencyFilter)}><option value="all">All currencies</option><option value="NGN">NGN</option><option value="USD">USD</option></WorkspaceSelect></label>}
        {mediaOnly && selectedMedia.length > 0 && <Button variant="secondary" size="sm" onClick={() => { setMoveDestinationId(''); setMoveDialogOpen(true); }} icon={<FolderPlus size={15}/>}>Move {selectedMedia.length === 1 ? 'file' : `${selectedMedia.length} files`}</Button>}
        <label className={mediaOnly ? `min-w-0 max-[760px]:min-w-0 ${selectedMedia.length ? '' : 'max-[760px]:col-span-2'}` : undefined}><span className="sr-only">{mediaOnly ? 'Sort files' : 'Sort products'}</span><WorkspaceSelect className={mediaOnly ? '!min-h-[42px] !min-w-0 !rounded-[10px] !border-[#cfd8d2] !px-3 !py-2 !text-[13px] !font-medium !text-[#17191a] hover:!border-[#006047] focus-visible:!border-[#006047] focus-visible:!outline-none focus-visible:!ring-[3px] focus-visible:!ring-[rgba(0,96,71,0.12)]' : undefined} disabled={!hasLoaded} value={sort} onChange={(event) => setSort(event.target.value)}><option value="updated">Recently updated</option>{!mediaOnly && <><option value="sales">Most sales</option><option value="revenue">Highest revenue</option></>}<option value="name">Name A–Z</option></WorkspaceSelect></label>
      </div>
      {loading && !hasLoaded ? <WorkspaceDataLoading label={mediaOnly ? 'media assets' : 'products'} variant={mediaOnly ? 'media' : 'table'} showMediaFolders={!activeFolderId}/> : error && !hasLoaded ? <div className="grid content-center justify-items-center gap-2 min-h-[230px] p-7 text-center text-[#111827] max-[560px]:min-h-[145px] max-[560px]:p-[18px]" role="alert"><strong className="text-[13px]">We couldn’t load your products.</strong><p className="m-0 max-w-[520px] text-[#748178] text-[11px] leading-[1.5]">{error}</p><button type="button" className={`${workspaceButtonClass} ${workspaceButtonOutlineClass} mt-1 min-h-[42px] gap-[7px] px-[15px]`} onClick={() => void load()}><RefreshCw size={14}/> Try again</button></div> : ((mediaOnly ? mediaListed : listed).length || mediaOnly) ? <>{mediaOnly && !activeFolderId && <section className="media-library__folders col-span-full mt-1 mb-6" aria-label="Folders"><div className="media-library__section-heading mb-2.5 flex items-center gap-2 text-[#173c30]"><h2 className="m-0 text-[15px] font-bold tracking-[-.01em]">Folders</h2><span className="text-[13px] text-[#74847c]">{mediaFolders.length}</span></div><div className="media-library__folder-grid grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-2.5">{mediaFolders.map((folder) => <article className={`media-library__folder-card relative flex min-h-[72px] min-w-0 items-center rounded-xl border border-[#e0e9e3] bg-white p-0 pr-12 text-left text-[#173c30] transition-[border-color,box-shadow] duration-150 hover:border-[#9dc0ad] hover:shadow-[0_5px_16px_rgba(28,72,53,.08)]`} key={folder.id}><button type="button" className="media-library__folder-open flex min-w-0 flex-1 items-center gap-3 border-0 bg-transparent p-[13px_14px] text-left text-inherit [&>svg]:flex-none [&>svg]:text-[#0b7554] [&>span]:grid [&>span]:min-w-0 [&>span]:gap-[3px] [&_strong]:overflow-hidden [&_strong]:text-ellipsis [&_strong]:whitespace-nowrap [&_strong]:text-sm [&_small]:text-xs [&_small]:text-[#7a8982]" onClick={() => setActiveFolderId(folder.id)}><Folder size={22}/><span><strong>{folder.name}</strong><small>{folder.count} {folder.count === 1 ? 'file' : 'files'}</small></span></button><DropdownMenu label={`Actions for ${folder.name}`} trigger={<MoreVertical size={16}/>} triggerClassName="grid size-8 min-h-0 place-items-center rounded-full border border-[#dbe5df] bg-white p-0 text-[#111827] hover:border-[#cbd5cf] hover:bg-[#f7faf8] hover:text-[#17191a] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#087653]" className={`media-library__folder-menu ${mediaFolderMenuRootClass}`} contentClassName={mediaFolderMenuClass}><button type="button" role="menuitem" onClick={() => beginRename({ id: folder.id, name: folder.name, kind: 'folder' })}><Pencil size={14}/>Rename</button>{folder.isDefault ? <button type="button" role="menuitem" disabled title="Uploads is the permanent default folder"><Trash2 size={14}/>Delete</button> : <button type="button" role="menuitem" className="is-danger" onClick={() => setDeleteTarget({ id: folder.id, name: folder.name, kind: "folder" })}><Trash2 size={14}/>Delete</button>}</DropdownMenu></article>)}</div></section>}<div className={mediaOnly ? 'media-library__grid grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-y-6 gap-x-[18px] max-[760px]:grid-cols-2 max-[760px]:gap-x-3 max-[760px]:gap-y-5' : 'overflow-x-auto px-[18px] pb-2 max-[700px]:px-3 max-[700px]:pb-[7px]'} aria-busy={loading}>{mediaOnly ? (mediaListed.length ? mediaListed.map((product) => <article className={`media-library__card min-w-0 text-[#111827]`} key={product.id}><div className="media-library__preview relative grid min-h-[190px] place-items-center overflow-visible rounded-2xl border border-[#ded7d3] bg-white shadow-[0_1px_2px_#362a2410] max-[760px]:min-h-[150px] max-[760px]:rounded-[13px]">{product.coverUrl ? <img className="h-full w-full rounded-[inherit] object-cover" src={product.coverUrl} alt={`Preview of ${mediaAssetName(product)}`}/> : <Package size={34} className="text-[#877f7b] stroke-[1.4]"/>}<button className={`absolute top-3 left-3 grid size-8 place-items-center rounded-[9px] border border-[#d4dbd7] bg-white p-0 shadow-[0_1px_3px_rgba(20,35,27,.12)] transition-[background-color,border-color,transform] duration-150 hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-display-strong ${selectedMedia.includes(product.id) ? 'border-display-strong bg-display-strong' : ''}`} type="button" aria-pressed={selectedMedia.includes(product.id)} aria-label={`${selectedMedia.includes(product.id) ? 'Deselect' : 'Select'} ${mediaAssetName(product)}`} onClick={() => toggleMediaSelection(product.id)}><span className={selectedMedia.includes(product.id) ? "relative size-[13px] h-2 border-0 border-b-2 border-l-2 border-white bg-transparent [border-radius:0] [transform:translateY(-1px)_rotate(-45deg)]" : "block size-[15px] rounded border border-[#737d77] bg-transparent"}/></button><DropdownMenu label={`Actions for ${mediaAssetName(product)}`} trigger={<MoreVertical size={16}/>} triggerClassName="grid size-[34px] min-h-0 place-items-center rounded-full border border-[#dce3df] bg-white/95 p-0 text-[#111827] shadow-[0_2px_6px_rgba(20,35,27,.10)] hover:border-[#cbd5cf] hover:bg-white hover:text-[#17191a] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#087653]" className="media-library__card-menu absolute top-3 right-3 z-20" contentClassName={mediaCardMenuClass}><button type="button" role="menuitem" onClick={() => beginRename({ id: product.id, name: mediaAssetName(product), kind: 'asset' })}><Pencil size={14}/>Rename</button><button type="button" role="menuitem" onClick={() => { setSelectedMedia([product.id]); setMoveDestinationId(''); setMoveDialogOpen(true); }}><FolderPlus size={14}/>Move</button><button type="button" role="menuitem" onClick={async () => { const response = await fetch(`/api/workspace/media/${encodeURIComponent(product.id)}`); const result = await response.json().catch(() => ({})); if (response.ok && result.url) window.location.assign(result.url); else setError(result.error || 'Could not download this file.'); }}><Download size={14}/>Download</button><button type="button" role="menuitem" className="is-danger" onClick={() => setDeleteTarget({ id: product.id, name: product.title, kind: "asset" })}><Trash2 size={14}/>Delete</button></DropdownMenu></div><strong className="mt-3 block text-base font-[650] leading-[1.3] tracking-[-.012em] text-[#111827]">{mediaAssetName(product)}</strong><small className="mt-1 block text-[13px] text-[#68776e]">{fileTypeLabel(product.contentType)} · {(Number(product.sizeBytes) / (1024 * 1024)).toFixed(Number(product.sizeBytes) < 1024 * 1024 ? 2 : 1)} MB · {formatDate(product.updatedAt)}</small></article>) : <div className="media-library__empty col-span-full grid min-h-[250px] content-center justify-items-center gap-3 rounded-2xl border border-dashed border-[#d5e2da] bg-[#fbfdfb] px-5 py-8 text-center" role="status"><span className="grid size-12 place-items-center rounded-[14px] bg-[#eaf3ed] text-display-strong"><Folder size={24}/></span><strong className="text-lg font-[650] text-[#111827]">{activeFolderId && !mediaAssets.some((asset) => asset.folderId === activeFolderId) ? 'This folder is empty' : query || mediaKind !== 'all' ? 'No files match these filters' : 'No files yet'}</strong><p className="m-0 max-w-[440px] text-sm leading-[1.55] text-[#5f6c64]">{activeFolderId && !mediaAssets.some((asset) => asset.folderId === activeFolderId) ? 'Upload files here, or return to all assets to move existing files into this folder.' : query || mediaKind !== 'all' ? 'Try another search or file type, or clear your filters.' : 'Upload files to start building your library.'}</p>{(activeFolderId && !mediaAssets.some((asset) => asset.folderId === activeFolderId) || !activeFolderId && !mediaAssets.length && !query && mediaKind === 'all') && <button className="mt-1 inline-flex min-h-10 items-center justify-center gap-2 rounded-[9px] border border-display-strong bg-display-strong px-[15px] text-[13px] font-[650] text-white hover:bg-[#063e2e] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#b8d9c5]" type="button" onClick={() => uploadInputRef.current?.click()}><Plus size={15}/>Upload files</button>}{activeFolderId && <button type="button" className="media-library__empty-back rounded-lg bg-transparent px-3 py-2 text-display-strong hover:bg-[#edf5f0]" onClick={() => setActiveFolderId(null)}>Back to all assets</button>}</div>) : <table className="w-full min-w-[840px] border-collapse whitespace-nowrap [&_th]:h-[38px] [&_th]:border-b [&_th]:border-[#e8eeea] [&_th]:text-left [&_th]:text-[11px] [&_th]:font-[650] [&_th]:uppercase [&_th]:tracking-[.045em] [&_th]:text-[#77847c] [&_th:last-child]:text-right [&_td]:h-auto [&_td]:border-b [&_td]:border-[#edf1ee] [&_td]:py-4 [&_td]:text-[13px] [&_td]:text-[#111827] [&_tbody_tr:last-child_td]:border-b-0 [&_th:nth-child(2)]:pr-[18px] [&_th:nth-child(3)]:pr-[18px] [&_th:nth-child(4)]:pr-[18px] [&_td:nth-child(2)]:pr-[18px] [&_td:nth-child(3)]:pr-[18px] [&_td:nth-child(4)]:pr-[18px] max-[700px]:[&_td]:py-3"><thead><tr><th>Product</th><th>Price</th><th>Sales</th><th>Revenue</th><th>Status</th><th>Actions</th></tr></thead><tbody>{listed.map((product) => {
        const detail = typeDetails[product.type] ?? { label: product.type.replaceAll('_', ' '), icon: Package }; const Icon = detail.icon;
        return <tr key={product.id}><td><div className="flex min-w-[250px] items-center gap-[18px] max-[700px]:gap-[14px]"><span className={`grid size-[72px] flex-none place-items-center overflow-hidden rounded-[10px] bg-[#e4edd9] text-center text-[#07533e] ${product.type === 'download' ? '!bg-[#eee1cd]' : product.type === 'payment_link' ? '!bg-[#dbe7ee]' : product.type === 'bundle' ? '!bg-[#e9e0ee]' : ''}`} aria-hidden="true">{product.coverUrl ? <img className="h-full w-full object-cover" src={product.coverUrl} alt=""/> : <b className="block w-full max-w-full overflow-visible px-[5px] py-[7px] text-balance break-words text-[min(10px,var(--cover-title-size,10px))] font-extrabold uppercase leading-[1.15]" style={{ '--cover-title-size': `${Math.max(5, Math.min(11, Math.sqrt(8000 / Math.max(product.title.length, 1))))}px` } as CSSProperties}>{product.title}</b>}</span><span className="grid min-w-0 gap-1"><strong className="max-w-[520px] overflow-hidden text-ellipsis text-[18px] font-[660] leading-[1.3] text-[#111827] max-[700px]:text-base">{product.title}</strong><small className="text-sm text-[#7c8880] max-[700px]:text-[13px]">{detail.label} · Updated {formatDate(product.updatedAt)}</small></span></div></td><td>{Number(product.priceMinor) === 0 ? 'Free' : formatMoney(product.priceMinor, product.currency)}</td><td>{product.salesCount.toLocaleString()}</td><td>{formatMoney(product.revenueMinor, product.currency)}</td><td><Badge variant={product.status}>{product.status}</Badge></td><td><div className="flex justify-end gap-[5px]"><DropdownMenu label={`Actions for ${product.title}`} trigger={<MoreVertical size={16}/>} triggerClassName="grid size-[34px] min-h-[34px] place-items-center rounded-[8px] border border-[#dfe7e1] bg-[var(--ui-color-surface)] p-0 text-[#111827] hover:border-[#c7d8cc] hover:bg-[#f7faf8] hover:text-[var(--ui-color-display-strong)] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#a7d5b8]"><button type="button" role="menuitem" onClick={() => router.push(`/workspace/products/${encodeURIComponent(product.id)}/edit`)}><Pencil size={14}/>{product.status === 'draft' ? 'Continue editing' : 'Edit product'}</button>{product.status === 'published' && <><button type="button" role="menuitem" onClick={() => window.open(`/c/${workspaceSlug}/${product.slug}`, '_blank', 'noopener,noreferrer')}><Eye size={14}/>View product</button><button type="button" role="menuitem" onClick={() => void copyLink(product)}><Copy size={14}/>Copy link</button><button type="button" role="menuitem" className="is-danger" disabled={busyId === product.id} onClick={() => void changeStatus(product, 'archived')}><Archive size={14}/>Archive</button></>}{product.status === 'archived' && <button type="button" role="menuitem" disabled={busyId === product.id} onClick={() => void changeStatus(product, 'draft')}><RefreshCw size={14}/>Restore to drafts</button>}{product.status === 'draft' && <button type="button" role="menuitem" className="is-danger" disabled={busyId === product.id} onClick={() => setProductDeleteTarget(product)}><Trash2 size={14}/>Delete draft</button>}</DropdownMenu></div></td></tr>;
      })}</tbody></table>}</div></> : <EmptyState icon={<ShoppingBag size={22} />} title={query || statusFilter !== 'all' || typeFilter !== 'all' || currencyFilter !== 'all' ? 'No products match these filters' : mediaOnly ? 'No digital downloads yet' : 'No products yet'} description={query || statusFilter !== 'all' || typeFilter !== 'all' || currencyFilter !== 'all' ? 'Try changing your search or filters.' : mediaOnly ? 'Create a download to make files available to your buyers.' : 'Choose a product type above to create your first offer.'} action={!query && statusFilter === 'all' && typeFilter === 'all' && currencyFilter === 'all' && mediaOnly ? <Button onClick={() => startCreation('download')} icon={<Plus size={15}/>}>Create a download</Button> : undefined} />}
    </section>
  </div>;
}

