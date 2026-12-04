'use client';
import Input from '@/app/components/ui/Input';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  FileArchive,
  FilePlus2,
  FileText,
  Film,
  FolderOpen,
  Image as ImageIcon,
  LoaderCircle,
  Music,
  Search,
  Upload,
  X,
} from 'lucide-react';
import Dialog from '@/app/components/ui/Dialog';
import Button from '@/app/components/ui/Button';

export type MediaAsset = {
  id: string;
  name: string;
  contentType: string;
  sizeBytes: string;
  previewUrl: string | null;
};

export type ProductMediaPickerModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  subtitle?: string;
  maxFiles?: number;
  maxFileBytes?: number;
  acceptedFileTypes?: string;
  alreadyAddedAssetIds?: string[];
  initialSelectedAssetIds?: string[];
  onAttachSelected: (selectedAssetIds: string[], selectedAssets: MediaAsset[]) => void | Promise<void>;
  onUploadFromComputer?: (files: File[]) => void | Promise<void>;
  busy?: boolean;
  /** When true, the modal operates in single-select mode (pick one image for a cover, etc.) */
  singleMode?: boolean;
  /** Called in singleMode when the user picks an asset from the library */
  onSelectLibraryAsset?: (asset: MediaAsset) => void;
};

const DEFAULT_ACCEPTED =
  '.pdf,.zip,.epub,.docx,.pptx,.xlsx,.mp3,.m4a,.wav,.ogg,.mp4,.mov,.webm,.png,.jpg,.jpeg,.webp,.gif';

function formatFileSize(bytes: number | string): string {
  const num = Number(bytes);
  if (isNaN(num) || num <= 0) return '0 B';
  if (num < 1024 * 1024) {
    return `${(num / 1024).toFixed(1)} KB`;
  }
  return `${(num / (1024 * 1024)).toFixed(num < 10 * 1024 * 1024 ? 2 : 1)} MB`;
}

function getAssetIcon(contentType: string) {
  const mime = contentType.toLowerCase();
  if (mime.startsWith('image/')) return <ImageIcon size={20} aria-hidden="true" />;
  if (mime.startsWith('audio/')) return <Music size={20} aria-hidden="true" />;
  if (mime.startsWith('video/')) return <Film size={20} aria-hidden="true" />;
  if (mime.includes('zip') || mime.includes('tar') || mime.includes('archive') || mime.includes('compressed')) {
    return <FileArchive size={20} aria-hidden="true" />;
  }
  if (mime.includes('pdf') || mime.includes('document') || mime.includes('text') || mime.includes('epub')) {
    return <FileText size={20} aria-hidden="true" />;
  }
  return <FilePlus2 size={20} aria-hidden="true" />;
}

export default function ProductMediaPickerModal({
  open,
  onOpenChange,
  title = 'Add files to your product',
  subtitle = 'Upload from your computer or reuse files already in your Media Library.',
  maxFiles = 20,
  maxFileBytes = 100 * 1024 * 1024,
  acceptedFileTypes = DEFAULT_ACCEPTED,
  alreadyAddedAssetIds = [],
  initialSelectedAssetIds = [],
  onAttachSelected,
  onUploadFromComputer,
  busy = false,
  singleMode = false,
  onSelectLibraryAsset,
}: ProductMediaPickerModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [loadedOnce, setLoadedOnce] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'audio' | 'video' | 'document'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>(initialSelectedAssetIds);
  const [isDragging, setIsDragging] = useState(false);

  // In single mode, force type filter to 'image' if acceptedFileTypes only has images
  const isImageOnly = useMemo(() => {
    if (!singleMode) return false;
    const types = acceptedFileTypes.toLowerCase();
    return (
      types.includes('image') &&
      !types.includes('audio') &&
      !types.includes('video') &&
      !types.includes('pdf') &&
      !types.includes('zip') &&
      !types.includes('doc')
    );
  }, [singleMode, acceptedFileTypes]);

  // Sync initial selection when modal opens
  useEffect(() => {
    if (open) {
      setSelectedIds(singleMode ? [] : initialSelectedAssetIds);
      setSearch('');
      setTypeFilter(isImageOnly ? 'image' : 'all');
      setLoadError('');
    }
  }, [open, initialSelectedAssetIds, singleMode, isImageOnly]);

  // Load Media Library assets when modal opens
  const fetchAssets = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await fetch('/api/workspace/media', { cache: 'no-store' });
      const payload = (await response.json().catch(() => ({}))) as {
        assets?: MediaAsset[];
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error || 'Could not load Media Library.');
      }
      setAssets(payload.assets ?? []);
      setLoadedOnce(true);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load Media Library.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open && !loadedOnce) {
      void fetchAssets();
    }
  }, [open, loadedOnce, fetchAssets]);

  // Filtered asset list — in image-only single mode, only show images
  const filteredAssets = useMemo(() => {
    const query = search.trim().toLowerCase();
    return assets.filter((asset) => {
      const mime = asset.contentType.toLowerCase();
      const matchesType = (() => {
        if (isImageOnly) return mime.startsWith('image/');
        return (
          typeFilter === 'all' ||
          (typeFilter === 'image'
            ? mime.startsWith('image/')
            : typeFilter === 'audio'
              ? mime.startsWith('audio/')
              : typeFilter === 'video'
                ? mime.startsWith('video/')
                : !mime.startsWith('image/') && !mime.startsWith('audio/') && !mime.startsWith('video/'))
        );
      })();
      const matchesSearch = !query || asset.name.toLowerCase().includes(query);
      return matchesType && matchesSearch;
    });
  }, [assets, search, typeFilter, isImageOnly]);

  // Selection toggle — in single mode, selecting immediately confirms
  const toggleSelect = useCallback(
    (assetId: string) => {
      if (alreadyAddedAssetIds.includes(assetId)) return;
      if (singleMode) {
        // Single mode: immediately fire callback and close
        const asset = assets.find((a) => a.id === assetId);
        if (asset && onSelectLibraryAsset) {
          onSelectLibraryAsset(asset);
        }
        onOpenChange(false);
        return;
      }
      setSelectedIds((current) => {
        if (current.includes(assetId)) {
          return current.filter((id) => id !== assetId);
        }
        if (alreadyAddedAssetIds.length + current.length >= maxFiles) {
          return current;
        }
        return [...current, assetId];
      });
    },
    [alreadyAddedAssetIds, maxFiles, singleMode, assets, onSelectLibraryAsset, onOpenChange],
  );

  // Handle local file uploads
  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const allFiles = Array.from(fileList);
    const files: File[] = singleMode ? (allFiles[0] ? [allFiles[0]] : []) : allFiles;
    if (files.length === 0) return;
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (onUploadFromComputer) {
      void onUploadFromComputer(files);
      onOpenChange(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesSelected(e.dataTransfer.files);
    }
  };

  const maxFilesRemaining = singleMode ? 1 : Math.max(0, maxFiles - alreadyAddedAssetIds.length);
  const isCapReached = !singleMode && selectedIds.length >= maxFilesRemaining;

  const handleConfirm = () => {
    if (selectedIds.length === 0 || busy) return;
    const selectedAssets = assets.filter((asset) => selectedIds.includes(asset.id));
    void onAttachSelected(selectedIds, selectedAssets);
  };

  // Filter pills — hidden in image-only single mode (no need to filter)
  const filterPills = isImageOnly
    ? []
    : ([
        { id: 'all', label: 'All' },
        { id: 'image', label: 'Images' },
        { id: 'audio', label: 'Audio' },
        { id: 'video', label: 'Video' },
        { id: 'document', label: 'Documents' },
      ] as const);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      describedBy="product-media-picker-desc"
      className="!max-h-[calc(100dvh_-_48px)] !w-[min(calc(100%_-_32px),_640px)] !max-w-[640px] !overflow-hidden !rounded-[20px] !border !border-[#dfe5e0] !bg-surface !p-0 !shadow-[0_24px_64px_rgba(10,34,23,0.16)]"
      overlayClassName="!z-40 !bg-[rgba(13,27,21,.34)] !p-6 max-[600px]:!p-3"
    >
      <div className="flex max-h-[calc(100dvh_-_48px)] flex-col">
        {/* Header */}
        <header className="flex items-start justify-between gap-4 border-b border-[#edf0ed] px-6 pt-[22px] pb-4 max-sm:px-4">
          <div>
            <h2 id="product-media-picker-title" className="m-0 text-[18px] font-bold tracking-[-0.02em] text-[#111827]">{title}</h2>
            <p id="product-media-picker-desc" className="mt-1 mb-0 text-[13px] leading-[1.45] text-[#64736a]">{subtitle}</p>
          </div>
          <button
            type="button"
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg border border-[#e1e7e2] bg-[#fbfcfb] p-0 text-[#55645c] transition-all duration-150 hover:border-[#c4d3c8] hover:bg-[#f1f5f2] hover:text-display-strong"
            aria-label="Close"
            onClick={() => onOpenChange(false)}
          >
            <X size={18} />
          </button>
        </header>

        {/* Upload from Computer Box */}
        <Input
          ref={fileInputRef}
          type="file"
          multiple={!singleMode}
          accept={acceptedFileTypes}
          onChange={(e) => handleFilesSelected(e.target.files)}
          hidden
        />
        <div
          role="button"
          tabIndex={0}
          className={`mx-6 mt-4 mb-3 flex cursor-pointer items-center gap-3.5 rounded-[13px] border-[1.5px] border-dashed px-[18px] py-3.5 transition-colors duration-150 max-sm:mx-4 ${isDragging ? 'border-display-strong bg-[#edf5f0]' : 'border-[#c8d8ce] bg-[#f8faf8] hover:border-display-strong hover:bg-[#edf5f0]'}`}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          aria-label="Upload files from computer"
        >
          <div className="grid size-[38px] shrink-0 place-items-center rounded-[10px] bg-[#e5f1ea] text-display-strong">
            <Upload size={20} />
          </div>
          <div>
            <strong className="block text-[13px] font-semibold text-[#111827]">Upload from computer</strong>
            <small className="mt-0.5 block text-[11px] text-[#69786f]">
              {singleMode
                ? `Choose an image from this device · up to ${Math.round(maxFileBytes / 1024 / 1024)} MB`
                : `Choose files from this device · up to ${Math.round(maxFileBytes / 1024 / 1024)} MB each`}
            </small>
          </div>
        </div>

        {/* Media Library Section */}
        <div className="flex items-center justify-between gap-3 px-6 pt-2 pb-1.5 max-sm:px-4">
          <div className="flex items-center gap-[7px] text-[12px] font-bold tracking-[0.02em] text-[#111827] uppercase">
            <FolderOpen size={17} />
            <span>Media Library</span>
          </div>
          <span className="text-[11px] text-[#79877f] max-sm:hidden">
            {singleMode
              ? 'Pick an existing image — no duplicate upload'
              : 'Select existing uploads without creating another copy'}
          </span>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex items-center gap-2.5 px-6 pb-3 max-sm:flex-col max-sm:items-stretch max-sm:px-4">
          <div className="relative flex min-w-0 flex-1 items-center">
            <Search size={16} className="pointer-events-none absolute left-3 text-[#7d8c83]" aria-hidden="true" />
            <Input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-[38px] w-full rounded-[9px] border border-[#dce4de] bg-surface pr-8 pl-[34px] text-[13px] text-[#111827] outline-none transition focus:border-[#087653] focus:shadow-[0_0_0_2px_rgba(8,118,83,0.12)]"
              placeholder="Search your files"
              aria-label="Search your files"
            />
            {search && (
              <button
                type="button"
                className="absolute right-2.5 grid size-5 cursor-pointer place-items-center rounded-full bg-[#eef2ef] text-[#5d6d63]"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {filterPills.length > 0 && (
            <div className="flex gap-[5px] overflow-x-auto max-sm:w-full" role="group" aria-label="Filter media by type">
              {filterPills.map(({ id, label }) => {
                const isActive = typeFilter === id;
                return (
                  <button
                    type="button"
                    key={id}
                    className={`shrink-0 cursor-pointer rounded-lg border px-[11px] py-1.5 text-[11px] leading-[1.2] font-semibold transition-all duration-150 ${isActive ? 'border-display-strong bg-display-strong text-surface' : 'border-[#dce4de] bg-surface text-[#111827] hover:border-[#c0d1c6] hover:bg-[#f7faf8]'}`}
                    aria-pressed={isActive}
                    onClick={() => setTypeFilter(id)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Error State */}
        {loadError && (
          <div className="mx-6 mb-3 flex items-center justify-between gap-3 rounded-lg border border-[#f3cbc7] bg-[#fff5f4] px-3 py-2.5 text-[12px] text-[#a1261e] max-sm:mx-4" role="alert">
            <span className="min-w-0 break-words">{loadError}</span>
            <button className="shrink-0 cursor-pointer font-semibold underline underline-offset-2" type="button" onClick={() => void fetchAssets()}>
              Try again
            </button>
          </div>
        )}

        {/* Assets List */}
        <div
          className="grid max-h-[290px] flex-1 gap-[7px] overflow-y-auto px-6 max-sm:px-4"
          aria-live="polite"
          aria-busy={loading}
        >
          {loading ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="flex animate-pulse items-center gap-3 rounded-[11px] border border-[#e5ebe6] p-3" aria-hidden="true">
                <span className="size-[18px] shrink-0 rounded bg-[#eef2ef]" />
                <span className="size-10 shrink-0 rounded-lg bg-[#eef2ef]" />
                <div className="min-w-0 flex-1 space-y-2">
                  <span className="block h-3 w-2/3 rounded bg-[#eef2ef]" />
                  <span className="block h-2.5 w-1/3 rounded bg-[#eef2ef]" />
                </div>
              </div>
            ))
          ) : filteredAssets.length > 0 ? (
            filteredAssets.map((asset) => {
              const isAlreadyAdded = !singleMode && alreadyAddedAssetIds.includes(asset.id);
              const isSelected = selectedIds.includes(asset.id);
              const isDisabled = isAlreadyAdded || (!singleMode && isCapReached && !isSelected) || busy;

              return (
                <label
                  key={asset.id}
                  className={`flex items-center gap-3 rounded-[11px] border px-3 py-[9px] transition-colors duration-150 ${isAlreadyAdded ? 'cursor-not-allowed border-[#e2e8e4] bg-[#f5f7f5] opacity-70' : isSelected ? 'border-[#087653] bg-[#f1f8f4]' : 'border-[#e5ebe6] bg-surface hover:border-[#b7cebf] hover:bg-[#f9fbf9]'} ${isDisabled ? 'cursor-not-allowed opacity-60' : ''} ${singleMode ? 'cursor-pointer' : ''}`}
                  onClick={singleMode ? () => toggleSelect(asset.id) : undefined}
                >
                  {!singleMode && (
                    <Input
                      type="checkbox"
                      className="sr-only"
                      checked={isSelected || isAlreadyAdded}
                      disabled={isDisabled}
                      onChange={() => toggleSelect(asset.id)}
                    />
                  )}

                  {/* Checkbox — hidden in single mode */}
                  {!singleMode && (
                    <div
                      className={`grid size-[18px] shrink-0 place-items-center rounded-[5px] border-[1.5px] transition-all duration-100 ${
                        isAlreadyAdded
                          ? 'border-[#087653] bg-[#087653] text-surface'
                          : isSelected
                            ? 'border-[#087653] bg-[#087653] text-surface'
                            : 'border-[#c2cec6] bg-surface'
                      } ${isDisabled ? 'opacity-60' : ''}`}
                      aria-hidden="true"
                    >
                      {(isSelected || isAlreadyAdded) && (
                        <Check size={12} strokeWidth={3} />
                      )}
                    </div>
                  )}

                  {/* Thumbnail / Type Icon */}
                  <div className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#eef3ef] text-[#55665c]">
                    {asset.previewUrl ? (
                      <img src={asset.previewUrl} alt="" loading="lazy" className="size-full object-cover" />
                    ) : (
                      getAssetIcon(asset.contentType)
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="min-w-0 flex-1">
                    <strong title={asset.name} className="block overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-semibold text-[#111827]">{asset.name}</strong>
                    <small className="mt-0.5 block text-[11px] text-[#728177]">
                      {asset.contentType} · {formatFileSize(asset.sizeBytes)}
                    </small>
                  </div>

                  {/* Status Badge */}
                  {isAlreadyAdded && (
                    <span className="rounded-md bg-[#e5ebe6] px-2 py-[3px] text-[10px] font-bold tracking-[0.04em] text-[#56645c] uppercase">Added</span>
                  )}
                  {isSelected && !isAlreadyAdded && !singleMode && (
                    <span className="rounded-md bg-[#d8f1e2] px-2 py-[3px] text-[10px] font-bold tracking-[0.04em] text-display-strong uppercase">Selected</span>
                  )}
                  {singleMode && (
                    <span className="rounded-md bg-[#e6f3ec] px-2 py-[3px] text-[10px] font-bold tracking-[0.04em] text-[#087653] uppercase">Use</span>
                  )}
                </label>
              );
            })
          ) : (
            <div className="px-4 py-9 text-center text-[13px] text-[#74837a]">
              {assets.length === 0 ? (
                <p>No files in your Media Library yet. Upload files above to get started.</p>
              ) : (
                <p>No files match &ldquo;{search}&rdquo; in this category.</p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="flex items-center justify-between gap-4 border-t border-[#edf0ed] bg-[#fbfcfb] px-6 py-4 max-sm:flex-col max-sm:items-stretch max-sm:px-4">
          <div className="text-[12px] text-[#64736a] [&_strong]:text-[#111827]">
            {singleMode ? (
              <span>Click a file to use it, or upload a new image above.</span>
            ) : selectedIds.length > 0 ? (
              <span>
                <strong>{selectedIds.length}</strong> {selectedIds.length === 1 ? 'file' : 'files'} selected
                {alreadyAddedAssetIds.length > 0 && ` (${alreadyAddedAssetIds.length} already attached)`}
              </span>
            ) : (
              <span>
                Select up to {maxFilesRemaining} {maxFilesRemaining === 1 ? 'file' : 'files'}
              </span>
            )}
          </div>
          <div className="flex items-center justify-end gap-2.5 max-sm:items-stretch">
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
              disabled={busy}
            >
              Cancel
            </Button>
            {!singleMode && (
              <button
                type="button"
                className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[9px] bg-brand px-4 text-[13px] leading-none font-semibold text-surface transition-colors hover:bg-[#00543d] disabled:cursor-not-allowed disabled:opacity-55"
                disabled={selectedIds.length === 0 || busy}
                onClick={handleConfirm}
              >
                {busy ? (
                  <>
                    Adding… <LoaderCircle size={15} className="animate-spin" />
                  </>
                ) : selectedIds.length > 0 ? (
                  `Add selected (${selectedIds.length})`
                ) : (
                  'Add selected'
                )}
              </button>
            )}
          </div>
        </footer>
      </div>
    </Dialog>
  );
}
