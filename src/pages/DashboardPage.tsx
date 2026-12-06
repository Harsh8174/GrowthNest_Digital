import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Loader2,
  LogOut,
  MessageSquare,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  TrendingUp,
  X,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { formatDateIST, formatINR, formatIndianNumber } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';
import {
  ApiError,
  clearAuthSession,
  ContentPost,
  createDashboardPost,
  DashboardData,
  fetchDashboardData,
  getAuthSession,
  PostPlatform,
  StatTrend,
  updatePostApproval,
} from '@/src/services/api';

type ViewMode = 'populated' | 'empty' | 'error';

function PostThumbnail({
  src,
  alt,
  channel,
  size = 'md',
}: {
  src?: string | null;
  alt?: string;
  channel: PostPlatform;
  size?: 'sm' | 'md';
}) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'sm' ? 'h-14 w-16 sm:h-14 sm:w-20' : 'h-20 w-24 sm:h-24 sm:w-32';

  if (!src || failed) {
    return (
      <div
        className={cn(
          dims,
          'shrink-0 rounded-md border border-slate-200 bg-slate-100 flex flex-col items-center justify-center text-slate-400 px-2 text-center'
        )}
        aria-label={alt ?? `${channel} post preview`}
      >
        <ImageIcon className="h-4 w-4 text-slate-400" aria-hidden="true" />
        <span className="mt-1 text-[10px] font-medium text-slate-500 truncate max-w-full">
          {channel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt ?? `${channel} post thumbnail`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn(
        dims,
        'shrink-0 rounded-md border border-slate-200 bg-slate-100 object-cover'
      )}
    />
  );
}

function TrendIndicator({
  trend,
  tone = 'teal',
}: {
  trend: StatTrend;
  tone?: 'teal' | 'amber' | 'neutral';
}) {
  const colorClass =
    trend.direction === 'up'
      ? 'text-[#0F766E]'
      : tone === 'amber'
        ? 'text-amber-700'
        : 'text-slate-500';

  return (
    <div className={cn('mt-2 flex items-center gap-1.5 text-xs font-medium', colorClass)}>
      {trend.direction === 'up' ? (
        <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : tone === 'amber' ? (
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Minus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span className="tabular-nums truncate">{trend.label}</span>
    </div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const session = getAuthSession();

  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('populated');
  const [updatingPostId, setUpdatingPostId] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  // Inline "Request changes" feedback box state
  const [requestingPostId, setRequestingPostId] = useState<string | null>(null);
  const [changeNote, setChangeNote] = useState('');
  const [changeNoteError, setChangeNoteError] = useState<string | null>(null);

  // Quick action modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  // Create post form state
  const [newTitle, setNewTitle] = useState('');
  const [newChannel, setNewChannel] = useState<PostPlatform>('Instagram');
  const [newDate, setNewDate] = useState('2026-12-09');
  const [newTime, setNewTime] = useState('11:00');
  const [newCaption, setNewCaption] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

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
    loadDashboard(viewMode);
  }, [loadDashboard, viewMode]);

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login', { replace: true });
  };

  const recomputeMetrics = (
    prev: DashboardData,
    updatedPosts: ContentPost[]
  ): DashboardData['metrics'] => {
    const pendingCount = updatedPosts.filter(
      (p) => p.status === 'Pending approval'
    ).length;
    const scheduledCount = updatedPosts.filter(
      (p) => p.status === 'Approved' || p.status === 'Pending approval'
    ).length;
    return {
      ...prev.metrics,
      scheduledPosts: scheduledCount,
      pendingApprovals: pendingCount,
      pendingApprovalsTrend: {
        label:
          pendingCount > 0
            ? `${pendingCount} awaiting review`
            : 'All reviewed',
        direction: pendingCount > 0 ? 'neutral' : 'up',
      },
    };
  };

  const handleApprove = async (post: ContentPost) => {
    setUpdatingPostId(post.id);
    setActionBanner(null);
    try {
      const updated = await updatePostApproval(post.id, 'Approved');
      setData((prev) => {
        if (!prev) return prev;
        const nextPosts = prev.posts.map((p) =>
          p.id === updated.id ? updated : p
        );
        return {
          ...prev,
          metrics: recomputeMetrics(prev, nextPosts),
          posts: nextPosts,
        };
      });
      setActionBanner(`Approved "${post.title}" for scheduled publishing.`);
      if (requestingPostId === post.id) {
        setRequestingPostId(null);
        setChangeNote('');
      }
    } finally {
      setUpdatingPostId(null);
    }
  };

  const handleOpenRequestChanges = (postId: string) => {
    setRequestingPostId((current) => (current === postId ? null : postId));
    setChangeNote('');
    setChangeNoteError(null);
  };

  const handleSubmitRequestChanges = async (post: ContentPost) => {
    if (!changeNote.trim()) {
      setChangeNoteError('Tell the team what should be updated before submitting.');
      return;
    }
    setUpdatingPostId(post.id);
    setChangeNoteError(null);
    setActionBanner(null);
    try {
      const updated = await updatePostApproval(
        post.id,
        'Changes requested',
        changeNote.trim()
      );
      setData((prev) => {
        if (!prev) return prev;
        const nextPosts = prev.posts.map((p) =>
          p.id === updated.id ? updated : p
        );
        return {
          ...prev,
          metrics: recomputeMetrics(prev, nextPosts),
          posts: nextPosts,
        };
      });
      setRequestingPostId(null);
      setChangeNote('');
      setActionBanner(`Requested changes for "${post.title}".`);
    } finally {
      setUpdatingPostId(null);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCaption.trim() || !newDate) {
      setCreateError('Enter a title, scheduled date, and caption.');
      return;
    }
    setIsCreating(true);
    setCreateError(null);
    try {
      const created = await createDashboardPost({
        title: newTitle,
        channel: newChannel,
        scheduledDateInput: newDate,
        scheduledTimeInput: newTime || '11:00',
        caption: newCaption,
      });
      if (viewMode === 'empty') {
        setViewMode('populated');
      } else {
        setData((prev) => {
          if (!prev) return prev;
          const nextPosts = [...prev.posts, created].sort(
            (a, b) =>
              new Date(a.scheduledDate).getTime() -
              new Date(b.scheduledDate).getTime()
          );
          return {
            ...prev,
            metrics: recomputeMetrics(prev, nextPosts),
            posts: nextPosts,
          };
        });
      }
      setIsCreateOpen(false);
      setNewTitle('');
      setNewCaption('');
      setActionBanner(`Added "${created.title}" to pending approvals.`);
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : 'Unable to create post right now.'
      );
    } finally {
      setIsCreating(false);
    }
  };

  const pendingApprovals = useMemo(() => {
    if (!data) return [];
    return data.posts.filter((p) => p.status === 'Pending approval');
  }, [data]);

  const upcomingNext7Days = useMemo(() => {
    if (!data) return [];
    const windowStart = new Date('2026-12-06T00:00:00+05:30').getTime();
    const windowEnd = new Date('2026-12-13T23:59:59+05:30').getTime();
    return data.posts.filter((p) => {
      const ts = new Date(p.scheduledDate).getTime();
      return ts >= windowStart && ts <= windowEnd;
    });
  }, [data]);

  const businessLabel =
    session?.user.businessName ?? 'SpiceCraft Foods Pvt. Ltd.';
  const userLabel = session?.user.name ?? 'Ananya Sharma';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar: 3-zone contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <Link to="/dashboard" className="shrink-0">
            <BrandMark variant="dark" size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link
              to="/dashboard"
              className="text-slate-900 hover:text-[#0F766E] whitespace-nowrap shrink-0"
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
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Media library
            </Link>
            <Link
              to="/reports/monthly"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Reports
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

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        {/* Workspace Title & Preview Controls */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-slate-600">
              {businessLabel} · Signed in as {userLabel}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Client dashboard
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center rounded-md border border-slate-200 bg-white p-1"
              role="group"
              aria-label="Dashboard view state"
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
                  onClick={() => {
                    setActionBanner(null);
                    setViewMode(option.id);
                  }}
                  className={cn(
                    'px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0',
                    viewMode === option.id
                      ? 'bg-[#0F766E] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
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
                className={cn('h-3.5 w-3.5', isLoading && 'animate-spin')}
                aria-hidden="true"
              />
              Refresh
            </Button>
          </div>
        </div>

        {/* Feedback Banner */}
        {actionBanner && !isLoading && (
          <Alert variant="success" className="items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
              <AlertDescription>{actionBanner}</AlertDescription>
            </div>
            <button
              type="button"
              onClick={() => setActionBanner(null)}
              aria-label="Dismiss notice"
              className="text-emerald-700 hover:text-emerald-900"
            >
              <X className="h-4 w-4" />
            </button>
          </Alert>
        )}

        {/* Skeleton Loaders While Loading */}
        {isLoading && (
          <div
            className="space-y-6"
            aria-busy="true"
            aria-label="Loading client dashboard"
          >
            {/* Top Row: 4 Stat Card Skeletons */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="rounded-lg border border-slate-200 bg-white p-5 space-y-3"
                >
                  <div className="h-3.5 w-28 animate-pulse rounded bg-slate-200" />
                  <div className="h-8 w-20 animate-pulse rounded bg-slate-200" />
                  <div className="h-3.5 w-32 animate-pulse rounded bg-slate-100" />
                </div>
              ))}
            </div>

            {/* 2-Column Body Skeletons */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-8 space-y-6">
                <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
                  <div className="h-5 w-44 animate-pulse rounded bg-slate-200" />
                  {[1, 2].map((row) => (
                    <div
                      key={row}
                      className="flex flex-col sm:flex-row gap-4 border-t border-slate-100 pt-4"
                    >
                      <div className="h-20 w-28 shrink-0 animate-pulse rounded-md bg-slate-200" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3.5 w-40 animate-pulse rounded bg-slate-100" />
                        <div className="h-4 w-56 animate-pulse rounded bg-slate-200" />
                        <div className="h-3.5 w-full animate-pulse rounded bg-slate-100" />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
                  <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
                  {[1, 2, 3].map((row) => (
                    <div key={row} className="flex items-center gap-4 pt-2">
                      <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
                      <div className="h-12 flex-1 animate-pulse rounded bg-slate-100" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 space-y-6">
                <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-3">
                  <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
                  <div className="h-10 w-full animate-pulse rounded-md bg-slate-200" />
                  <div className="h-10 w-full animate-pulse rounded-md bg-slate-100" />
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-3">
                  <div className="h-5 w-36 animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                  <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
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
              No scheduled posts or reach data yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Connect your Facebook, Instagram, or WhatsApp Business account or
              create your first post to see approvals and your 7-day timeline.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button onClick={() => setIsCreateOpen(true)}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create post
              </Button>
              <Button variant="outline" asChild>
                <Link to="/onboarding/social-accounts">Connect accounts</Link>
              </Button>
            </div>
          </section>
        )}

        {/* Populated Dashboard */}
        {!isLoading && !errorMessage && data && data.posts.length > 0 && (
          <>
            {/* Top Row: 4 Stat Cards */}
            <section
              aria-label="Monthly overview statistics"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">
                  Posts this month
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatIndianNumber(data.metrics.postsThisMonth)}
                </p>
                <TrendIndicator trend={data.metrics.postsThisMonthTrend} />
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">
                  Scheduled posts
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatIndianNumber(data.metrics.scheduledPosts)}
                </p>
                <TrendIndicator trend={data.metrics.scheduledPostsTrend} />
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">
                  Pending approvals
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatIndianNumber(data.metrics.pendingApprovals)}
                </p>
                <TrendIndicator
                  trend={data.metrics.pendingApprovalsTrend}
                  tone={data.metrics.pendingApprovals > 0 ? 'amber' : 'teal'}
                />
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">
                  Total reach last 30 days
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatIndianNumber(data.metrics.totalReachLast30Days)}
                </p>
                <TrendIndicator trend={data.metrics.totalReachTrend} />
              </div>
            </section>

            {/* Main 2-Column Workspace + Right Sidebar */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
              {/* Left / Primary Content Column */}
              <div className="lg:col-span-8 space-y-6">
                {/* Pending Approvals List */}
                <section
                  id="pending-approvals"
                  className="rounded-lg border border-slate-200 bg-white"
                >
                  <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        Pending approvals
                      </h2>
                      <p className="mt-0.5 text-sm text-slate-600">
                        Review thumbnails and captions before posts go live.
                      </p>
                    </div>
                    <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
                      {pendingApprovals.length}{' '}
                      {pendingApprovals.length === 1 ? 'post' : 'posts'}
                    </span>
                  </div>

                  {pendingApprovals.length === 0 ? (
                    <div className="px-6 py-8 text-center">
                      <CheckCircle2
                        className="mx-auto h-6 w-6 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <p className="mt-2 text-sm font-medium text-slate-900">
                        All caught up
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Every scheduled post has been reviewed.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {pendingApprovals.map((post) => {
                        const isUpdating = updatingPostId === post.id;
                        const isRequesting = requestingPostId === post.id;
                        const platformsText =
                          post.platforms && post.platforms.length > 0
                            ? post.platforms.join(', ')
                            : post.channel;

                        return (
                          <div key={post.id} className="px-6 py-5 space-y-3">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                              <Link
                                to={`/posts/${post.id}`}
                                className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-md"
                              >
                                <PostThumbnail
                                  src={post.thumbnailUrl}
                                  alt={post.thumbnailAlt}
                                  channel={post.channel}
                                />
                              </Link>

                              <div className="min-w-0 flex-1 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                  <span className="font-medium text-slate-700">
                                    {platformsText}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">
                                    {formatDateIST(post.scheduledDate)} ·{' '}
                                    {post.scheduledTimeIST}
                                  </span>
                                </div>

                                <h3 className="text-sm font-semibold text-slate-900">
                                  <Link
                                    to={`/posts/${post.id}`}
                                    className="hover:text-[#0F766E] hover:underline"
                                  >
                                    {post.title}
                                  </Link>
                                </h3>

                                <p className="text-sm text-slate-600 line-clamp-2">
                                  {post.caption}
                                </p>

                                <div className="pt-2 flex flex-wrap items-center gap-2">
                                  <Button
                                    size="sm"
                                    onClick={() => handleApprove(post)}
                                    disabled={isUpdating}
                                  >
                                    {isUpdating ? (
                                      <Loader2
                                        className="h-3.5 w-3.5 animate-spin"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <Check
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                      />
                                    )}
                                    Approve
                                  </Button>

                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      handleOpenRequestChanges(post.id)
                                    }
                                    disabled={isUpdating}
                                  >
                                    <MessageSquare
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                    Request changes
                                  </Button>

                                  <Link
                                    to={`/posts/${post.id}`}
                                    className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap"
                                  >
                                    View full post
                                    <ArrowUpRight
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                  </Link>
                                </div>
                              </div>
                            </div>

                            {isRequesting && (
                              <div className="sm:pl-36 pt-2">
                                <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                                  <Label
                                    htmlFor={`changes-note-${post.id}`}
                                    className="text-xs font-semibold text-slate-700"
                                  >
                                    What changes would you like?
                                  </Label>
                                  <textarea
                                    id={`changes-note-${post.id}`}
                                    rows={2}
                                    value={changeNote}
                                    onChange={(e) => {
                                      setChangeNote(e.target.value);
                                      if (changeNoteError)
                                        setChangeNoteError(null);
                                    }}
                                    placeholder="Example: Update the offer price to ₹799 and mention Kochi dispatch."
                                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                                  />
                                  {changeNoteError && (
                                    <p
                                      role="alert"
                                      className="text-xs font-medium text-red-600"
                                    >
                                      {changeNoteError}
                                    </p>
                                  )}
                                  <div className="flex items-center justify-end gap-2">
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => {
                                        setRequestingPostId(null);
                                        setChangeNote('');
                                        setChangeNoteError(null);
                                      }}
                                    >
                                      Cancel
                                    </Button>
                                    <Button
                                      type="button"
                                      size="sm"
                                      onClick={() =>
                                        handleSubmitRequestChanges(post)
                                      }
                                      disabled={isUpdating}
                                    >
                                      Send feedback
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Upcoming Posts (Next 7 Days) Timeline */}
                <section
                  id="upcoming-posts"
                  className="rounded-lg border border-slate-200 bg-white"
                >
                  <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        Upcoming posts (next 7 days)
                      </h2>
                      <p className="mt-0.5 text-sm text-slate-600">
                        Scheduled queue from 06 Dec 2026 to 12 Dec 2026 ·
                        Asia/Kolkata
                      </p>
                    </div>
                    <Link
                      to="/calendar"
                      className="text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap shrink-0"
                    >
                      Open calendar
                    </Link>
                  </div>

                  {upcomingNext7Days.length === 0 ? (
                    <div className="px-6 py-8 text-center">
                      <p className="text-sm font-medium text-slate-900">
                        No posts scheduled in the next 7 days
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Use Create post in the sidebar to add one to this week.
                      </p>
                    </div>
                  ) : (
                    <ol className="px-6 py-5 space-y-0">
                      {upcomingNext7Days.map((post, index) => {
                        const isLast = index === upcomingNext7Days.length - 1;
                        const statusColor =
                          post.status === 'Approved'
                            ? 'text-[#0F766E]'
                            : post.status === 'Changes requested'
                              ? 'text-red-600'
                              : 'text-amber-700';
                        const nodeColor =
                          post.status === 'Approved'
                            ? 'bg-[#0F766E] border-[#0F766E]'
                            : post.status === 'Changes requested'
                              ? 'bg-red-500 border-red-500'
                              : 'bg-[#F59E0B] border-[#F59E0B]';

                        return (
                          <li
                            key={post.id}
                            className="relative flex gap-4 pb-6 last:pb-0"
                          >
                            {/* Timeline vertical rail */}
                            {!isLast && (
                              <span
                                aria-hidden="true"
                                className="absolute left-[5.75rem] sm:left-[7.25rem] top-3 bottom-0 w-px bg-slate-200"
                              />
                            )}

                            {/* Date & Time (IST) */}
                            <div className="w-20 sm:w-26 shrink-0 pt-0.5 text-right pr-2">
                              <p className="text-xs font-semibold text-slate-900 tabular-nums">
                                {formatDateIST(post.scheduledDate)}
                              </p>
                              <p className="text-[11px] text-slate-500 tabular-nums">
                                {post.scheduledTimeIST}
                              </p>
                            </div>

                            {/* Timeline Node */}
                            <div className="relative flex items-start pt-1.5 shrink-0">
                              <span
                                aria-hidden="true"
                                className={cn(
                                  'h-2.5 w-2.5 rounded-full border-2 ring-4 ring-white',
                                  nodeColor
                                )}
                              />
                            </div>

                            {/* Timeline Card Row */}
                            <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50/60 p-3.5">
                              <div className="flex items-start gap-3 min-w-0">
                                <PostThumbnail
                                  src={post.thumbnailUrl}
                                  alt={post.thumbnailAlt}
                                  channel={post.channel}
                                  size="sm"
                                />
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="font-medium text-slate-700">
                                      {post.platforms &&
                                      post.platforms.length > 0
                                        ? post.platforms.join(', ')
                                        : post.channel}
                                    </span>
                                    <span
                                      aria-hidden="true"
                                      className="text-slate-400"
                                    >
                                      ·
                                    </span>
                                    <span
                                      className={cn('font-medium', statusColor)}
                                    >
                                      {post.status}
                                    </span>
                                  </div>
                                  <h3 className="mt-0.5 text-sm font-semibold text-slate-900 truncate">
                                    <Link
                                      to={`/posts/${post.id}`}
                                      className="hover:text-[#0F766E] hover:underline"
                                    >
                                      {post.title}
                                    </Link>
                                  </h3>
                                  <p className="mt-0.5 text-xs text-slate-600 line-clamp-1">
                                    {post.caption}
                                  </p>
                                </div>
                              </div>

                              <Link
                                to={`/posts/${post.id}`}
                                className="text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap shrink-0 self-start sm:self-center"
                              >
                                Review post
                              </Link>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </section>
              </div>

              {/* Right Sidebar */}
              <aside className="lg:col-span-4 space-y-6">
                {/* Quick Actions */}
                <section
                  aria-label="Quick actions"
                  className="rounded-lg border border-slate-200 bg-white p-6 space-y-4"
                >
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Quick actions
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Request a new post or inspect your monthly schedule.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <Button
                      type="button"
                      className="w-full justify-center"
                      asChild
                    >
                      <Link to="/posts/new">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Create post
                      </Link>
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full justify-center"
                      asChild
                    >
                      <Link to="/calendar">
                        <CalendarDays className="h-4 w-4" aria-hidden="true" />
                        View calendar
                      </Link>
                    </Button>
                  </div>
                </section>

                {/* Connected Accounts */}
                <section
                  id="connected-accounts"
                  className="rounded-lg border border-slate-200 bg-white"
                >
                  <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between gap-3">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Connected accounts
                    </h2>
                    <Link
                      to="/onboarding/social-accounts"
                      className="text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap"
                    >
                      Manage
                    </Link>
                  </div>
                  <div className="divide-y divide-slate-200">
                    {data.connectedAccounts.map((acc) => (
                      <div
                        key={acc.id}
                        className="flex items-center justify-between gap-3 px-5 py-3.5"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900">
                            {acc.platform}
                          </p>
                          <p className="text-xs text-slate-500 truncate tabular-nums">
                            {acc.handle}
                          </p>
                        </div>
                        {acc.platform === 'WhatsApp Business' &&
                        acc.status !== 'Connected' ? (
                          <Link
                            to="/onboarding/whatsapp"
                            className="text-xs font-medium text-amber-700 hover:underline whitespace-nowrap shrink-0"
                          >
                            {acc.status}
                          </Link>
                        ) : (
                          <span
                            className={cn(
                              'text-xs font-medium whitespace-nowrap shrink-0',
                              acc.status === 'Connected'
                                ? 'text-[#0F766E]'
                                : 'text-amber-700'
                            )}
                          >
                            {acc.status}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </section>

                {/* Monthly Plan */}
                <section
                  id="subscription"
                  className="rounded-lg border border-slate-200 bg-white p-5 space-y-4"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Monthly plan
                    </h2>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-medium text-[#0F766E]">
                        {data.subscription.status}
                      </span>
                      <Link
                        to="/subscription"
                        className="text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap"
                      >
                        Manage
                      </Link>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600">
                    {data.subscription.planName}
                  </p>

                  <div className="grid grid-cols-2 gap-4 border-t border-slate-200 pt-3.5">
                    <div>
                      <p className="text-xs text-slate-500">Monthly fee</p>
                      <p className="mt-1 text-base font-semibold text-slate-900 tabular-nums">
                        {formatINR(data.subscription.monthlyAmountINR)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Next billing</p>
                      <p className="mt-1 text-base font-semibold text-slate-900 tabular-nums">
                        {formatDateIST(data.subscription.nextBillingDate)}
                      </p>
                    </div>
                  </div>
                </section>

                <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-medium text-slate-600">
                  <Link
                    to="/invoices"
                    className="hover:text-[#0F766E] hover:underline"
                  >
                    View GST invoices
                  </Link>
                  <Link
                    to="/admin/clients"
                    className="hover:text-[#0F766E] hover:underline"
                  >
                    Admin clients
                  </Link>
                  <Link
                    to="/settings"
                    className="hover:text-[#0F766E] hover:underline"
                  >
                    Account settings
                  </Link>
                </div>
              </aside>
            </div>
          </>
        )}
      </main>

      {/* Create Post Modal */}
      {isCreateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-post-title"
        >
          <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-lg space-y-5">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
              <div>
                <h2
                  id="create-post-title"
                  className="text-base font-semibold text-slate-900"
                >
                  Create post request
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Schedule a new post in Asia/Kolkata (IST) for review.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                aria-label="Close modal"
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4">
              {createError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                  <AlertDescription>{createError}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="create-post-name">Post title</Label>
                <Input
                  id="create-post-name"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Example: Pongal Gift Box Pre-Order"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="create-post-channel">Channel</Label>
                  <select
                    id="create-post-channel"
                    value={newChannel}
                    onChange={(e) =>
                      setNewChannel(e.target.value as PostPlatform)
                    }
                    className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="Facebook">Facebook</option>
                    <option value="WhatsApp Business">WhatsApp Business</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="create-post-date">Date</Label>
                  <Input
                    id="create-post-date"
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="tabular-nums"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="create-post-time">Time (IST)</Label>
                  <Input
                    id="create-post-time"
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="create-post-caption">Caption</Label>
                <textarea
                  id="create-post-caption"
                  rows={3}
                  value={newCaption}
                  onChange={(e) => setNewCaption(e.target.value)}
                  placeholder="Write the message or offer details for your customers..."
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateOpen(false)}
                  disabled={isCreating}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      Saving...
                    </>
                  ) : (
                    'Add to queue'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Content Calendar Modal */}
      {isCalendarOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="calendar-modal-title"
        >
          <div className="w-full max-w-2xl rounded-lg border border-slate-200 bg-white p-6 shadow-lg space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
              <div>
                <h2
                  id="calendar-modal-title"
                  className="text-base font-semibold text-slate-900"
                >
                  Content calendar · December 2026
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  All scheduled posts in Asia/Kolkata timezone
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCalendarOpen(false)}
                aria-label="Close calendar"
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto divide-y divide-slate-200">
              {(data?.posts ?? []).length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  No posts scheduled for December 2026 yet.
                </p>
              ) : (
                data!.posts.map((post) => (
                  <div
                    key={post.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-28 shrink-0">
                        <p className="text-xs font-semibold text-slate-900 tabular-nums">
                          {formatDateIST(post.scheduledDate)}
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {post.scheduledTimeIST}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <Link
                          to={`/posts/${post.id}`}
                          onClick={() => setIsCalendarOpen(false)}
                          className="text-sm font-medium text-slate-900 hover:text-[#0F766E] hover:underline"
                        >
                          {post.title}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {post.platforms?.join(', ') || post.channel} ·{' '}
                          <span
                            className={cn(
                              'font-medium',
                              post.status === 'Approved'
                                ? 'text-[#0F766E]'
                                : post.status === 'Changes requested'
                                  ? 'text-red-600'
                                  : 'text-amber-700'
                            )}
                          >
                            {post.status}
                          </span>
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/posts/${post.id}`}
                      onClick={() => setIsCalendarOpen(false)}
                      className="text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap shrink-0"
                    >
                      Open post
                    </Link>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-slate-200 pt-3 flex items-center justify-between">
              <Link
                to="/settings/posting-preferences"
                onClick={() => setIsCalendarOpen(false)}
                className="text-xs font-medium text-[#0F766E] hover:underline"
              >
                Edit posting schedule preferences
              </Link>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCalendarOpen(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
