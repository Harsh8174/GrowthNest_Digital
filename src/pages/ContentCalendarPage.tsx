import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  GripVertical,
  Image as ImageIcon,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  X,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { cn } from '@/src/lib/utils';
import {
  ApiError,
  approveCalendarPost,
  CalendarPlatform,
  CalendarPostItem,
  CalendarPostStatus,
  clearAuthSession,
  createCalendarPost,
  fetchCalendarPosts,
  getAuthSession,
  rescheduleCalendarPost,
} from '@/src/services/api';

type ViewMode = 'month' | 'week';
type PreviewScenario = 'populated' | 'empty' | 'error';

const TODAY_DATE_KEY = '2026-12-06';

const WEEKDAY_NAMES_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const MONTH_NAMES_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const PLATFORM_OPTIONS: ('All' | CalendarPlatform)[] = [
  'All',
  'Facebook',
  'Instagram',
  'WhatsApp',
];

const STATUS_OPTIONS: ('All' | CalendarPostStatus)[] = [
  'All',
  'Draft',
  'Scheduled',
  'Published',
  'Failed',
  'Needs approval',
];

const STATUS_STYLES: Record<
  CalendarPostStatus,
  {
    card: string;
    dot: string;
    panelText: string;
    panelSurface: string;
  }
> = {
  Draft: {
    card: 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200/75',
    dot: 'bg-slate-500',
    panelText: 'text-slate-700',
    panelSurface: 'border-slate-200 bg-slate-100',
  },
  Scheduled: {
    card: 'border-teal-300 bg-teal-50 text-[#0F766E] hover:bg-teal-100/75',
    dot: 'bg-[#0F766E]',
    panelText: 'text-[#0F766E]',
    panelSurface: 'border-teal-200 bg-teal-50',
  },
  Published: {
    card: 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100/75',
    dot: 'bg-emerald-600',
    panelText: 'text-emerald-800',
    panelSurface: 'border-emerald-200 bg-emerald-50',
  },
  Failed: {
    card: 'border-red-300 bg-red-50 text-red-800 hover:bg-red-100/75',
    dot: 'bg-red-600',
    panelText: 'text-red-700',
    panelSurface: 'border-red-200 bg-red-50',
  },
  'Needs approval': {
    card: 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100/75',
    dot: 'bg-[#F59E0B]',
    panelText: 'text-amber-800',
    panelSurface: 'border-amber-200 bg-amber-50',
  },
};

function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function toDateKey(utcDate: Date): string {
  const y = utcDate.getUTCFullYear();
  const m = String(utcDate.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utcDate.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysToKey(dateKey: string, deltaDays: number): string {
  const dt = parseDateKey(dateKey);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return toDateKey(dt);
}

function formatDateKeyDDMMMYYYY(dateKey: string): string {
  const dt = parseDateKey(dateKey);
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  const mmm = MONTH_NAMES_SHORT[dt.getUTCMonth()];
  const yyyy = dt.getUTCFullYear();
  return `${dd} ${mmm} ${yyyy}`;
}

function formatDateKeyWithWeekday(dateKey: string): string {
  const dt = parseDateKey(dateKey);
  const wd = WEEKDAY_NAMES_SHORT[dt.getUTCDay()];
  return `${wd}, ${formatDateKeyDDMMMYYYY(dateKey)}`;
}

function getMonthGridDays(year: number, monthIndex: number): {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}[] {
  const firstOfMonth = new Date(Date.UTC(year, monthIndex, 1));
  const startDayOfWeek = firstOfMonth.getUTCDay(); // 0 = Sun
  const gridStart = new Date(Date.UTC(year, monthIndex, 1 - startDayOfWeek));

  const lastOfMonth = new Date(Date.UTC(year, monthIndex + 1, 0));
  const totalDays = startDayOfWeek + lastOfMonth.getUTCDate();
  const cellCount = totalDays > 35 ? 42 : 35;

  const cells: {
    dateKey: string;
    dayNumber: number;
    inCurrentMonth: boolean;
  }[] = [];
  for (let i = 0; i < cellCount; i += 1) {
    const cellDate = new Date(gridStart);
    cellDate.setUTCDate(gridStart.getUTCDate() + i);
    cells.push({
      dateKey: toDateKey(cellDate),
      dayNumber: cellDate.getUTCDate(),
      inCurrentMonth: cellDate.getUTCMonth() === monthIndex,
    });
  }
  return cells;
}

function getWeekGridDays(anchorDateKey: string): {
  dateKey: string;
  dayNumber: number;
  weekdayShort: string;
  monthShort: string;
}[] {
  const anchor = parseDateKey(anchorDateKey);
  const dow = anchor.getUTCDay();
  const weekStart = new Date(anchor);
  weekStart.setUTCDate(anchor.getUTCDate() - dow);

  const days: {
    dateKey: string;
    dayNumber: number;
    weekdayShort: string;
    monthShort: string;
  }[] = [];
  for (let i = 0; i < 7; i += 1) {
    const dt = new Date(weekStart);
    dt.setUTCDate(weekStart.getUTCDate() + i);
    days.push({
      dateKey: toDateKey(dt),
      dayNumber: dt.getUTCDate(),
      weekdayShort: WEEKDAY_NAMES_SHORT[dt.getUTCDay()],
      monthShort: MONTH_NAMES_SHORT[dt.getUTCMonth()],
    });
  }
  return days;
}

function getShortPlatformLabel(platform: CalendarPlatform): string {
  if (platform === 'Instagram') return 'IG';
  if (platform === 'Facebook') return 'FB';
  return 'WA';
}

function PreviewMedia({
  src,
  alt,
  platform,
}: {
  src: string | null;
  alt: string;
  platform: CalendarPlatform;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-44 w-full flex-col items-center justify-center rounded-md border border-slate-200 bg-slate-100 text-slate-500">
        <ImageIcon className="h-6 w-6 text-slate-400" aria-hidden="true" />
        <span className="mt-1.5 text-xs font-medium">
          No media attached ({platform})
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-48 w-full rounded-md border border-slate-200 bg-slate-100 object-cover"
    />
  );
}

export function ContentCalendarPage() {
  const navigate = useNavigate();
  const session = getAuthSession();

  const [posts, setPosts] = useState<CalendarPostItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [scenario, setScenario] = useState<PreviewScenario>('populated');

  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [cursorDateKey, setCursorDateKey] = useState<string>(TODAY_DATE_KEY);

  // Filters
  const [platformFilter, setPlatformFilter] = useState<
    'All' | CalendarPlatform
  >('All');
  const [statusFilter, setStatusFilter] = useState<'All' | CalendarPostStatus>(
    'All'
  );

  // Selected post for side panel preview
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [isApprovingId, setIsApprovingId] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  // Drag-and-drop + reschedule confirmation dialog
  const [draggingPostId, setDraggingPostId] = useState<string | null>(null);
  const [dragOverDateKey, setDragOverDateKey] = useState<string | null>(null);
  const [pendingReschedule, setPendingReschedule] = useState<{
    post: CalendarPostItem;
    targetDateKey: string;
    targetTime24: string;
  } | null>(null);
  const [isRescheduling, setIsRescheduling] = useState(false);

  // New Post modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPlatform, setNewPlatform] = useState<CalendarPlatform>('Instagram');
  const [newStatus, setNewStatus] = useState<
    'Draft' | 'Needs approval' | 'Scheduled'
  >('Needs approval');
  const [newDateKey, setNewDateKey] = useState('2026-12-09');
  const [newTime24, setNewTime24] = useState('11:00');
  const [newCaption, setNewCaption] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const loadPosts = useCallback(async (mode: PreviewScenario) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await fetchCalendarPosts({
        simulateEmpty: mode === 'empty',
        simulateError: mode === 'error',
      });
      setPosts(data);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : 'Unable to load your content calendar right now.'
      );
      setPosts([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts(scenario);
  }, [loadPosts, scenario]);

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login', { replace: true });
  };

  const cursorDate = useMemo(
    () => parseDateKey(cursorDateKey),
    [cursorDateKey]
  );
  const activeYear = cursorDate.getUTCFullYear();
  const activeMonthIndex = cursorDate.getUTCMonth();

  const monthCells = useMemo(
    () => getMonthGridDays(activeYear, activeMonthIndex),
    [activeYear, activeMonthIndex]
  );
  const weekDays = useMemo(
    () => getWeekGridDays(cursorDateKey),
    [cursorDateKey]
  );

  const periodHeading = useMemo(() => {
    if (viewMode === 'month') {
      return `${MONTH_NAMES_FULL[activeMonthIndex]} ${activeYear}`;
    }
    const start = weekDays[0].dateKey;
    const end = weekDays[6].dateKey;
    return `${formatDateKeyDDMMMYYYY(start)} – ${formatDateKeyDDMMMYYYY(end)}`;
  }, [viewMode, activeMonthIndex, activeYear, weekDays]);

  const handlePrevPeriod = () => {
    if (viewMode === 'month') {
      const prevMonth = new Date(Date.UTC(activeYear, activeMonthIndex - 1, 1));
      setCursorDateKey(toDateKey(prevMonth));
    } else {
      setCursorDateKey((prev) => addDaysToKey(prev, -7));
    }
  };

  const handleNextPeriod = () => {
    if (viewMode === 'month') {
      const nextMonth = new Date(Date.UTC(activeYear, activeMonthIndex + 1, 1));
      setCursorDateKey(toDateKey(nextMonth));
    } else {
      setCursorDateKey((prev) => addDaysToKey(prev, 7));
    }
  };

  const handleToday = () => {
    setCursorDateKey(TODAY_DATE_KEY);
  };

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const platformMatches =
        platformFilter === 'All' ||
        post.platform === platformFilter ||
        post.platforms.includes(platformFilter);
      const statusMatches =
        statusFilter === 'All' || post.status === statusFilter;
      return platformMatches && statusMatches;
    });
  }, [posts, platformFilter, statusFilter]);

  const postsByDateKey = useMemo(() => {
    const map = new Map<string, CalendarPostItem[]>();
    for (const post of filteredPosts) {
      const list = map.get(post.scheduledDateKey) ?? [];
      list.push(post);
      map.set(post.scheduledDateKey, list);
    }
    return map;
  }, [filteredPosts]);

  // Mobile agenda posts within the active month or week
  const agendaGroups = useMemo(() => {
    const allowedKeys = new Set(
      viewMode === 'month'
        ? monthCells
            .filter((c) => c.inCurrentMonth)
            .map((c) => c.dateKey)
        : weekDays.map((d) => d.dateKey)
    );

    const grouped = new Map<string, CalendarPostItem[]>();
    for (const post of filteredPosts) {
      if (!allowedKeys.has(post.scheduledDateKey)) continue;
      const list = grouped.get(post.scheduledDateKey) ?? [];
      list.push(post);
      grouped.set(post.scheduledDateKey, list);
    }

    return Array.from(grouped.entries()).sort(([a], [b]) =>
      a.localeCompare(b)
    );
  }, [filteredPosts, viewMode, monthCells, weekDays]);

  const selectedPost = useMemo(
    () => posts.find((p) => p.id === selectedPostId) ?? null,
    [posts, selectedPostId]
  );

  // Drag & drop handlers
  const handleDragStart = (
    e: React.DragEvent<HTMLElement>,
    postId: string
  ) => {
    setDraggingPostId(postId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', postId);
  };

  const handleDragEnd = () => {
    setDraggingPostId(null);
    setDragOverDateKey(null);
  };

  const handleDayDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    dateKey: string
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverDateKey !== dateKey) {
      setDragOverDateKey(dateKey);
    }
  };

  const handleDayDrop = (
    e: React.DragEvent<HTMLDivElement>,
    targetDateKey: string
  ) => {
    e.preventDefault();
    const droppedId = e.dataTransfer.getData('text/plain') || draggingPostId;
    setDraggingPostId(null);
    setDragOverDateKey(null);
    if (!droppedId) return;

    const post = posts.find((p) => p.id === droppedId);
    if (!post || post.scheduledDateKey === targetDateKey) return;

    setPendingReschedule({
      post,
      targetDateKey,
      targetTime24: post.scheduledTime24,
    });
  };

  const handleConfirmReschedule = async () => {
    if (!pendingReschedule) return;
    setIsRescheduling(true);
    setActionBanner(null);
    try {
      const updated = await rescheduleCalendarPost({
        postId: pendingReschedule.post.id,
        newDateKey: pendingReschedule.targetDateKey,
        newTime24: pendingReschedule.targetTime24,
      });
      setPosts((prev) =>
        prev
          .map((item) => (item.id === updated.id ? updated : item))
          .sort(
            (a, b) =>
              new Date(a.scheduledDateIso).getTime() -
              new Date(b.scheduledDateIso).getTime()
          )
      );
      setActionBanner(
        `Rescheduled "${updated.title}" to ${formatDateKeyDDMMMYYYY(updated.scheduledDateKey)} · ${updated.scheduledTimeIST}.`
      );
      setPendingReschedule(null);
    } finally {
      setIsRescheduling(false);
    }
  };

  const handleApproveFromPanel = async (post: CalendarPostItem) => {
    setIsApprovingId(post.id);
    setActionBanner(null);
    try {
      const updated = await approveCalendarPost(post.id);
      setPosts((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setActionBanner(
        `Approved "${updated.title}". Status updated to Scheduled.`
      );
    } finally {
      setIsApprovingId(null);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCaption.trim() || !newDateKey) {
      setCreateError('Enter a post title, scheduled date, and caption.');
      return;
    }

    setIsCreating(true);
    setCreateError(null);
    try {
      const created = await createCalendarPost({
        title: newTitle,
        platform: newPlatform,
        status: newStatus,
        dateKey: newDateKey,
        time24: newTime24 || '11:00',
        caption: newCaption,
      });
      if (scenario === 'empty') {
        setScenario('populated');
      } else {
        setPosts((prev) =>
          [...prev, created].sort(
            (a, b) =>
              new Date(a.scheduledDateIso).getTime() -
              new Date(b.scheduledDateIso).getTime()
          )
        );
      }
      setCursorDateKey(created.scheduledDateKey);
      setIsCreateOpen(false);
      setNewTitle('');
      setNewCaption('');
      setActionBanner(
        `Added "${created.title}" on ${formatDateKeyDDMMMYYYY(created.scheduledDateKey)}.`
      );
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : 'Unable to save post right now.'
      );
    } finally {
      setIsCreating(false);
    }
  };

  const hasActiveFilters =
    platformFilter !== 'All' || statusFilter !== 'All';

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
              className="text-slate-900 hover:text-[#0F766E] whitespace-nowrap shrink-0"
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

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 space-y-5">
        {/* Page Header with "New post" Button Top Right */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-600">
              {session?.user.businessName ?? 'SpiceCraft Foods Pvt. Ltd.'} ·
              Asia/Kolkata
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Content calendar
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex items-center rounded-md border border-slate-200 bg-white p-1"
              role="group"
              aria-label="Calendar data state"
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
                    setActionBanner(null);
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
              onClick={() => loadPosts(scenario)}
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
              onClick={() => {
                setCreateError(null);
                setIsCreateOpen(true);
              }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New post
            </Button>
          </div>
        </div>

        {/* Action Banner */}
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

        {/* Controls Bar: Month/Week Toggle, Navigation, Platform & Status Filters */}
        <section
          aria-label="Calendar controls and filters"
          className="rounded-lg border border-slate-200 bg-white p-4 space-y-4"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Period Navigation & View Toggle */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 p-1"
                role="group"
                aria-label="Calendar view mode"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('month')}
                  className={cn(
                    'px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap',
                    viewMode === 'month'
                      ? 'bg-[#0F766E] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  Month
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('week')}
                  className={cn(
                    'px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap',
                    viewMode === 'week'
                      ? 'bg-[#0F766E] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  Week
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handlePrevPeriod}
                  aria-label={
                    viewMode === 'month' ? 'Previous month' : 'Previous week'
                  }
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleToday}
                >
                  Today
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleNextPeriod}
                  aria-label={viewMode === 'month' ? 'Next month' : 'Next week'}
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>

              <h2 className="text-base font-semibold text-slate-900 tabular-nums">
                {periodHeading}
              </h2>
            </div>

            {/* Filters: Platform & Status */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <Label
                  htmlFor="filter-platform"
                  className="text-xs font-medium text-slate-500 whitespace-nowrap"
                >
                  Platform
                </Label>
                <select
                  id="filter-platform"
                  value={platformFilter}
                  onChange={(e) =>
                    setPlatformFilter(
                      e.target.value as 'All' | CalendarPlatform
                    )
                  }
                  className="h-9 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                >
                  {PLATFORM_OPTIONS.map((platform) => (
                    <option key={platform} value={platform}>
                      {platform === 'All' ? 'All platforms' : platform}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <Label
                  htmlFor="filter-status"
                  className="text-xs font-medium text-slate-500 whitespace-nowrap"
                >
                  Status
                </Label>
                <select
                  id="filter-status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(
                      e.target.value as 'All' | CalendarPostStatus
                    )
                  }
                  className="h-9 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status === 'All' ? 'All statuses' : status}
                    </option>
                  ))}
                </select>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setPlatformFilter('All');
                    setStatusFilter('All');
                  }}
                  className="text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {/* Status Legend + Drag Hint */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {(
                [
                  'Draft',
                  'Scheduled',
                  'Published',
                  'Failed',
                  'Needs approval',
                ] as const
              ).map((status) => (
                <span key={status} className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'h-2.5 w-2.5 rounded-full',
                      STATUS_STYLES[status].dot
                    )}
                  />
                  <span>{status}</span>
                </span>
              ))}
            </div>
            <p className="hidden md:block text-xs text-slate-500">
              Drag any post card onto another day to reschedule · Click a card
              to preview
            </p>
          </div>
        </section>

        {/* Loading State */}
        {isLoading && (
          <div
            className="rounded-lg border border-slate-200 bg-white p-5 space-y-4"
            aria-busy="true"
            aria-label="Loading content calendar"
          >
            <div className="hidden md:grid grid-cols-7 gap-3">
              {Array.from({ length: 14 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-28 rounded-md border border-slate-100 bg-slate-50 p-2.5 space-y-2"
                >
                  <div className="h-3 w-6 rounded bg-slate-200 animate-pulse" />
                  <div className="h-8 w-full rounded bg-slate-200/70 animate-pulse" />
                </div>
              ))}
            </div>
            <div className="md:hidden space-y-3">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="h-20 rounded-md border border-slate-100 bg-slate-50 animate-pulse"
                />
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
                <AlertTitle>Could not load calendar</AlertTitle>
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
                loadPosts('populated');
              }}
              className="shrink-0 bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </Alert>
        )}

        {/* Empty State (no posts at all or filters hide all posts) */}
        {!isLoading && !errorMessage && posts.length === 0 && (
          <section className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center">
            <CalendarIcon
              className="mx-auto h-8 w-8 text-slate-400"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-lg font-semibold text-slate-900">
              No posts on your calendar yet
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
              Create your first post request or let our team schedule upcoming
              content for Facebook, Instagram, and WhatsApp.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button
                type="button"
                onClick={() => {
                  setCreateError(null);
                  setIsCreateOpen(true);
                }}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                New post
              </Button>
            </div>
          </section>
        )}

        {!isLoading &&
          !errorMessage &&
          posts.length > 0 &&
          filteredPosts.length === 0 && (
            <section className="rounded-lg border border-slate-200 bg-white px-6 py-10 text-center">
              <h2 className="text-base font-semibold text-slate-900">
                No posts match your selected filters
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Clear the platform or status filter to view all scheduled posts.
              </p>
              <div className="mt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPlatformFilter('All');
                    setStatusFilter('All');
                  }}
                >
                  Clear filters
                </Button>
              </div>
            </section>
          )}

        {/* Calendar Views (when posts exist & match filters) */}
        {!isLoading && !errorMessage && filteredPosts.length > 0 && (
          <>
            {/* Desktop / Tablet Grid Views */}
            <div className="hidden md:block">
              {viewMode === 'month' ? (
                <section
                  aria-label="Monthly calendar grid"
                  className="overflow-hidden rounded-lg border border-slate-200 bg-white"
                >
                  {/* Weekday Header Row */}
                  <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
                    {WEEKDAY_NAMES_SHORT.map((day) => (
                      <div
                        key={day}
                        className="px-3 py-2.5 text-xs font-semibold text-slate-600 border-r border-slate-200 last:border-r-0"
                      >
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Month Cells */}
                  <div className="grid grid-cols-7">
                    {monthCells.map((cell) => {
                      const dayPosts = postsByDateKey.get(cell.dateKey) ?? [];
                      const isToday = cell.dateKey === TODAY_DATE_KEY;
                      const isDropTarget = dragOverDateKey === cell.dateKey;

                      return (
                        <div
                          key={cell.dateKey}
                          onDragOver={(e) => handleDayDragOver(e, cell.dateKey)}
                          onDragLeave={() => {
                            if (dragOverDateKey === cell.dateKey) {
                              setDragOverDateKey(null);
                            }
                          }}
                          onDrop={(e) => handleDayDrop(e, cell.dateKey)}
                          className={cn(
                            'min-h-[126px] border-b border-r border-slate-200 p-2 transition-colors [&:nth-child(7n)]:border-r-0',
                            !cell.inCurrentMonth && 'bg-slate-50/70',
                            isToday && 'bg-teal-50/35',
                            isDropTarget &&
                              'bg-teal-50 ring-2 ring-inset ring-[#0F766E]'
                          )}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span
                              className={cn(
                                'inline-flex h-6 min-w-[24px] items-center justify-center rounded px-1 text-xs font-semibold tabular-nums',
                                isToday
                                  ? 'bg-[#0F766E] text-white'
                                  : cell.inCurrentMonth
                                    ? 'text-slate-800'
                                    : 'text-slate-400'
                              )}
                            >
                              {cell.dayNumber}
                            </span>
                            {isToday && (
                              <span className="text-[10px] font-medium text-[#0F766E]">
                                Today
                              </span>
                            )}
                          </div>

                          <div className="space-y-1.5">
                            {dayPosts.map((post) => {
                              const style = STATUS_STYLES[post.status];
                              const isDragging = draggingPostId === post.id;
                              return (
                                <button
                                  key={post.id}
                                  type="button"
                                  draggable
                                  onDragStart={(e) =>
                                    handleDragStart(e, post.id)
                                  }
                                  onDragEnd={handleDragEnd}
                                  onClick={() => setSelectedPostId(post.id)}
                                  className={cn(
                                    'w-full rounded border px-2 py-1.5 text-left transition-colors cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]',
                                    style.card,
                                    isDragging && 'opacity-45'
                                  )}
                                >
                                  <div className="flex items-center justify-between gap-1 text-[10px] font-medium opacity-85">
                                    <span className="tabular-nums truncate">
                                      {post.scheduledTimeIST.replace(' IST', '')}{' '}
                                      · {getShortPlatformLabel(post.platform)}
                                    </span>
                                    <GripVertical
                                      className="h-3 w-3 shrink-0 opacity-60"
                                      aria-hidden="true"
                                    />
                                  </div>
                                  <p className="mt-0.5 text-xs font-semibold leading-snug truncate">
                                    {post.title}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : (
                /* Week Grid View */
                <section
                  aria-label="Weekly calendar grid"
                  className="overflow-hidden rounded-lg border border-slate-200 bg-white"
                >
                  <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
                    {weekDays.map((day) => {
                      const isToday = day.dateKey === TODAY_DATE_KEY;
                      return (
                        <div
                          key={day.dateKey}
                          className={cn(
                            'px-3 py-3 border-r border-slate-200 last:border-r-0',
                            isToday && 'bg-teal-50/60'
                          )}
                        >
                          <p className="text-xs font-medium text-slate-500">
                            {day.weekdayShort}
                          </p>
                          <p
                            className={cn(
                              'mt-0.5 text-sm font-semibold tabular-nums',
                              isToday ? 'text-[#0F766E]' : 'text-slate-900'
                            )}
                          >
                            {String(day.dayNumber).padStart(2, '0')}{' '}
                            {day.monthShort}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-7">
                    {weekDays.map((day) => {
                      const dayPosts = postsByDateKey.get(day.dateKey) ?? [];
                      const isToday = day.dateKey === TODAY_DATE_KEY;
                      const isDropTarget = dragOverDateKey === day.dateKey;

                      return (
                        <div
                          key={day.dateKey}
                          onDragOver={(e) => handleDayDragOver(e, day.dateKey)}
                          onDragLeave={() => {
                            if (dragOverDateKey === day.dateKey) {
                              setDragOverDateKey(null);
                            }
                          }}
                          onDrop={(e) => handleDayDrop(e, day.dateKey)}
                          className={cn(
                            'min-h-[360px] border-r border-slate-200 last:border-r-0 p-2.5 space-y-2.5 transition-colors',
                            isToday && 'bg-teal-50/25',
                            isDropTarget &&
                              'bg-teal-50 ring-2 ring-inset ring-[#0F766E]'
                          )}
                        >
                          {dayPosts.length === 0 ? (
                            <p className="pt-4 text-center text-[11px] text-slate-400">
                              No posts
                            </p>
                          ) : (
                            dayPosts.map((post) => {
                              const style = STATUS_STYLES[post.status];
                              const isDragging = draggingPostId === post.id;
                              return (
                                <button
                                  key={post.id}
                                  type="button"
                                  draggable
                                  onDragStart={(e) =>
                                    handleDragStart(e, post.id)
                                  }
                                  onDragEnd={handleDragEnd}
                                  onClick={() => setSelectedPostId(post.id)}
                                  className={cn(
                                    'w-full rounded-md border p-2.5 text-left transition-colors cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]',
                                    style.card,
                                    isDragging && 'opacity-45'
                                  )}
                                >
                                  <div className="flex items-center justify-between gap-1 text-[11px] font-medium opacity-90">
                                    <span className="tabular-nums truncate">
                                      {post.scheduledTimeIST}
                                    </span>
                                    <GripVertical
                                      className="h-3.5 w-3.5 shrink-0 opacity-60"
                                      aria-hidden="true"
                                    />
                                  </div>
                                  <p className="mt-1 text-xs font-semibold leading-snug line-clamp-2">
                                    {post.title}
                                  </p>
                                  <p className="mt-1.5 text-[11px] opacity-85 truncate">
                                    {post.platform} · {post.status}
                                  </p>
                                </button>
                              );
                            })
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>

            {/* Mobile: Agenda List View Instead of Grid */}
            <section
              aria-label="Mobile agenda list"
              className="block md:hidden space-y-4"
            >
              {agendaGroups.length === 0 ? (
                <div className="rounded-lg border border-slate-200 bg-white px-5 py-8 text-center">
                  <p className="text-sm font-medium text-slate-900">
                    No posts scheduled in this{' '}
                    {viewMode === 'month' ? 'month' : 'week'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Switch dates above or tap New post to schedule one.
                  </p>
                </div>
              ) : (
                agendaGroups.map(([dateKey, dayPosts]) => (
                  <div
                    key={dateKey}
                    className="rounded-lg border border-slate-200 bg-white overflow-hidden"
                  >
                    <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900 tabular-nums">
                        {formatDateKeyWithWeekday(dateKey)}
                      </span>
                      {dateKey === TODAY_DATE_KEY && (
                        <span className="text-xs font-medium text-[#0F766E]">
                          Today
                        </span>
                      )}
                    </div>
                    <div className="divide-y divide-slate-200 p-3 space-y-2.5">
                      {dayPosts.map((post) => {
                        const style = STATUS_STYLES[post.status];
                        return (
                          <button
                            key={post.id}
                            type="button"
                            onClick={() => setSelectedPostId(post.id)}
                            className={cn(
                              'w-full rounded-md border p-3 text-left transition-colors',
                              style.card
                            )}
                          >
                            <div className="flex items-center justify-between gap-2 text-xs font-medium">
                              <span>
                                {post.platforms.join(', ')} ·{' '}
                                <span className="tabular-nums">
                                  {post.scheduledTimeIST}
                                </span>
                              </span>
                              <span>{post.status}</span>
                            </div>
                            <p className="mt-1 text-sm font-semibold">
                              {post.title}
                            </p>
                            <p className="mt-1 text-xs opacity-85 line-clamp-2">
                              {post.caption}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </section>
          </>
        )}
      </main>

      {/* Side Panel Post Preview */}
      {selectedPost && (
        <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/35">
          <div
            className="flex-1"
            onClick={() => setSelectedPostId(null)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="side-panel-post-title"
            className="w-full max-w-md bg-white border-l border-slate-200 shadow-xl flex flex-col h-full"
          >
            <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    'h-2.5 w-2.5 rounded-full',
                    STATUS_STYLES[selectedPost.status].dot
                  )}
                />
                <span
                  className={cn(
                    'text-xs font-semibold',
                    STATUS_STYLES[selectedPost.status].panelText
                  )}
                >
                  {selectedPost.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPostId(null)}
                aria-label="Close post preview"
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {selectedPost.platforms.join(', ')}
                </p>
                <h2
                  id="side-panel-post-title"
                  className="mt-1 text-lg font-semibold text-slate-900"
                >
                  {selectedPost.title}
                </h2>
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-600 tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  {formatDateKeyDDMMMYYYY(selectedPost.scheduledDateKey)} ·{' '}
                  {selectedPost.scheduledTimeIST}
                </p>
              </div>

              {selectedPost.status === 'Failed' && selectedPost.failureReason && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                  <AlertDescription>{selectedPost.failureReason}</AlertDescription>
                </Alert>
              )}

              <PreviewMedia
                src={selectedPost.mediaUrl}
                alt={selectedPost.mediaAlt}
                platform={selectedPost.platform}
              />

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-500">Caption</h3>
                <p className="text-sm leading-relaxed text-slate-800 whitespace-pre-line">
                  {selectedPost.caption}
                </p>
                {selectedPost.hashtags && (
                  <p className="text-xs font-medium text-[#0F766E]">
                    {selectedPost.hashtags}
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-slate-200 px-6 py-4 space-y-2.5 bg-slate-50">
              <div className="flex flex-wrap items-center gap-2">
                {selectedPost.status === 'Needs approval' && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleApproveFromPanel(selectedPost)}
                    disabled={isApprovingId === selectedPost.id}
                  >
                    {isApprovingId === selectedPost.id ? (
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    Approve
                  </Button>
                )}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setPendingReschedule({
                      post: selectedPost,
                      targetDateKey: selectedPost.scheduledDateKey,
                      targetTime24: selectedPost.scheduledTime24,
                    })
                  }
                >
                  <CalendarIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  Reschedule
                </Button>

                {selectedPost.linkedPostId && (
                  <Link
                    to={`/posts/${selectedPost.linkedPostId}`}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap"
                  >
                    Open full post
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Reschedule Confirmation Dialog (Drag & Drop or Side Panel) */}
      {pendingReschedule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reschedule-dialog-title"
        >
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-lg space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="reschedule-dialog-title"
                  className="text-base font-semibold text-slate-900"
                >
                  Confirm reschedule
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Move{' '}
                  <span className="font-medium text-slate-900">
                    "{pendingReschedule.post.title}"
                  </span>{' '}
                  to a new publishing date.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPendingReschedule(null)}
                aria-label="Cancel reschedule"
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5 flex items-center justify-between gap-3 text-xs">
              <div>
                <p className="text-slate-500">Current date</p>
                <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {formatDateKeyDDMMMYYYY(
                    pendingReschedule.post.scheduledDateKey
                  )}
                </p>
              </div>
              <ArrowRight
                className="h-4 w-4 text-slate-400 shrink-0"
                aria-hidden="true"
              />
              <div className="text-right">
                <p className="text-slate-500">New date</p>
                <p className="mt-0.5 font-semibold text-[#0F766E] tabular-nums">
                  {formatDateKeyDDMMMYYYY(pendingReschedule.targetDateKey)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="reschedule-date">New date</Label>
                <Input
                  id="reschedule-date"
                  type="date"
                  value={pendingReschedule.targetDateKey}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    setPendingReschedule((prev) =>
                      prev ? { ...prev, targetDateKey: e.target.value } : prev
                    );
                  }}
                  className="tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reschedule-time">Time (IST)</Label>
                <Input
                  id="reschedule-time"
                  type="time"
                  value={pendingReschedule.targetTime24}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    setPendingReschedule((prev) =>
                      prev ? { ...prev, targetTime24: e.target.value } : prev
                    );
                  }}
                  className="tabular-nums"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPendingReschedule(null)}
                disabled={isRescheduling}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleConfirmReschedule}
                disabled={isRescheduling}
              >
                {isRescheduling ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    Rescheduling...
                  </>
                ) : (
                  'Confirm reschedule'
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* New Post Modal */}
      {isCreateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="calendar-new-post-title"
        >
          <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-lg space-y-5">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
              <div>
                <h2
                  id="calendar-new-post-title"
                  className="text-base font-semibold text-slate-900"
                >
                  New post
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Quick-add to your calendar or{' '}
                  <Link
                    to="/posts/new"
                    onClick={() => setIsCreateOpen(false)}
                    className="font-medium text-[#0F766E] hover:underline"
                  >
                    open full post creator
                  </Link>
                  .
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                aria-label="Close new post modal"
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
                <Label htmlFor="cal-new-title">Post title</Label>
                <Input
                  id="cal-new-title"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Example: Winter Spice Gift Box Offer"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="cal-new-platform">Platform</Label>
                  <select
                    id="cal-new-platform"
                    value={newPlatform}
                    onChange={(e) =>
                      setNewPlatform(e.target.value as CalendarPlatform)
                    }
                    className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="Facebook">Facebook</option>
                    <option value="WhatsApp">WhatsApp</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cal-new-status">Status</Label>
                  <select
                    id="cal-new-status"
                    value={newStatus}
                    onChange={(e) =>
                      setNewStatus(
                        e.target.value as
                          | 'Draft'
                          | 'Needs approval'
                          | 'Scheduled'
                      )
                    }
                    className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Needs approval">Needs approval</option>
                    <option value="Scheduled">Scheduled</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="cal-new-date">Date</Label>
                  <Input
                    id="cal-new-date"
                    type="date"
                    value={newDateKey}
                    onChange={(e) => setNewDateKey(e.target.value)}
                    className="tabular-nums"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cal-new-time">Time (IST)</Label>
                  <Input
                    id="cal-new-time"
                    type="time"
                    value={newTime24}
                    onChange={(e) => setNewTime24(e.target.value)}
                    className="tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cal-new-caption">Caption</Label>
                <textarea
                  id="cal-new-caption"
                  rows={3}
                  value={newCaption}
                  onChange={(e) => setNewCaption(e.target.value)}
                  placeholder="Write the post caption or customer message..."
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
                    'Create post'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
