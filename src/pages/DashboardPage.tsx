import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  LogOut,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { formatDateIST, formatINR, formatIndianNumber } from '@/src/lib/format';
import {
  ApiError,
  clearAuthSession,
  DashboardData,
  fetchDashboardData,
  getAuthSession,
  updatePostApproval,
} from '@/src/services/api';

type ViewMode = 'populated' | 'empty' | 'error';

export function DashboardPage() {
  const navigate = useNavigate();
  const session = getAuthSession();

  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('populated');
  const [updatingPostId, setUpdatingPostId] = useState<string | null>(null);

  const loadDashboard = useCallback(async (mode: ViewMode) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const result = await fetchDashboardData({
        simulateEmpty: mode === 'empty',
        simulateError: mode === 'error',
      });
      setData(result);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Unable to load portal data. Please try again.');
      }
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!session) {
      navigate('/login', { replace: true });
      return;
    }
    loadDashboard(viewMode);
  }, [session, navigate, loadDashboard, viewMode]);

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login', { replace: true });
  };

  const handlePostDecision = async (
    postId: string,
    nextStatus: 'Approved' | 'Changes requested'
  ) => {
    setUpdatingPostId(postId);
    try {
      const updated = await updatePostApproval(postId, nextStatus);
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          posts: prev.posts.map((post) =>
            post.id === updated.id ? updated : post
          ),
        };
      });
    } finally {
      setUpdatingPostId(null);
    }
  };

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar: 3-zone contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <BrandMark variant="dark" size="sm" />

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#monthly-results"
              className="text-slate-900 hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Monthly results
            </a>
            <a
              href="#content-queue"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Content approvals
            </a>
            <a
              href="#connected-accounts"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Accounts
            </a>
            <Link
              to="/settings/business-profile"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Settings
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Log out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
        {/* Welcome & Preview State Controls */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-slate-600">
              {session.user.businessName} · Signed in as {session.user.name}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Client dashboard
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center rounded-md border border-slate-200 bg-white p-1"
              role="group"
              aria-label="Data view state"
            >
              {(
                [
                  { id: 'populated', label: 'Active' },
                  { id: 'empty', label: 'Empty' },
                  { id: 'error', label: 'Error' },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setViewMode(option.id)}
                  className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === option.id
                      ? 'bg-[#0F766E] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => loadDashboard(viewMode)}
              disabled={isLoading}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh
            </Button>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="rounded-lg border border-slate-200 bg-white p-5 space-y-3"
                >
                  <div className="h-3.5 w-24 animate-pulse rounded bg-slate-200" />
                  <div className="h-7 w-28 animate-pulse rounded bg-slate-200" />
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
              <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
              <div className="h-12 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-12 w-full animate-pulse rounded bg-slate-100" />
            </div>
          </div>
        )}

        {/* Error State */}
        {!isLoading && errorMessage && (
          <Alert variant="destructive" className="items-center justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
              <div>
                <AlertTitle>Could not load dashboard</AlertTitle>
                <AlertDescription className="mt-1">
                  {errorMessage}
                </AlertDescription>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setViewMode('populated');
                loadDashboard('populated');
              }}
              className="shrink-0 bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </Alert>
        )}

        {/* Empty State */}
        {!isLoading && !errorMessage && data && data.posts.length === 0 && (
          <section className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center">
            <h2 className="text-lg font-semibold text-slate-900">
              No social accounts or posts yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Connect your Facebook, Instagram, or WhatsApp Business account to
              start reviewing scheduled posts and monthly results.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button onClick={() => setViewMode('populated')}>
                Connect accounts
              </Button>
            </div>
          </section>
        )}

        {/* Populated State */}
        {!isLoading && !errorMessage && data && data.posts.length > 0 && (
          <>
            {/* Monthly Results */}
            <section id="monthly-results" className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="text-base font-semibold text-slate-900">
                  Monthly results
                </h2>
                <span className="text-xs text-slate-500">
                  {data.metrics.reportingMonth} · Asia/Kolkata
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    Total reach
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
                    {formatIndianNumber(data.metrics.totalReach)}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    Customer enquiries
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
                    {formatIndianNumber(data.metrics.qualifiedEnquiries)}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    Monthly ad spend
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
                    {formatINR(data.metrics.monthlyAdSpendINR)}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    Posts published
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
                    {formatIndianNumber(data.metrics.postsPublished)}
                  </p>
                </div>
              </div>
            </section>

            {/* Content Approval Queue */}
            <section
              id="content-queue"
              className="rounded-lg border border-slate-200 bg-white"
            >
              <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Content waiting for review
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-600">
                    Approve scheduled posts or ask the GrowthNest team for edits.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-slate-200">
                {data.posts.map((post) => {
                  const isUpdating = updatingPostId === post.id;
                  return (
                    <div
                      key={post.id}
                      className="flex flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-medium text-slate-700">
                            {post.channel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {formatDateIST(post.scheduledDate)} ·{' '}
                            {post.scheduledTimeIST}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              post.status === 'Approved'
                                ? 'font-medium text-[#0F766E]'
                                : post.status === 'Changes requested'
                                  ? 'font-medium text-amber-700'
                                  : 'font-medium text-slate-700'
                            }
                          >
                            {post.status}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          {post.title}
                        </h3>
                        <p className="text-sm text-slate-600">{post.caption}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {post.status !== 'Approved' && (
                          <Button
                            size="sm"
                            onClick={() =>
                              handlePostDecision(post.id, 'Approved')
                            }
                            disabled={isUpdating}
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            Approve
                          </Button>
                        )}
                        {post.status !== 'Changes requested' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handlePostDecision(post.id, 'Changes requested')
                            }
                            disabled={isUpdating}
                          >
                            Request edits
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Connected Accounts & Subscription */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section
                id="connected-accounts"
                className="rounded-lg border border-slate-200 bg-white"
              >
                <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
                  <h2 className="text-base font-semibold text-slate-900">
                    Connected accounts
                  </h2>
                  <Link
                    to="/onboarding/social-accounts"
                    className="text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap shrink-0"
                  >
                    Manage accounts
                  </Link>
                </div>
                <div className="divide-y divide-slate-200">
                  {data.connectedAccounts.map((acc) => (
                    <div
                      key={acc.id}
                      className="flex items-center justify-between gap-4 px-6 py-3.5"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {acc.platform}
                        </p>
                        <p className="text-xs text-slate-500">
                          {acc.handle} · Synced {formatDateIST(acc.lastSyncedAt)}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-medium whitespace-nowrap ${
                          acc.status === 'Connected'
                            ? 'text-[#0F766E]'
                            : 'text-amber-700'
                        }`}
                      >
                        {acc.status}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section
                id="subscription"
                className="rounded-lg border border-slate-200 bg-white p-6 flex flex-col justify-between"
              >
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Monthly plan
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {data.subscription.planName} · {data.subscription.status}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-200 pt-4">
                    <div>
                      <p className="text-xs text-slate-500">Monthly fee</p>
                      <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
                        {formatINR(data.subscription.monthlyAmountINR)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Next billing date</p>
                      <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
                        {formatDateIST(data.subscription.nextBillingDate)}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
