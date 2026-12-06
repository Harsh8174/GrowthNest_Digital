import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Eye,
  Loader2,
  LogOut,
  RefreshCw,
  RotateCcw,
  Search,
  X,
  XCircle,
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
  AutomationHealthSummary,
  AutomationRunStatus,
  AutomationWorkflowRun,
  clearAuthSession,
  fetchAutomationHealth,
  getAuthSession,
  retryAutomationRun,
} from '@/src/services/api';

type PreviewScenario = 'populated' | 'empty' | 'error';
type StatusFilter = 'All' | AutomationRunStatus;

const AUTO_REFRESH_INTERVAL_SEC = 60;

const STATUS_FILTERS: StatusFilter[] = ['All', 'Running', 'Failed', 'Success'];

function formatDuration(durationMs: number | null, status: AutomationRunStatus): string {
  if (status === 'Running' || durationMs === null) {
    return 'In progress';
  }
  if (durationMs < 1000) {
    return `${durationMs} ms`;
  }
  return `${(durationMs / 1000).toFixed(1)}s`;
}

function RunStatusDisplay({ status }: { status: AutomationRunStatus }) {
  if (status === 'Success') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Success
      </span>
    );
  }
  if (status === 'Failed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
        <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Failed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F766E] whitespace-nowrap">
      <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
      Running
    </span>
  );
}

export function AdminAutomationHealthPage() {
  const navigate = useNavigate();
  const session = getAuthSession();

  const [scenario, setScenario] = useState<PreviewScenario>('populated');
  const [summary, setSummary] = useState<AutomationHealthSummary | null>(null);
  const [runs, setRuns] = useState<AutomationWorkflowRun[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  // Auto-refresh every 60 seconds with a toggle
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true);
  const [secondsRemaining, setSecondsRemaining] = useState(
    AUTO_REFRESH_INTERVAL_SEC
  );

  // Retry & View error modal
  const [retryingRunId, setRetryingRunId] = useState<string | null>(null);
  const [selectedErrorRun, setSelectedErrorRun] =
    useState<AutomationWorkflowRun | null>(null);

  const loadHealth = useCallback(
    async (mode: PreviewScenario, silent = false) => {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setLoadError(null);
      try {
        const data = await fetchAutomationHealth({
          simulateEmpty: mode === 'empty',
          simulateError: mode === 'error',
        });
        setSummary(data.summary);
        setRuns(data.runs);
        setSecondsRemaining(AUTO_REFRESH_INTERVAL_SEC);
      } catch (err) {
        if (err instanceof ApiError) {
          setLoadError(err.message);
        } else {
          setLoadError(
            'Unable to load n8n automation health metrics. Please try again.'
          );
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    loadHealth(scenario);
  }, [loadHealth, scenario]);

  // 60-second auto-refresh interval
  useEffect(() => {
    if (!autoRefreshEnabled || scenario !== 'populated') {
      return;
    }

    const interval = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          void loadHealth('populated', true);
          return AUTO_REFRESH_INTERVAL_SEC;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [autoRefreshEnabled, scenario, loadHealth]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedErrorRun && !retryingRunId) {
        setSelectedErrorRun(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedErrorRun, retryingRunId]);

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login');
  };

  const handleToggleAutoRefresh = () => {
    setAutoRefreshEnabled((prev) => {
      const next = !prev;
      if (next) {
        setSecondsRemaining(AUTO_REFRESH_INTERVAL_SEC);
      }
      return next;
    });
  };

  const handleRetryRun = async (run: AutomationWorkflowRun) => {
    setRetryingRunId(run.id);
    setActionError(null);
    setActionBanner(null);

    try {
      const updatedRun = await retryAutomationRun(run.id);
      setRuns((prev) => {
        const nextRuns = [
          updatedRun,
          ...prev.filter((item) => item.id !== run.id),
        ];
        setSummary((prevSummary) =>
          prevSummary
            ? {
                ...prevSummary,
                workflowsRunning: nextRuns.filter((r) => r.status === 'Running')
                  .length,
                failedLast24h: nextRuns.filter((r) => r.status === 'Failed')
                  .length,
                lastUpdatedAt: new Date().toISOString(),
              }
            : prevSummary
        );
        return nextRuns;
      });

      if (selectedErrorRun?.id === run.id) {
        setSelectedErrorRun(null);
      }

      setActionBanner(
        `Retried "${run.workflowName}" for ${run.clientName}. Execution completed successfully.`
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setActionError(err.message);
      } else {
        setActionError('Failed to retry workflow run. Please try again.');
      }
    } finally {
      setRetryingRunId(null);
    }
  };

  const statusCounts = useMemo(() => {
    return {
      All: runs.length,
      Running: runs.filter((r) => r.status === 'Running').length,
      Failed: runs.filter((r) => r.status === 'Failed').length,
      Success: runs.filter((r) => r.status === 'Success').length,
    };
  }, [runs]);

  const filteredRuns = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return runs.filter((run) => {
      if (statusFilter !== 'All' && run.status !== statusFilter) {
        return false;
      }
      if (query) {
        const haystack =
          `${run.clientName} ${run.workflowName} ${run.executionId}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [runs, searchQuery, statusFilter]);

  const hasActiveFilters = Boolean(searchQuery.trim()) || statusFilter !== 'All';

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar: 3-Zone Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <Link to="/admin/clients" className="shrink-0">
            <BrandMark variant="dark" size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link
              to="/admin/clients"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Clients
            </Link>
            <Link
              to="/admin/automation"
              className="text-slate-900 hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Automation
            </Link>
            <Link
              to="/dashboard"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Client portal
            </Link>
            <Link
              to="/reports/monthly"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Reports
            </Link>
            <Link
              to="/settings"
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
        {/* Page Header & Auto-refresh Controls */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Agency admin</span>
              <span aria-hidden="true">·</span>
              <span>n8n workflow execution & Meta token health</span>
              {summary && !isLoading && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    Updated {formatTimeIST(summary.lastUpdatedAt)}
                  </span>
                </>
              )}
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Automation health
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Monitor active n8n workflow runs, inspect Meta API errors, retry failed jobs, and watch upcoming token expiries.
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
                    onClick={() => {
                      setActionBanner(null);
                      setActionError(null);
                      setScenario(mode);
                    }}
                    className={cn(
                      'rounded px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap shrink-0',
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

            {/* 60s Auto-refresh Toggle */}
            <div className="inline-flex items-center gap-2.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 h-9">
              <button
                type="button"
                role="switch"
                id="auto-refresh-toggle"
                aria-checked={autoRefreshEnabled}
                onClick={handleToggleAutoRefresh}
                className={cn(
                  'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2',
                  autoRefreshEnabled ? 'bg-[#0F766E]' : 'bg-slate-200'
                )}
              >
                <span className="sr-only">Auto-refresh every 60 seconds</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform',
                    autoRefreshEnabled ? 'translate-x-4' : 'translate-x-0'
                  )}
                />
              </button>
              <label
                htmlFor="auto-refresh-toggle"
                className="cursor-pointer select-none text-xs font-medium text-slate-700 whitespace-nowrap"
              >
                Auto-refresh (60s)
              </label>
              <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
                {autoRefreshEnabled && scenario === 'populated'
                  ? `· ${secondsRemaining}s`
                  : '· Off'}
              </span>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => loadHealth(scenario, !isLoading)}
              disabled={isLoading || isRefreshing}
              className="h-9 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={cn(
                  'h-3.5 w-3.5',
                  (isLoading || isRefreshing) && 'animate-spin'
                )}
                aria-hidden="true"
              />
              Refresh
            </Button>
          </div>
        </div>

        {/* Feedback Banners */}
        {actionBanner && (
          <Alert variant="success">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <AlertTitle>Workflow retried</AlertTitle>
                <AlertDescription>{actionBanner}</AlertDescription>
              </div>
              <button
                type="button"
                onClick={() => setActionBanner(null)}
                aria-label="Dismiss notification"
                className="p-1 text-emerald-800 hover:text-emerald-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </Alert>
        )}

        {actionError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <AlertTitle>Retry failed</AlertTitle>
                <AlertDescription>{actionError}</AlertDescription>
              </div>
              <button
                type="button"
                onClick={() => setActionError(null)}
                aria-label="Dismiss error"
                className="p-1 text-red-800 hover:text-red-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </Alert>
        )}

        {/* Top: Four Status Cards */}
        {!loadError && (
          <section
            aria-label="Automation status summary"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {/* 1. Workflows running */}
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-sm font-medium text-slate-600">
                Workflows running
              </p>
              {isLoading ? (
                <div className="mt-2.5 h-8 w-16 rounded bg-slate-200 animate-pulse" />
              ) : (
                <>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-[#0F766E] tabular-nums">
                    {summary?.workflowsRunning ?? 0}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    Active n8n workers executing now
                  </p>
                </>
              )}
            </div>

            {/* 2. Failed in last 24 hours */}
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-sm font-medium text-slate-600">
                Failed in last 24 hours
              </p>
              {isLoading ? (
                <div className="mt-2.5 h-8 w-16 rounded bg-slate-200 animate-pulse" />
              ) : (
                <>
                  <p
                    className={cn(
                      'mt-2 text-2xl font-bold tracking-tight tabular-nums',
                      (summary?.failedLast24h ?? 0) > 0
                        ? 'text-red-700'
                        : 'text-slate-900'
                    )}
                  >
                    {summary?.failedLast24h ?? 0}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>Across publishing & token jobs</span>
                    {(summary?.failedLast24h ?? 0) > 0 && (
                      <button
                        type="button"
                        onClick={() => setStatusFilter('Failed')}
                        className="font-medium text-red-700 hover:underline whitespace-nowrap shrink-0"
                      >
                        Filter failed
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* 3. Tokens expiring within 7 days */}
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-sm font-medium text-slate-600">
                Tokens expiring within 7 days
              </p>
              {isLoading ? (
                <div className="mt-2.5 h-8 w-16 rounded bg-slate-200 animate-pulse" />
              ) : (
                <>
                  <p
                    className={cn(
                      'mt-2 text-2xl font-bold tracking-tight tabular-nums',
                      (summary?.tokensExpiringWithin7Days ?? 0) > 0
                        ? 'text-amber-700'
                        : 'text-slate-900'
                    )}
                  >
                    {summary?.tokensExpiringWithin7Days ?? 0}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>Meta Page & IG OAuth tokens</span>
                    <Link
                      to="/admin/clients"
                      className="font-medium text-[#0F766E] hover:underline whitespace-nowrap shrink-0"
                    >
                      Review clients
                    </Link>
                  </div>
                </>
              )}
            </div>

            {/* 4. Posts waiting to publish */}
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-sm font-medium text-slate-600">
                Posts waiting to publish
              </p>
              {isLoading ? (
                <div className="mt-2.5 h-8 w-16 rounded bg-slate-200 animate-pulse" />
              ) : (
                <>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {summary?.postsWaitingToPublish ?? 0}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    Approved posts queued in IST schedule
                  </p>
                </>
              )}
            </div>
          </section>
        )}

        {/* Filter & Search Bar */}
        <section
          aria-label="Filter workflow runs"
          className="rounded-lg border border-slate-200 bg-white p-4"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="w-full lg:max-w-md">
              <Label htmlFor="automation-run-search" className="text-xs text-slate-600">
                Search runs
              </Label>
              <div className="relative mt-1.5">
                <Search
                  className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <Input
                  id="automation-run-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search client name, workflow, or execution ID..."
                  className="h-9 pl-9 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
                role="group"
                aria-label="Filter by run status"
              >
                {STATUS_FILTERS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={cn(
                      'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums',
                      statusFilter === status
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    )}
                  >
                    {status} ({statusCounts[status]})
                  </button>
                ))}
              </div>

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

        {/* Recent n8n Workflow Runs Table */}
        <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Recent n8n workflow runs
            </h2>
            {!isLoading && !loadError && (
              <span className="text-xs text-slate-500 tabular-nums">
                Showing {filteredRuns.length} of {runs.length} runs
              </span>
            )}
          </div>

          {loadError ? (
            <div className="p-6">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                <AlertTitle>Could not load automation health</AlertTitle>
                <AlertDescription>{loadError}</AlertDescription>
              </Alert>
              <div className="mt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => loadHealth(scenario)}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Try again
                </Button>
              </div>
            </div>
          ) : isLoading ? (
            <div
              aria-busy="true"
              aria-label="Loading n8n workflow runs"
              className="divide-y divide-slate-200 animate-pulse"
            >
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-4 px-5 py-4 items-center"
                >
                  <div className="col-span-3 space-y-1.5">
                    <div className="h-4 w-36 rounded bg-slate-200" />
                  </div>
                  <div className="col-span-3 space-y-1.5">
                    <div className="h-4 w-44 rounded bg-slate-200" />
                    <div className="h-3 w-24 rounded bg-slate-100" />
                  </div>
                  <div className="col-span-2">
                    <div className="h-4 w-16 rounded bg-slate-200" />
                  </div>
                  <div className="col-span-1">
                    <div className="h-4 w-12 rounded bg-slate-100" />
                  </div>
                  <div className="col-span-2">
                    <div className="h-4 w-28 rounded bg-slate-100" />
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <div className="h-7 w-20 rounded bg-slate-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredRuns.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400">
                <Activity className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                {hasActiveFilters
                  ? 'No workflow runs match your filters'
                  : 'No recent n8n workflow runs'}
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
                {hasActiveFilters
                  ? 'Clear your search query or select a different status filter to view executions.'
                  : 'Scheduled publishing and token refresh executions will appear here once triggered.'}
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
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => loadHealth('populated')}
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Load active runs
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                      <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                        Client name
                      </th>
                      <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                        Workflow name
                      </th>
                      <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                        Status
                      </th>
                      <th
                        scope="col"
                        className="px-5 py-3.5 text-right whitespace-nowrap"
                      >
                        Duration
                      </th>
                      <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                        Timestamp
                      </th>
                      <th
                        scope="col"
                        className="px-5 py-3.5 text-right whitespace-nowrap"
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200">
                    {filteredRuns.map((run) => {
                      const isRetrying = retryingRunId === run.id;
                      return (
                        <tr
                          key={run.id}
                          className="transition-colors hover:bg-slate-50/80"
                        >
                          <td className="px-5 py-4 whitespace-nowrap">
                            <Link
                              to={`/admin/clients/${run.clientId}`}
                              className="font-semibold text-slate-900 hover:text-[#0F766E] hover:underline"
                            >
                              {run.clientName}
                            </Link>
                          </td>

                          <td className="px-5 py-4">
                            <div className="font-medium text-slate-900">
                              {run.workflowName}
                            </div>
                            <div className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                              {run.executionId}
                              {run.retryCount > 0 && (
                                <span className="font-sans">
                                  {' '}
                                  · Retried {run.retryCount}x
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="px-5 py-4 whitespace-nowrap">
                            <RunStatusDisplay status={run.status} />
                          </td>

                          <td className="px-5 py-4 text-right whitespace-nowrap font-mono text-xs text-slate-700 tabular-nums">
                            {formatDuration(run.durationMs, run.status)}
                          </td>

                          <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-600 tabular-nums">
                            {formatDateIST(run.startedAt)} ·{' '}
                            {formatTimeIST(run.startedAt)}
                          </td>

                          <td className="px-5 py-4 text-right whitespace-nowrap">
                            {run.status === 'Failed' ? (
                              <div className="inline-flex items-center justify-end gap-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedErrorRun(run)}
                                  disabled={isRetrying}
                                  className="h-8 text-xs whitespace-nowrap shrink-0"
                                >
                                  <Eye
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  View error
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() => handleRetryRun(run)}
                                  disabled={isRetrying}
                                  className="h-8 text-xs whitespace-nowrap shrink-0"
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
                                  {isRetrying
                                    ? 'Retrying...'
                                    : 'Retry failed run'}
                                </Button>
                              </div>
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

              {/* Mobile List */}
              <div className="divide-y divide-slate-200 md:hidden">
                {filteredRuns.map((run) => {
                  const isRetrying = retryingRunId === run.id;
                  return (
                    <div key={run.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link
                            to={`/admin/clients/${run.clientId}`}
                            className="text-sm font-semibold text-slate-900 hover:text-[#0F766E] hover:underline"
                          >
                            {run.clientName}
                          </Link>
                          <p className="mt-0.5 text-xs font-medium text-slate-700">
                            {run.workflowName}
                          </p>
                        </div>
                        <RunStatusDisplay status={run.status} />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
                        <span className="font-mono">{run.executionId}</span>
                        <span>
                          {formatDuration(run.durationMs, run.status)} ·{' '}
                          {formatDateIST(run.startedAt)}{' '}
                          {formatTimeIST(run.startedAt)}
                        </span>
                      </div>

                      {run.status === 'Failed' && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedErrorRun(run)}
                            disabled={isRetrying}
                            className="h-9 text-xs whitespace-nowrap shrink-0"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            View error
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => handleRetryRun(run)}
                            disabled={isRetrying}
                            className="h-9 text-xs whitespace-nowrap shrink-0"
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
                            {isRetrying ? 'Retrying...' : 'Retry failed run'}
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </main>

      {/* View Error Modal */}
      {selectedErrorRun && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-error-modal-title"
          onClick={() => {
            if (!retryingRunId) setSelectedErrorRun(null);
          }}
        >
          <div
            className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="view-error-modal-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  Workflow error details
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {selectedErrorRun.workflowName} ·{' '}
                  <Link
                    to={`/admin/clients/${selectedErrorRun.clientId}`}
                    className="font-medium text-[#0F766E] hover:underline"
                  >
                    {selectedErrorRun.clientName}
                  </Link>
                </p>
              </div>
              <button
                type="button"
                disabled={Boolean(retryingRunId)}
                onClick={() => setSelectedErrorRun(null)}
                aria-label="Close modal"
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-md border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div>
                <p className="text-slate-500">Execution ID</p>
                <p className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums">
                  {selectedErrorRun.executionId}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Error code</p>
                <p className="mt-0.5 font-mono font-medium text-red-700">
                  {selectedErrorRun.errorCode ?? 'EXECUTION_FAILED'}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Failing n8n node</p>
                <p className="mt-0.5 font-medium text-slate-900">
                  {selectedErrorRun.nodeName ?? 'Workflow Execution'}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Timestamp</p>
                <p className="mt-0.5 font-medium text-slate-900 tabular-nums">
                  {formatDateIST(selectedErrorRun.startedAt)} ·{' '}
                  {formatTimeIST(selectedErrorRun.startedAt)}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold text-slate-700">
                Error message
              </p>
              <div className="mt-1.5 rounded-md border border-red-200 bg-red-50/70 p-3.5 font-mono text-xs leading-relaxed text-red-900 whitespace-pre-wrap break-words">
                {selectedErrorRun.errorMessage ??
                  'Unknown workflow execution failure.'}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={Boolean(retryingRunId)}
                onClick={() => setSelectedErrorRun(null)}
                className="whitespace-nowrap shrink-0"
              >
                Close
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={retryingRunId === selectedErrorRun.id}
                onClick={() => handleRetryRun(selectedErrorRun)}
                className="whitespace-nowrap shrink-0"
              >
                {retryingRunId === selectedErrorRun.id ? (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {retryingRunId === selectedErrorRun.id
                  ? 'Retrying...'
                  : 'Retry failed run'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
