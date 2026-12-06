import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  Film,
  Image as ImageIcon,
  Loader2,
  LogOut,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { formatDateIST, formatTimeIST } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';
import {
  ApiError,
  clearAuthSession,
  deleteMediaItem,
  fetchMediaLibrary,
  getAuthSession,
  MediaItemType,
  MediaLibraryItem,
  uploadMediaFiles,
} from '@/src/services/api';

type PreviewScenario = 'populated' | 'empty' | 'error';
type TypeFilter = 'all' | MediaItemType;

function formatStorageUsageLabel(bytes: number): string {
  if (bytes === 0) return '0 GB';
  if (bytes >= 1_000_000_000) {
    return `${(bytes / 1_000_000_000).toFixed(1)} GB`;
  }
  return `${(bytes / 1_000_000).toFixed(0)} MB`;
}

function getTypeLabel(type: MediaItemType): string {
  if (type === 'video') return 'Video';
  if (type === 'ai-generated') return 'AI-generated';
  return 'Image';
}

function EmptyMediaIllustration() {
  return (
    <svg
      viewBox="0 0 220 140"
      className="mx-auto h-36 w-56"
      fill="none"
      aria-hidden="true"
    >
      {/* Back card */}
      <rect
        x="26"
        y="24"
        width="104"
        height="78"
        rx="8"
        transform="rotate(-6 26 24)"
        fill="#F1F5F9"
        stroke="#CBD5E1"
        strokeWidth="1.5"
      />
      {/* Front main frame */}
      <rect
        x="58"
        y="26"
        width="116"
        height="86"
        rx="8"
        fill="#FFFFFF"
        stroke="#0F766E"
        strokeWidth="1.75"
      />
      {/* Inner image area */}
      <rect x="68" y="36" width="96" height="54" rx="4" fill="#F0FDFA" />
      {/* Sun */}
      <circle cx="90" cy="54" r="7" fill="#F59E0B" />
      {/* Mountain ridge */}
      <path
        d="M72 86L96 63L114 78L130 61L158 86H72Z"
        fill="#0F766E"
        fillOpacity="0.85"
      />
      {/* Caption bars */}
      <rect x="68" y="96" width="52" height="6" rx="3" fill="#CBD5E1" />
      <rect x="128" y="96" width="24" height="6" rx="3" fill="#E2E8F0" />
      {/* Floating upload badge */}
      <circle
        cx="176"
        cy="34"
        r="16"
        fill="#0F766E"
        stroke="#FFFFFF"
        strokeWidth="3"
      />
      <path
        d="M176 40V28M176 28L171.5 32.5M176 28L180.5 32.5"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MediaThumbnail({
  item,
}: {
  item: MediaLibraryItem;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
      {!failed ? (
        <img
          src={item.thumbnailUrl}
          alt={item.alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center text-slate-400">
          {item.type === 'video' ? (
            <Film className="h-7 w-7" aria-hidden="true" />
          ) : (
            <ImageIcon className="h-7 w-7" aria-hidden="true" />
          )}
          <span className="mt-1 text-xs">{getTypeLabel(item.type)}</span>
        </div>
      )}

      {item.type === 'video' && (
        <>
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/20">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow-sm">
              <Play className="h-4 w-4 ml-0.5" aria-hidden="true" />
            </span>
          </div>
          {item.duration && (
            <span className="absolute bottom-2 right-2 rounded bg-slate-900/80 px-1.5 py-0.5 text-[11px] font-medium text-white tabular-nums">
              {item.duration}
            </span>
          )}
        </>
      )}

      {item.type === 'ai-generated' && (
        <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded bg-white/95 px-2 py-0.5 text-[11px] font-medium text-amber-900 border border-amber-200">
          <Sparkles className="h-3 w-3 text-[#F59E0B]" aria-hidden="true" />
          AI
        </span>
      )}
    </div>
  );
}

export function MediaLibraryPage() {
  const navigate = useNavigate();
  const session = getAuthSession();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [scenario, setScenario] = useState<PreviewScenario>('populated');
  const [items, setItems] = useState<MediaLibraryItem[]>([]);
  const [storageUsedBytes, setStorageUsedBytes] = useState<number>(0);
  const [storageQuotaBytes, setStorageQuotaBytes] = useState<number>(
    5 * 1000 * 1000 * 1000
  );

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Filters
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Upload state
  const [isDragActive, setIsDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Preview Modal state
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadLibrary = useCallback(async (mode: PreviewScenario) => {
    setIsLoading(true);
    setErrorMessage(null);
    setSelectedItemId(null);
    setConfirmDeleteId(null);
    try {
      const res = await fetchMediaLibrary({
        simulateEmpty: mode === 'empty',
        simulateError: mode === 'error',
      });
      setItems(res.items);
      setStorageUsedBytes(res.storageUsedBytes);
      setStorageQuotaBytes(res.storageQuotaBytes);
    } catch (err) {
      setItems([]);
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : 'Unable to load your media library right now.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLibrary(scenario);
  }, [loadLibrary, scenario]);

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login', { replace: true });
  };

  const handleFilesSelected = async (fileList: FileList | File[]) => {
    setUploadError(null);
    setBannerMessage(null);
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const allowedPrefixes = ['image/png', 'image/jpeg', 'image/webp', 'video/mp4', 'video/quicktime'];
    const valid = files.filter(
      (f) =>
        allowedPrefixes.includes(f.type) ||
        f.type.startsWith('image/') ||
        f.type.startsWith('video/')
    );

    if (valid.length === 0) {
      setUploadError('Upload PNG, JPG, WebP images or MP4/MOV videos.');
      return;
    }

    setIsUploading(true);
    try {
      const res = await uploadMediaFiles(valid);
      if (scenario === 'empty') {
        setScenario('populated');
      } else {
        setItems((prev) => [...res.uploaded, ...prev]);
        setStorageUsedBytes(res.storageUsedBytes);
      }
      setBannerMessage(
        res.uploaded.length === 1
          ? `Uploaded "${res.uploaded[0].filename}".`
          : `Uploaded ${res.uploaded.length} files to your media library.`
      );
    } catch (err) {
      setUploadError(
        err instanceof ApiError
          ? err.message
          : 'Could not upload selected files.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesSelected(e.dataTransfer.files);
    }
  };

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (query && !item.filename.toLowerCase().includes(query)) return false;
      if (dateFrom && item.uploadedDateKey < dateFrom) return false;
      if (dateTo && item.uploadedDateKey > dateTo) return false;
      return true;
    });
  }, [items, typeFilter, searchQuery, dateFrom, dateTo]);

  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedItemId) ?? null,
    [items, selectedItemId]
  );

  const handleDownload = (item: MediaLibraryItem) => {
    const anchor = document.createElement('a');
    anchor.href = item.url;
    anchor.download = item.filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setBannerMessage(`Started download for "${item.filename}".`);
  };

  const handleDelete = async (item: MediaLibraryItem) => {
    setIsDeleting(true);
    setBannerMessage(null);
    try {
      const res = await deleteMediaItem(item.id);
      setItems((prev) => prev.filter((i) => i.id !== res.deletedId));
      setStorageUsedBytes(res.storageUsedBytes);
      setSelectedItemId(null);
      setConfirmDeleteId(null);
      setBannerMessage(`Deleted "${item.filename}" from media library.`);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleUseInPost = (item: MediaLibraryItem) => {
    navigate('/posts/new', {
      state: {
        mediaToAttach: {
          id: item.id,
          url: item.thumbnailUrl,
          alt: item.alt,
          source: item.type === 'ai-generated' ? 'ai' : 'upload',
        },
      },
    });
  };

  const hasActiveFilters =
    typeFilter !== 'all' ||
    searchQuery.trim().length > 0 ||
    dateFrom.length > 0 ||
    dateTo.length > 0;

  const storagePercent = Math.min(
    100,
    Math.round((storageUsedBytes / storageQuotaBytes) * 100)
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,video/mp4,video/quicktime"
        multiple
        className="sr-only"
        onChange={(e) => {
          if (e.target.files) {
            handleFilesSelected(e.target.files);
            e.target.value = '';
          }
        }}
      />

      {/* Top Bar: 3-Zone Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <Link to="/dashboard" className="shrink-0">
            <BrandMark variant="dark" size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link
              to="/dashboard"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Dashboard
            </Link>
            <Link
              to="/calendar"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Calendar
            </Link>
            <Link
              to="/history"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Post history
            </Link>
            <Link
              to="/media"
              className="text-slate-900 hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Media library
            </Link>
            <Link
              to="/settings/business-profile"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Settings
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {session ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Log out
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/login')}
                className="whitespace-nowrap shrink-0"
              >
                Log in
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 space-y-6">
        {/* Page Title & Top-Right Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-600">
              {session?.user.businessName ?? 'SpiceCraft Foods Pvt. Ltd.'}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Media library
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex items-center rounded-md border border-slate-200 bg-white p-1"
              role="group"
              aria-label="Media library state"
            >
              {(
                [
                  { id: 'populated', label: 'Active' },
                  { id: 'empty', label: 'Empty' },
                  { id: 'error', label: 'Error' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setBannerMessage(null);
                    setScenario(opt.id);
                  }}
                  className={cn(
                    'px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0',
                    scenario === opt.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => loadLibrary(scenario)}
              disabled={isLoading}
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', isLoading && 'animate-spin')}
                aria-hidden="true"
              />
              Refresh
            </Button>

            <Button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              {isUploading ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  Upload media
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Storage Usage Bar */}
        <section
          aria-label="Storage usage"
          className="rounded-lg border border-slate-200 bg-white p-5 space-y-2.5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <div>
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatStorageUsageLabel(storageUsedBytes)}
              </span>{' '}
              <span className="text-slate-600 tabular-nums">
                of 5 GB used
              </span>
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {storagePercent}% used · {items.length}{' '}
              {items.length === 1 ? 'file' : 'files'}
            </span>
          </div>

          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={storagePercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Media storage used"
          >
            <div
              className={cn(
                'h-full rounded-full transition-all duration-300',
                storagePercent >= 80 ? 'bg-[#F59E0B]' : 'bg-[#0F766E]'
              )}
              style={{ width: `${storagePercent}%` }}
            />
          </div>
        </section>

        {/* Banners */}
        {bannerMessage && (
          <Alert variant="success" className="items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
              <AlertDescription>{bannerMessage}</AlertDescription>
            </div>
            <button
              type="button"
              onClick={() => setBannerMessage(null)}
              aria-label="Dismiss message"
              className="text-emerald-700 hover:text-emerald-900"
            >
              <X className="h-4 w-4" />
            </button>
          </Alert>
        )}

        {uploadError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
            <AlertDescription>{uploadError}</AlertDescription>
          </Alert>
        )}

        {/* Loading Skeletons */}
        {isLoading && (
          <div
            className="space-y-6"
            aria-busy="true"
            aria-label="Loading media library"
          >
            <div className="h-16 rounded-lg border border-slate-200 bg-white animate-pulse" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-white overflow-hidden"
                >
                  <div className="aspect-[4/3] bg-slate-100 animate-pulse" />
                  <div className="p-3.5 space-y-2">
                    <div className="h-4 w-3/4 rounded bg-slate-200 animate-pulse" />
                    <div className="h-3 w-1/2 rounded bg-slate-100 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {!isLoading && errorMessage && (
          <Alert variant="destructive" className="items-center justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
              <div>
                <AlertTitle>Could not load media library</AlertTitle>
                <AlertDescription className="mt-1">
                  {errorMessage}
                </AlertDescription>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setScenario('populated');
                loadLibrary('populated');
              }}
              className="shrink-0 bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </Alert>
        )}

        {/* Empty State with Illustration */}
        {!isLoading && !errorMessage && items.length === 0 && (
          <section
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragActive(true);
            }}
            onDragLeave={() => setIsDragActive(false)}
            onDrop={handleDrop}
            className={cn(
              'rounded-lg border-2 border-dashed bg-white px-6 py-14 text-center transition-colors',
              isDragActive ? 'border-[#0F766E] bg-teal-50/40' : 'border-slate-300'
            )}
          >
            <EmptyMediaIllustration />
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              No media files yet
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
              Upload product photos, short videos, or AI visuals here to reuse
              them across your Facebook, Instagram, and WhatsApp posts.
            </p>
            <div className="mt-6 flex justify-center">
              <Button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Upload your first image
              </Button>
            </div>
          </section>
        )}

        {/* Populated Media Library */}
        {!isLoading && !errorMessage && items.length > 0 && (
          <div className="space-y-5">
            {/* Drag-and-Drop Upload Strip */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragActive(true);
              }}
              onDragLeave={() => setIsDragActive(false)}
              onDrop={handleDrop}
              className={cn(
                'rounded-lg border-2 border-dashed px-5 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between transition-colors',
                isDragActive
                  ? 'border-[#0F766E] bg-teal-50/60'
                  : 'border-slate-300 bg-white'
              )}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-teal-50 text-[#0F766E]">
                  <Upload className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    Drag and drop images or videos here
                  </p>
                  <p className="text-xs text-slate-500">
                    Supports PNG, JPG, WebP, MP4, and MOV files
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="shrink-0"
              >
                Choose files
              </Button>
            </div>

            {/* Filters Bar: Type, Date Range, Search */}
            <section
              aria-label="Filter media files"
              className="rounded-lg border border-slate-200 bg-white p-4 space-y-3"
            >
              <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                {/* Type Filter */}
                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-slate-500">
                    Type
                  </span>
                  <div
                    className="inline-flex flex-wrap items-center rounded-md border border-slate-200 bg-slate-50 p-1 gap-1"
                    role="group"
                    aria-label="Filter by media type"
                  >
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'image', label: 'Images' },
                        { id: 'video', label: 'Videos' },
                        { id: 'ai-generated', label: 'AI-generated' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTypeFilter(opt.id)}
                        className={cn(
                          'px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap',
                          typeFilter === opt.id
                            ? 'bg-[#0F766E] text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Search & Date Range */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:flex lg:items-end">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="media-date-from"
                      className="text-xs text-slate-500"
                    >
                      From date
                    </Label>
                    <Input
                      id="media-date-from"
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      className="h-9 text-xs tabular-nums"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="media-date-to"
                      className="text-xs text-slate-500"
                    >
                      To date
                    </Label>
                    <Input
                      id="media-date-to"
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      className="h-9 text-xs tabular-nums"
                    />
                  </div>

                  <div className="space-y-1.5 min-w-[210px]">
                    <Label
                      htmlFor="media-search"
                      className="text-xs text-slate-500"
                    >
                      Search filename
                    </Label>
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400"
                        aria-hidden="true"
                      />
                      <Input
                        id="media-search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search files..."
                        className="h-9 pl-8 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {hasActiveFilters && (
                <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                  <span className="tabular-nums">
                    Showing {filteredItems.length} of {items.length} files
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setTypeFilter('all');
                      setSearchQuery('');
                      setDateFrom('');
                      setDateTo('');
                    }}
                    className="font-medium text-[#0F766E] hover:underline"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </section>

            {/* Thumbnail Grid or Filtered Empty State */}
            {filteredItems.length === 0 ? (
              <section className="rounded-lg border border-slate-200 bg-white px-6 py-10 text-center">
                <h2 className="text-base font-semibold text-slate-900">
                  No files match your filters
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Adjust your search term, file type, or date range to see your
                  media.
                </p>
                <div className="mt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setTypeFilter('all');
                      setSearchQuery('');
                      setDateFrom('');
                      setDateTo('');
                    }}
                  >
                    Clear filters
                  </Button>
                </div>
              </section>
            ) : (
              <section
                aria-label="Media files grid"
                className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                {filteredItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setConfirmDeleteId(null);
                      setSelectedItemId(item.id);
                    }}
                    className="group rounded-lg border border-slate-200 bg-white overflow-hidden text-left transition-colors hover:border-[#0F766E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                  >
                    <MediaThumbnail item={item} />
                    <div className="p-3.5 space-y-1">
                      <p
                        title={item.filename}
                        className="text-sm font-medium text-slate-900 truncate"
                      >
                        {item.filename}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                        <span>{getTypeLabel(item.type)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{item.sizeLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatDateIST(item.uploadedAt)}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </section>
            )}
          </div>
        )}
      </main>

      {/* Preview Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="media-preview-title"
        >
          <div className="w-full max-w-2xl rounded-lg border border-slate-200 bg-white shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2
                  id="media-preview-title"
                  className="text-base font-semibold text-slate-900 truncate"
                >
                  {selectedItem.filename}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                  {getTypeLabel(selectedItem.type)} · {selectedItem.sizeLabel} ·{' '}
                  Uploaded {formatDateIST(selectedItem.uploadedAt)} at{' '}
                  {formatTimeIST(selectedItem.uploadedAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedItemId(null);
                  setConfirmDeleteId(null);
                }}
                aria-label="Close preview"
                className="text-slate-400 hover:text-slate-700 shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Preview Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="relative overflow-hidden rounded-md border border-slate-200 bg-slate-100">
                {selectedItem.type === 'video' &&
                selectedItem.url.startsWith('blob:') ? (
                  <video
                    src={selectedItem.url}
                    controls
                    className="max-h-96 w-full bg-slate-900"
                  />
                ) : (
                  <>
                    <img
                      src={selectedItem.thumbnailUrl}
                      alt={selectedItem.alt}
                      referrerPolicy="no-referrer"
                      className="max-h-96 w-full object-contain bg-slate-900/5"
                    />
                    {selectedItem.type === 'video' && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/35 text-white">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-900 shadow">
                          <Play className="h-5 w-5 ml-0.5" aria-hidden="true" />
                        </span>
                        <span className="mt-2 text-xs font-medium tabular-nums">
                          Video preview ({selectedItem.duration ?? '0:24'})
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>

              <dl className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-3 border-t border-slate-100 pt-4">
                <div>
                  <dt className="text-slate-500">File type</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {getTypeLabel(selectedItem.type)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Size</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 tabular-nums">
                    {selectedItem.sizeLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Dimensions</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 tabular-nums">
                    {selectedItem.dimensions ?? '1600 × 1200 px'}
                  </dd>
                </div>
              </dl>

              {confirmDeleteId === selectedItem.id && (
                <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs font-medium text-red-800">
                    Delete "{selectedItem.filename}" permanently from your
                    library?
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmDeleteId(null)}
                      disabled={isDeleting}
                      className="bg-white"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleDelete(selectedItem)}
                      disabled={isDeleting}
                      className="bg-red-600 text-white hover:bg-red-700"
                    >
                      {isDeleting ? 'Deleting...' : 'Confirm delete'}
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer Actions */}
            <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload(selectedItem)}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmDeleteId(selectedItem.id)}
                  disabled={isDeleting}
                  className="text-red-700 border-red-200 hover:bg-red-50 hover:border-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </Button>
              </div>

              <Button
                type="button"
                onClick={() => handleUseInPost(selectedItem)}
              >
                Use in post
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
