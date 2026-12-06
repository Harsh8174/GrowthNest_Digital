import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  History,
  Loader2,
  LogOut,
  RefreshCw,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import {
  formatDateIST,
  formatIndianNumber,
  formatTimeIST,
} from '@/src/lib/format';
import { cn } from '@/src/lib/utils';
import {
  ApiError,
  clearAuthSession,
  fetchPostHistory,
  getAuthSession,
  PostHistoryItem,
  PostHistoryPlatform,
  PostHistoryStatus,
  retryFailedHistoryPost,
} from '@/src/services/api';

type PreviewScenario = 'populated' | 'empty' | 'error';
type PlatformFilter = 'All' | PostHistoryPlatform;
type StatusFilter = 'All' | PostHistoryStatus;
type SortColumn =
  | 'publishedAt'
  | 'platform'
  | 'caption'
  | 'status'
  | 'reach'
  | 'likes'
  | 'comments';
type SortDirection = 'asc' | 'desc';

const PAGE_SIZE = 20;

const PLATFORM_OPTIONS: PlatformFilter[] = [
  'All',
  'Facebook',
  'Instagram',
  'WhatsApp',
];

const STATUS_OPTIONS: StatusFilter[] = [
  'All',
  'Published',
  'Failed',
  'Deleted',
];

function escapeCsvField(value: string | number | undefined): string {
  const str = value === undefined || value === null ? '' : String(value);
  const cleaned = str.replace(/\r?\n/g, ' ');
  if (/[",]/.test(cleaned)) {
    return `"${cleaned.replace(/"/g, '""')}"`;
  }
  return cleaned;
}

function StatusDisplay({ status }: { status: PostHistoryStatus }) {
  if (status === 'Published') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Published
      </span>
    );
  }
  if (status === 'Failed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Failed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 whitespace-nowrap">
      <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      Deleted
    </span>
  );
}

function SortIcon({
  column,
  activeColumn,
  direction,
}: {
  column: SortColumn;
  activeColumn: SortColumn;
  direction: SortDirection;
}) {
  if (column !== activeColumn) {
    return (
      <ArrowUpDown
        className="h-3.5 w-3.5 text-slate-400 shrink-0"
        aria-hidden="true"
      />
    );
  }
  return direction === 'asc' ? (
    <ArrowUp className="h-3.5 w-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
  ) : (
    <ArrowDown
      className="h-3.5 w-3.5 text-[#0F766E] shrink-0"
      aria-hidden="true"
    />
  );
}

export function PostHistoryPage() {
  const navigate = useNavigate();
  const session = getAuthSession();

  const [scenario, setScenario] = useState<PreviewScenario>('populated');
  const [items, setItems] = useState<PostHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Filters
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  // Sorting
  const [sortColumn, setSortColumn] = useState<SortColumn>('publishedAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Pagination (20 rows per page)
  const [currentPage, setCurrentPage] = useState(1);

  // Retry tracking
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const loadHistory = useCallback(async (mode: PreviewScenario) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const result = await fetchPostHistory({
        simulateEmpty: mode === 'empty',
        simulateError: mode === 'error',
      });
      setItems(result);
    } catch (err) {
      if (err instanceof ApiError) {
        setLoadError(err.message);
      } else {
        setLoadError('Unable to load post history. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory(scenario);
  }, [loadHistory, scenario]);

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login');
  };

  const handleScenarioChange = (next: PreviewScenario) => {
    setActionBanner(null);
    setActionError(null);
    setCurrentPage(1);
    setScenario(next);
  };

  const hasActiveFilters =
    Boolean(dateFrom) ||
    Boolean(dateTo) ||
    platformFilter !== 'All' ||
    statusFilter !== 'All';

  const handleResetFilters = () => {
    setDateFrom('');
    setDateTo('');
    setPlatformFilter('All');
    setStatusFilter('All');
    setCurrentPage(1);
  };

  const handleSort = (column: SortColumn) => {
    setCurrentPage(1);
    if (sortColumn === column) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(column);
      // Numeric & date columns default descending; text columns default ascending
      setSortDirection(
        column === 'publishedAt' ||
          column === 'reach' ||
          column === 'likes' ||
          column === 'comments'
          ? 'desc'
          : 'asc'
      );
    }
  };

  const filteredAndSortedItems = useMemo(() => {
    const filtered = items.filter((item) => {
      if (platformFilter !== 'All' && item.platform !== platformFilter) {
        return false;
      }
      if (statusFilter !== 'All' && item.status !== statusFilter) {
        return false;
      }
      if (dateFrom && item.dateKey < dateFrom) {
        return false;
      }
      if (dateTo && item.dateKey > dateTo) {
        return false;
      }
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortColumn) {
        case 'publishedAt':
          cmp =
            new Date(a.publishedAt).getTime() -
            new Date(b.publishedAt).getTime();
          break;
        case 'platform':
          cmp = a.platform.localeCompare(b.platform);
          break;
        case 'caption':
          cmp = a.caption.localeCompare(b.caption);
          break;
        case 'status':
          cmp = a.status.localeCompare(b.status);
          break;
        case 'reach':
          cmp = a.reach - b.reach;
          break;
        case 'likes':
          cmp = a.likes - b.likes;
          break;
        case 'comments':
          cmp = a.comments - b.comments;
          break;
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });

    return sorted;
  }, [
    items,
    platformFilter,
    statusFilter,
    dateFrom,
    dateTo,
    sortColumn,
    sortDirection,
  ]);

  const totalRows = filteredAndSortedItems.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedItems = useMemo(() => {
    const start = (safeCurrentPage - 1) * PAGE_SIZE;
    return filteredAndSortedItems.slice(start, start + PAGE_SIZE);
  }, [filteredAndSortedItems, safeCurrentPage]);

  const pageStartIndex =
    totalRows === 0 ? 0 : (safeCurrentPage - 1) * PAGE_SIZE + 1;
  const pageEndIndex = Math.min(safeCurrentPage * PAGE_SIZE, totalRows);

  const handleRetryPost = async (item: PostHistoryItem) => {
    setRetryingId(item.id);
    setActionBanner(null);
    setActionError(null);
    try {
      const updated = await retryFailedHistoryPost(item.id);
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? updated : row))
      );
      setActionBanner(
        `Retried and published ${item.platform} post ("${item.caption.slice(0, 48)}...").`
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setActionError(err.message);
      } else {
        setActionError('Could not retry publishing this post. Please try again.');
      }
    } finally {
      setRetryingId(null);
    }
  };

  const handleExportCsv = () => {
    if (filteredAndSortedItems.length === 0) return;

    const headers = [
      'Date published (IST)',
      'Time (IST)',
      'Platform',
      'Caption preview',
      'Status',
      'Failure reason',
      'Reach',
      'Likes',
      'Comments',
    ];

    const rows = filteredAndSortedItems.map((item) => [
      escapeCsvField(formatDateIST(item.publishedAt)),
      escapeCsvField(formatTimeIST(item.publishedAt)),
      escapeCsvField(item.platform),
      escapeCsvField(item.caption),
      escapeCsvField(item.status),
      escapeCsvField(item.failureReason ?? ''),
      escapeCsvField(item.reach),
      escapeCsvField(item.likes),
      escapeCsvField(item.comments),
    ]);

    const csvContent =
      '\uFEFF' +
      [headers.map(escapeCsvField).join(','), ...rows.map((r) => r.join(','))].join(
        '\r\n'
      );

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'growthnest-post-history-2026-12-06.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setActionError(null);
    setActionBanner(
      `Exported ${filteredAndSortedItems.length} post ${filteredAndSortedItems.length === 1 ? 'row' : 'rows'} to CSV.`
    );
  };

  const failedCount = useMemo(
    () => items.filter((item) => item.status === 'Failed').length,
    [items]
  );

  const getAriaSort = (
    column: SortColumn
  ): 'ascending' | 'descending' | 'none' => {
    if (sortColumn !== column) return 'none';
    return sortDirection === 'asc' ? 'ascending' : 'descending';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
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
              className="text-slate-900 hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Post history
            </Link>
            <Link
              to="/media"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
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

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
        {/* Page Heading + Primary Actions */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{session?.user.businessName ?? 'SpiceCraft Foods Pvt. Ltd.'}</span>
              <span aria-hidden="true">·</span>
              <span>Asia/Kolkata (IST)</span>
              {!isLoading && failedCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-red-700 tabular-nums">
                    {failedCount} {failedCount === 1 ? 'post needs' : 'posts need'} retry
                  </span>
                </>
              )}
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Post history
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Review published, failed, and deleted posts across your connected channels, retry failed deliveries, or export logs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex items-center rounded-md border border-slate-200 bg-white p-0.5 text-xs"
              role="group"
              aria-label="Preview state"
            >
              {(['populated', 'empty', 'error'] as PreviewScenario[]).map(
                (mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => handleScenarioChange(mode)}
                    className={cn(
                      'rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0',
                      scenario === mode
                        ? 'bg-[#0F766E] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    )}
                  >
                    {mode === 'populated'
                      ? 'Active'
                      : mode === 'empty'
                        ? 'Empty'
                        : 'Error'}
                  </button>
                )
              )}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => loadHistory(scenario)}
              disabled={isLoading}
              className="whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', isLoading && 'animate-spin')}
                aria-hidden="true"
              />
              Refresh
            </Button>

            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={handleExportCsv}
              disabled={isLoading || filteredAndSortedItems.length === 0}
              className="whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export to CSV
            </Button>
          </div>
        </div>

        {/* Feedback Banners */}
        {actionBanner && (
          <Alert variant="success" className="mt-5">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <AlertTitle>Update saved</AlertTitle>
                <AlertDescription>{actionBanner}</AlertDescription>
              </div>
              <button
                type="button"
                onClick={() => setActionBanner(null)}
                aria-label="Dismiss message"
                className="text-emerald-800 hover:text-emerald-950 p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </Alert>
        )}

        {actionError && (
          <Alert variant="destructive" className="mt-5">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <AlertTitle>Action failed</AlertTitle>
                <AlertDescription>{actionError}</AlertDescription>
              </div>
              <button
                type="button"
                onClick={() => setActionError(null)}
                aria-label="Dismiss error"
                className="text-red-800 hover:text-red-950 p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </Alert>
        )}

        {/* Filters Bar */}
        <section
          aria-label="Filter post history"
          className="mt-5 rounded-lg border border-slate-200 bg-white p-4"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-2">
              <Label htmlFor="history-date-from" className="text-xs text-slate-600">
                From date
              </Label>
              <Input
                id="history-date-from"
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setCurrentPage(1);
                }}
                className="mt-1.5 h-9 text-sm tabular-nums"
              />
            </div>

            <div className="lg:col-span-2">
              <Label htmlFor="history-date-to" className="text-xs text-slate-600">
                To date
              </Label>
              <Input
                id="history-date-to"
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setCurrentPage(1);
                }}
                className="mt-1.5 h-9 text-sm tabular-nums"
              />
            </div>

            <div className="lg:col-span-3">
              <Label htmlFor="history-platform" className="text-xs text-slate-600">
                Platform
              </Label>
              <select
                id="history-platform"
                value={platformFilter}
                onChange={(e) => {
                  setPlatformFilter(e.target.value as PlatformFilter);
                  setCurrentPage(1);
                }}
                className="mt-1.5 flex h-9 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
              >
                {PLATFORM_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option === 'All' ? 'All platforms' : option}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-4">
              <span className="block text-xs font-medium text-slate-600">
                Status
              </span>
              <div
                className="mt-1.5 inline-flex w-full flex-wrap rounded-md border border-slate-200 bg-slate-100 p-0.5 sm:w-auto"
                role="group"
                aria-label="Filter by status"
              >
                {STATUS_OPTIONS.map((statusOpt) => (
                  <button
                    key={statusOpt}
                    type="button"
                    onClick={() => {
                      setStatusFilter(statusOpt);
                      setCurrentPage(1);
                    }}
                    className={cn(
                      'flex-1 rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:flex-initial',
                      statusFilter === statusOpt
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    )}
                  >
                    {statusOpt}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-1 flex lg:justify-end">
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleResetFilters}
                  className="h-9 text-xs text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
        </section>

        {/* Table Card */}
        <section className="mt-5 rounded-lg border border-slate-200 bg-white overflow-hidden">
          {loadError ? (
            <div className="p-6">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                <AlertTitle>Could not load post history</AlertTitle>
                <AlertDescription>{loadError}</AlertDescription>
              </Alert>
              <div className="mt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => loadHistory(scenario)}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Try again
                </Button>
              </div>
            </div>
          ) : isLoading ? (
            <div aria-busy="true" aria-label="Loading post history">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 flex items-center justify-between">
                <div className="h-4 w-40 rounded bg-slate-200 animate-pulse" />
                <div className="h-4 w-24 rounded bg-slate-200 animate-pulse" />
              </div>
              <div className="divide-y divide-slate-200">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-4 px-4 py-4 items-center animate-pulse"
                  >
                    <div className="col-span-2 space-y-1.5">
                      <div className="h-3.5 w-24 rounded bg-slate-200" />
                      <div className="h-3 w-16 rounded bg-slate-100" />
                    </div>
                    <div className="col-span-2">
                      <div className="h-3.5 w-20 rounded bg-slate-200" />
                    </div>
                    <div className="col-span-4 space-y-1.5">
                      <div className="h-3.5 w-full rounded bg-slate-200" />
                      <div className="h-3 w-2/3 rounded bg-slate-100" />
                    </div>
                    <div className="col-span-1">
                      <div className="h-3.5 w-16 rounded bg-slate-200" />
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <div className="h-3.5 w-12 rounded bg-slate-200" />
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <div className="h-3.5 w-10 rounded bg-slate-200" />
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <div className="h-3.5 w-8 rounded bg-slate-200" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : paginatedItems.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400">
                <History className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-slate-900">
                {hasActiveFilters
                  ? 'No posts match your current filters'
                  : 'No post history recorded yet'}
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
                {hasActiveFilters
                  ? 'Adjust the date range, platform, or status filter to inspect other posts in your publishing log.'
                  : 'Once your scheduled posts publish to Facebook, Instagram, or WhatsApp, their delivery status and engagement metrics will appear here.'}
              </p>
              <div className="mt-5 flex justify-center gap-3">
                {hasActiveFilters ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleResetFilters}
                  >
                    Reset filters
                  </Button>
                ) : (
                  <Button asChild size="sm">
                    <Link to="/posts/new">Create your first post</Link>
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Desktop Sortable Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                      <th
                        scope="col"
                        aria-sort={getAriaSort('publishedAt')}
                        className="px-4 py-3 whitespace-nowrap"
                      >
                        <button
                          type="button"
                          onClick={() => handleSort('publishedAt')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-900 focus-visible:outline-none focus-visible:underline"
                        >
                          Date published
                          <SortIcon
                            column="publishedAt"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={getAriaSort('platform')}
                        className="px-4 py-3 whitespace-nowrap"
                      >
                        <button
                          type="button"
                          onClick={() => handleSort('platform')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-900 focus-visible:outline-none focus-visible:underline"
                        >
                          Platform
                          <SortIcon
                            column="platform"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={getAriaSort('caption')}
                        className="px-4 py-3 min-w-[280px]"
                      >
                        <button
                          type="button"
                          onClick={() => handleSort('caption')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-900 focus-visible:outline-none focus-visible:underline"
                        >
                          Caption preview
                          <SortIcon
                            column="caption"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={getAriaSort('status')}
                        className="px-4 py-3 whitespace-nowrap"
                      >
                        <button
                          type="button"
                          onClick={() => handleSort('status')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-900 focus-visible:outline-none focus-visible:underline"
                        >
                          Status
                          <SortIcon
                            column="status"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={getAriaSort('reach')}
                        className="px-4 py-3 text-right whitespace-nowrap"
                      >
                        <button
                          type="button"
                          onClick={() => handleSort('reach')}
                          className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 focus-visible:outline-none focus-visible:underline ml-auto"
                        >
                          Reach
                          <SortIcon
                            column="reach"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={getAriaSort('likes')}
                        className="px-4 py-3 text-right whitespace-nowrap"
                      >
                        <button
                          type="button"
                          onClick={() => handleSort('likes')}
                          className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 focus-visible:outline-none focus-visible:underline ml-auto"
                        >
                          Likes
                          <SortIcon
                            column="likes"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={getAriaSort('comments')}
                        className="px-4 py-3 text-right whitespace-nowrap"
                      >
                        <button
                          type="button"
                          onClick={() => handleSort('comments')}
                          className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 focus-visible:outline-none focus-visible:underline ml-auto"
                        >
                          Comments
                          <SortIcon
                            column="comments"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3 text-right whitespace-nowrap"
                      >
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {paginatedItems.map((item) => {
                      const isRetrying = retryingId === item.id;
                      return (
                        <tr
                          key={item.id}
                          className={cn(
                            'transition-colors hover:bg-slate-50/90 align-top',
                            item.status === 'Failed' && 'bg-red-50/25'
                          )}
                        >
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <div className="font-medium text-slate-900 tabular-nums">
                              {formatDateIST(item.publishedAt)}
                            </div>
                            <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                              {formatTimeIST(item.publishedAt)}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 whitespace-nowrap font-medium text-slate-700">
                            {item.platform}
                          </td>

                          <td className="px-4 py-3.5 max-w-md">
                            <p
                              className={cn(
                                'line-clamp-2 text-sm leading-snug',
                                item.status === 'Deleted'
                                  ? 'text-slate-500 line-through'
                                  : 'text-slate-800'
                              )}
                            >
                              {item.caption}
                            </p>
                            {item.status === 'Failed' && item.failureReason && (
                              <p className="mt-1.5 flex items-start gap-1.5 text-xs text-red-700 leading-relaxed">
                                <AlertCircle
                                  className="h-3.5 w-3.5 mt-0.5 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>{item.failureReason}</span>
                              </p>
                            )}
                          </td>

                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <StatusDisplay status={item.status} />
                          </td>

                          <td className="px-4 py-3.5 text-right whitespace-nowrap font-medium text-slate-800 tabular-nums">
                            {item.status === 'Failed'
                              ? '—'
                              : formatIndianNumber(item.reach)}
                          </td>

                          <td className="px-4 py-3.5 text-right whitespace-nowrap text-slate-700 tabular-nums">
                            {item.status === 'Failed'
                              ? '—'
                              : formatIndianNumber(item.likes)}
                          </td>

                          <td className="px-4 py-3.5 text-right whitespace-nowrap text-slate-700 tabular-nums">
                            {item.status === 'Failed'
                              ? '—'
                              : formatIndianNumber(item.comments)}
                          </td>

                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            {item.status === 'Failed' ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => handleRetryPost(item)}
                                disabled={isRetrying}
                                className="h-8 border-red-300 text-red-700 hover:bg-red-50 hover:text-red-800 whitespace-nowrap shrink-0"
                              >
                                {isRetrying ? (
                                  <>
                                    <Loader2
                                      className="h-3.5 w-3.5 animate-spin"
                                      aria-hidden="true"
                                    />
                                    Retrying
                                  </>
                                ) : (
                                  <>
                                    <RotateCcw
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                    Retry
                                  </>
                                )}
                              </Button>
                            ) : item.postId && item.status !== 'Deleted' ? (
                              <Link
                                to={`/posts/${item.postId}`}
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap"
                              >
                                View
                                <ExternalLink
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                              </Link>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List */}
              <div className="divide-y divide-slate-200 md:hidden">
                {paginatedItems.map((item) => {
                  const isRetrying = retryingId === item.id;
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        'p-4 space-y-2.5',
                        item.status === 'Failed' && 'bg-red-50/25'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-slate-800">
                            {item.platform}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {formatDateIST(item.publishedAt)}
                          </span>
                        </div>
                        <StatusDisplay status={item.status} />
                      </div>

                      <p
                        className={cn(
                          'text-sm leading-snug',
                          item.status === 'Deleted'
                            ? 'text-slate-500 line-through'
                            : 'text-slate-800'
                        )}
                      >
                        {item.caption}
                      </p>

                      {item.status === 'Failed' && item.failureReason && (
                        <p className="flex items-start gap-1.5 text-xs text-red-700 leading-relaxed">
                          <AlertCircle
                            className="h-3.5 w-3.5 mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item.failureReason}</span>
                        </p>
                      )}

                      <div className="flex items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-3 text-xs text-slate-600 tabular-nums">
                          <span>
                            Reach:{' '}
                            <strong className="font-medium text-slate-900">
                              {item.status === 'Failed'
                                ? '—'
                                : formatIndianNumber(item.reach)}
                            </strong>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            Likes:{' '}
                            <strong className="font-medium text-slate-900">
                              {item.status === 'Failed'
                                ? '—'
                                : formatIndianNumber(item.likes)}
                            </strong>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            Comments:{' '}
                            <strong className="font-medium text-slate-900">
                              {item.status === 'Failed'
                                ? '—'
                                : formatIndianNumber(item.comments)}
                            </strong>
                          </span>
                        </div>

                        {item.status === 'Failed' && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleRetryPost(item)}
                            disabled={isRetrying}
                            className="h-8 border-red-300 text-red-700 hover:bg-red-50 whitespace-nowrap shrink-0"
                          >
                            {isRetrying ? (
                              <Loader2
                                className="h-3.5 w-3.5 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <RotateCcw
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            )}
                            Retry
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination Footer (20 rows per page) */}
              <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-600 tabular-nums">
                  Showing{' '}
                  <span className="font-medium text-slate-900">
                    {pageStartIndex}–{pageEndIndex}
                  </span>{' '}
                  of{' '}
                  <span className="font-medium text-slate-900">{totalRows}</span>{' '}
                  {totalRows === 1 ? 'post' : 'posts'} · 20 rows per page
                </p>

                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(1, prev - 1))
                    }
                    disabled={safeCurrentPage <= 1}
                    className="h-8 px-2.5 text-xs whitespace-nowrap shrink-0"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Previous
                  </Button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const pageNum = idx + 1;
                      const isCurrent = pageNum === safeCurrentPage;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => setCurrentPage(pageNum)}
                          aria-current={isCurrent ? 'page' : undefined}
                          className={cn(
                            'h-8 min-w-8 rounded-md px-2 text-xs font-medium tabular-nums transition-colors',
                            isCurrent
                              ? 'bg-[#0F766E] text-white'
                              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                          )}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    disabled={safeCurrentPage >= totalPages}
                    className="h-8 px-2.5 text-xs whitespace-nowrap shrink-0"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
