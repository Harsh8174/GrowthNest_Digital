import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  LogOut,
  Minus,
  RefreshCw,
  RotateCcw,
  Share2,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import {
  formatDateIST,
  formatIndianNumber,
  formatTimeIST,
} from '@/src/lib/format';
import { cn } from '@/src/lib/utils';
import {
  ApiError,
  AVAILABLE_REPORT_MONTHS,
  clearAuthSession,
  createMonthlyReportShareLink,
  fetchMonthlyReport,
  getAuthSession,
  MonthlyReportData,
  MonthlyReportSummaryMetric,
} from '@/src/services/api';

type PreviewScenario = 'populated' | 'empty' | 'error';

function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, (ch) => (ch === '–' || ch === '—' ? '-' : ' '))
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLines(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates a valid single-page PDF document client-side with zero external dependencies.
 */
function buildMonthlyReportPdfBlob(
  report: MonthlyReportData,
  businessName: string
): Blob {
  const commands: string[] = [];
  let y = 760;

  const pushText = (
    text: string,
    x: number,
    yPos: number,
    size: number,
    bold = false
  ) => {
    const font = bold ? 'F2' : 'F1';
    commands.push(`BT /${font} ${size} Tf ${x} ${yPos} Td (${escapePdfText(text)}) Tj ET`);
  };

  pushText('GrowthNest Digital - Monthly Performance Report', 48, y, 16, true);
  y -= 20;
  pushText(`${businessName}  |  ${report.monthLabel} (${report.periodNote})`, 48, y, 10, false);
  y -= 14;
  commands.push('0.85 0.88 0.91 RG 48 716 m 564 716 l S');
  y = 696;

  pushText('Executive Summary', 48, y, 12, true);
  y -= 16;
  for (const line of wrapLines(report.autoSummary, 88)) {
    pushText(line, 48, y, 10, false);
    y -= 14;
  }

  y -= 12;
  pushText('Key Metrics', 48, y, 12, true);
  y -= 18;
  pushText(
    `Posts Published: ${report.metrics.postsPublished.value}   (${report.metrics.postsPublished.trendLabel})`,
    48,
    y,
    10,
    false
  );
  y -= 15;
  pushText(
    `Total Reach: ${report.metrics.totalReach.value}   (${report.metrics.totalReach.trendLabel})`,
    48,
    y,
    10,
    false
  );
  y -= 15;
  pushText(
    `Engagement Rate: ${report.metrics.engagementRate.value}   (${report.metrics.engagementRate.trendLabel})`,
    48,
    y,
    10,
    false
  );
  y -= 15;
  pushText(
    `Follower Growth: ${report.metrics.followerGrowth.value}   (${report.metrics.followerGrowth.trendLabel})`,
    48,
    y,
    10,
    false
  );

  y -= 24;
  pushText('Posts by Platform', 48, y, 12, true);
  y -= 18;
  for (const row of report.postsByPlatform) {
    pushText(
      `- ${row.platform}: ${row.posts} posts (${row.sharePercent}%)`,
      56,
      y,
      10,
      false
    );
    y -= 15;
  }

  y -= 18;
  pushText('Best Performing Post', 48, y, 12, true);
  y -= 16;
  pushText(
    `${report.bestPerformingPost.platform}  |  ${formatDateIST(report.bestPerformingPost.publishedAt)}`,
    48,
    y,
    10,
    true
  );
  y -= 15;
  for (const line of wrapLines(report.bestPerformingPost.caption, 88)) {
    pushText(line, 48, y, 10, false);
    y -= 14;
  }
  y -= 4;
  pushText(
    `Reach: ${formatIndianNumber(report.bestPerformingPost.reach)}   Likes: ${formatIndianNumber(report.bestPerformingPost.likes)}   Comments: ${formatIndianNumber(report.bestPerformingPost.comments)}   Engagement: ${report.bestPerformingPost.engagementRate}%`,
    48,
    y,
    10,
    false
  );

  const streamContent = commands.join('\n');
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >> endobj\n',
    '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n',
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj\n',
    `6 0 obj << /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

function MetricTrend({ metric }: { metric: MonthlyReportSummaryMetric }) {
  const colorClass =
    metric.trendDirection === 'up'
      ? 'text-[#0F766E]'
      : metric.trendDirection === 'down'
        ? 'text-red-700'
        : 'text-slate-500';

  return (
    <div className={cn('mt-2 flex items-center gap-1.5 text-xs font-medium', colorClass)}>
      {metric.trendDirection === 'up' ? (
        <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : metric.trendDirection === 'down' ? (
        <TrendingDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Minus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span className="tabular-nums truncate">{metric.trendLabel}</span>
    </div>
  );
}

function BestPostImage({
  src,
  alt,
  platform,
}: {
  src: string;
  alt: string;
  platform: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-md border border-slate-200 bg-slate-100 text-slate-400">
        <ImageIcon className="h-7 w-7" aria-hidden="true" />
        <span className="mt-1.5 text-xs font-medium text-slate-500">
          {platform} post preview
        </span>
      </div>
    );
  }

  return (
    <div className="aspect-[4/3] w-full overflow-hidden rounded-md border border-slate-200 bg-slate-100">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

function ReachTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    value?: number;
    payload?: { fullDate?: string; reach?: number };
  }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  const value = payload[0]?.value ?? 0;

  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 shadow-sm text-xs">
      <p className="font-medium text-slate-600">{point?.fullDate}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
        {formatIndianNumber(value)} reached
      </p>
    </div>
  );
}

function DonutTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    payload?: { platform?: string; posts?: number; sharePercent?: number };
  }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 shadow-sm text-xs">
      <p className="font-semibold text-slate-900">{row.platform}</p>
      <p className="mt-0.5 text-slate-600 tabular-nums">
        {row.posts} {row.posts === 1 ? 'post' : 'posts'} ({row.sharePercent}%)
      </p>
    </div>
  );
}

export function MonthlyReportPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const session = getAuthSession();

  const initialMonth = searchParams.get('month');
  const validInitialMonth = AVAILABLE_REPORT_MONTHS.some(
    (m) => m.key === initialMonth
  )
    ? (initialMonth as string)
    : '2026-11';

  const [selectedMonth, setSelectedMonth] = useState<string>(validInitialMonth);
  const [scenario, setScenario] = useState<PreviewScenario>('populated');
  const [report, setReport] = useState<MonthlyReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  // Share link state
  const [isCreatingShare, setIsCreatingShare] = useState(false);
  const [shareInfo, setShareInfo] = useState<{
    shareUrl: string;
    expiresAtLabel: string;
  } | null>(null);
  const [copiedShareUrl, setCopiedShareUrl] = useState(false);

  const loadReport = useCallback(
    async (monthKey: string, mode: PreviewScenario) => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const result = await fetchMonthlyReport(monthKey, {
          simulateEmpty: mode === 'empty',
          simulateError: mode === 'error',
        });
        setReport(result);
      } catch (err) {
        if (err instanceof ApiError) {
          setLoadError(err.message);
        } else {
          setLoadError('Unable to load monthly report. Please try again.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    loadReport(selectedMonth, scenario);
  }, [loadReport, selectedMonth, scenario]);

  const handleMonthChange = (nextMonth: string) => {
    setSelectedMonth(nextMonth);
    setShareInfo(null);
    setCopiedShareUrl(false);
    setActionBanner(null);
    setActionError(null);
    setSearchParams({ month: nextMonth });
  };

  const currentMonthIndex = AVAILABLE_REPORT_MONTHS.findIndex(
    (m) => m.key === selectedMonth
  );
  const hasNewerMonth = currentMonthIndex > 0;
  const hasOlderMonth =
    currentMonthIndex >= 0 &&
    currentMonthIndex < AVAILABLE_REPORT_MONTHS.length - 1;

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login');
  };

  const handleDownloadPdf = () => {
    if (!report) return;
    setIsDownloadingPdf(true);
    setActionError(null);
    try {
      const businessName =
        session?.user.businessName ?? 'SpiceCraft Foods Pvt. Ltd.';
      const pdfBlob = buildMonthlyReportPdfBlob(report, businessName);
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `growthnest-monthly-report-${report.monthKey}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setActionBanner(`Downloaded ${report.monthLabel} report as PDF.`);
    } catch {
      setActionError('Unable to generate PDF file. Please try again.');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleShareLink = async () => {
    if (!report) return;
    setIsCreatingShare(true);
    setActionError(null);
    setCopiedShareUrl(false);
    try {
      const info = await createMonthlyReportShareLink(report.monthKey);
      setShareInfo(info);
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(info.shareUrl);
          setCopiedShareUrl(true);
          setActionBanner(
            `Shareable report link copied for ${report.monthLabel}.`
          );
        } catch {
          setActionBanner(
            `Shareable report link generated for ${report.monthLabel}.`
          );
        }
      } else {
        setActionBanner(
          `Shareable report link generated for ${report.monthLabel}.`
        );
      }
    } catch {
      setActionError('Could not create share link. Please try again.');
    } finally {
      setIsCreatingShare(false);
    }
  };

  const handleCopyShareUrl = async () => {
    if (!shareInfo) return;
    try {
      await navigator.clipboard?.writeText(shareInfo.shareUrl);
      setCopiedShareUrl(true);
    } catch {
      setCopiedShareUrl(false);
    }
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
              className="text-slate-900 hover:text-[#0F766E] whitespace-nowrap shrink-0"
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

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 space-y-6">
        {/* Page Heading & Month Selector */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{session?.user.businessName ?? 'SpiceCraft Foods Pvt. Ltd.'}</span>
              <span aria-hidden="true">·</span>
              <span>Asia/Kolkata (IST)</span>
              {report && !isLoading && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{report.periodNote}</span>
                </>
              )}
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Monthly report
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Month selector with prev/next steppers */}
            <div className="inline-flex items-center rounded-md border border-slate-200 bg-white">
              <button
                type="button"
                aria-label="Older month"
                disabled={!hasOlderMonth || isLoading}
                onClick={() =>
                  hasOlderMonth &&
                  handleMonthChange(
                    AVAILABLE_REPORT_MONTHS[currentMonthIndex + 1].key
                  )
                }
                className="flex h-9 w-9 items-center justify-center border-r border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <label htmlFor="report-month-select" className="sr-only">
                Select report month
              </label>
              <select
                id="report-month-select"
                value={selectedMonth}
                onChange={(e) => handleMonthChange(e.target.value)}
                disabled={isLoading}
                className="h-9 bg-transparent px-3 text-sm font-medium text-slate-900 focus:outline-none"
              >
                {AVAILABLE_REPORT_MONTHS.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                aria-label="Newer month"
                disabled={!hasNewerMonth || isLoading}
                onClick={() =>
                  hasNewerMonth &&
                  handleMonthChange(
                    AVAILABLE_REPORT_MONTHS[currentMonthIndex - 1].key
                  )
                }
                className="flex h-9 w-9 items-center justify-center border-l border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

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

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => loadReport(selectedMonth, scenario)}
              disabled={isLoading}
              className="h-9 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', isLoading && 'animate-spin')}
                aria-hidden="true"
              />
              Refresh
            </Button>
          </div>
        </div>

        {/* Action Feedback Banners */}
        {actionBanner && (
          <Alert variant="success">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <AlertTitle>Done</AlertTitle>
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
                <AlertTitle>Action failed</AlertTitle>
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

        {/* Error State */}
        {loadError ? (
          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              <AlertTitle>Could not load monthly report</AlertTitle>
              <AlertDescription>{loadError}</AlertDescription>
            </Alert>
            <div className="mt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => loadReport(selectedMonth, scenario)}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Try again
              </Button>
            </div>
          </section>
        ) : isLoading ? (
          /* Loading Skeleton State */
          <div
            aria-busy="true"
            aria-label="Loading monthly report"
            className="space-y-6 animate-pulse"
          >
            <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-2">
              <div className="h-4 w-36 rounded bg-slate-200" />
              <div className="h-4 w-full rounded bg-slate-100" />
              <div className="h-4 w-3/4 rounded bg-slate-100" />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-white p-5 space-y-2.5"
                >
                  <div className="h-3.5 w-28 rounded bg-slate-200" />
                  <div className="h-7 w-24 rounded bg-slate-200" />
                  <div className="h-3 w-36 rounded bg-slate-100" />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 rounded-lg border border-slate-200 bg-white p-5">
                <div className="h-4 w-40 rounded bg-slate-200" />
                <div className="mt-4 h-[280px] rounded bg-slate-100" />
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <div className="h-4 w-36 rounded bg-slate-200" />
                <div className="mt-8 mx-auto h-44 w-44 rounded-full bg-slate-100" />
              </div>
            </div>
          </div>
        ) : !report ? (
          /* Empty State */
          <section className="rounded-lg border border-slate-200 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400">
              <BarChart3 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              No analytics available for this month yet
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
              Once posts publish during the selected month, reach, engagement rate, follower growth, and your top-performing post will appear here.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Button asChild size="sm">
                <Link to="/posts/new">Create a post</Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setScenario('populated')}
              >
                View sample report
              </Button>
            </div>
          </section>
        ) : (
          <>
            {/* Plain-English Auto-Generated Summary Paragraph */}
            <section
              aria-label="Monthly summary"
              className="rounded-lg border border-slate-200 bg-white p-5"
            >
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Monthly summary
              </h2>
              <p className="mt-1.5 text-base leading-relaxed text-slate-800 max-w-4xl">
                {report.autoSummary}
              </p>
            </section>

            {/* Top Row: 4 Summary KPI Cards */}
            <section
              aria-label="Key metrics"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-600">
                  Posts published
                </p>
                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {report.metrics.postsPublished.value}
                </p>
                <MetricTrend metric={report.metrics.postsPublished} />
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-600">
                  Total reach
                </p>
                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {report.metrics.totalReach.value}
                </p>
                <MetricTrend metric={report.metrics.totalReach} />
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-600">
                  Engagement rate
                </p>
                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {report.metrics.engagementRate.value}
                </p>
                <MetricTrend metric={report.metrics.engagementRate} />
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-600">
                  Follower growth
                </p>
                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {report.metrics.followerGrowth.value}
                </p>
                <MetricTrend metric={report.metrics.followerGrowth} />
              </div>
            </section>

            {/* Middle Row: Reach Over Time (Line) + Posts by Platform (Donut) */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Reach Over Time Line Chart */}
              <section className="min-w-0 lg:col-span-2 rounded-lg border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Reach over time
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Daily combined audience reach across connected channels
                    </p>
                  </div>
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {report.monthLabel}
                  </span>
                </div>

                <div className="mt-5 h-[290px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={report.reachOverTime}
                      margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#E2E8F0"
                      />
                      <XAxis
                        dataKey="dateLabel"
                        tick={{ fontSize: 12, fill: '#64748B' }}
                        axisLine={{ stroke: '#E2E8F0' }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 12, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                        width={54}
                        tickFormatter={(val: number) =>
                          val >= 1000
                            ? `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`
                            : String(val)
                        }
                      />
                      <Tooltip content={<ReachTooltip />} />
                      <Line
                        type="monotone"
                        dataKey="reach"
                        stroke="#0F766E"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: '#0F766E', strokeWidth: 0 }}
                        activeDot={{ r: 5.5, fill: '#F59E0B', stroke: '#FFFFFF', strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </section>

              {/* Posts by Platform Donut Chart */}
              <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-5 flex flex-col">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Posts by platform
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Distribution across your active channels
                  </p>
                </div>

                <div className="relative mt-4 h-[210px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={report.postsByPlatform}
                        dataKey="posts"
                        nameKey="platform"
                        cx="50%"
                        cy="50%"
                        innerRadius={56}
                        outerRadius={84}
                        paddingAngle={2}
                        stroke="none"
                      >
                        {report.postsByPlatform.map((entry) => (
                          <Cell key={entry.platform} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<DonutTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-bold text-slate-900 tabular-nums">
                      {report.postsPublished}
                    </span>
                    <span className="text-xs text-slate-500">total posts</span>
                  </div>
                </div>

                <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100 pt-2">
                  {report.postsByPlatform.map((item) => (
                    <div
                      key={item.platform}
                      className="flex items-center justify-between py-2 text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: item.color }}
                          aria-hidden="true"
                        />
                        <span className="font-medium text-slate-800">
                          {item.platform}
                        </span>
                      </div>
                      <div className="text-slate-600 tabular-nums">
                        <span className="font-semibold text-slate-900">
                          {item.posts}
                        </span>{' '}
                        <span className="text-xs text-slate-500">
                          ({item.sharePercent}%)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Best Performing Post Spotlight */}
            <section className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Best performing post
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Highest audience reach and engagement in {report.monthLabel}
                  </p>
                </div>

                {report.bestPerformingPost.postId && (
                  <Link
                    to={`/posts/${report.bestPerformingPost.postId}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap shrink-0"
                  >
                    View post details
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
                <div className="md:col-span-4 lg:col-span-3">
                  <BestPostImage
                    src={report.bestPerformingPost.imageUrl}
                    alt={report.bestPerformingPost.imageAlt}
                    platform={report.bestPerformingPost.platform}
                  />
                </div>

                <div className="md:col-span-8 lg:col-span-9 space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-800">
                      {report.bestPerformingPost.platform}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatDateIST(report.bestPerformingPost.publishedAt)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatTimeIST(report.bestPerformingPost.publishedAt)}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base leading-relaxed text-slate-800 max-w-3xl">
                    {report.bestPerformingPost.caption}
                  </p>

                  <div className="grid grid-cols-2 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-4">
                    <div>
                      <p className="text-xs text-slate-500">Reach</p>
                      <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                        {formatIndianNumber(report.bestPerformingPost.reach)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Likes</p>
                      <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                        {formatIndianNumber(report.bestPerformingPost.likes)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Comments</p>
                      <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                        {formatIndianNumber(report.bestPerformingPost.comments)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Engagement rate</p>
                      <p className="mt-1 text-lg font-bold text-[#0F766E] tabular-nums">
                        {report.bestPerformingPost.engagementRate}%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Shareable Link Box (revealed on Share link click) */}
            {shareInfo && (
              <section
                aria-label="Shareable report link"
                className="rounded-lg border border-slate-200 bg-white p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-600">
                      Read-only client report link ({shareInfo.expiresAtLabel})
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <Input
                        readOnly
                        value={shareInfo.shareUrl}
                        aria-label="Shareable monthly report URL"
                        className="h-9 text-xs text-slate-700 bg-slate-50"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleCopyShareUrl}
                        className="h-9 whitespace-nowrap shrink-0"
                      >
                        {copiedShareUrl ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Copy link
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShareInfo(null)}
                    aria-label="Close share link panel"
                    className="self-end sm:self-center p-1.5 text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </section>
            )}

            {/* Bottom Actions: Download PDF & Share Link */}
            <footer className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                Report generated for {report.monthLabel} · All timestamps in Asia/Kolkata (IST)
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleShareLink}
                  disabled={isCreatingShare}
                  className="whitespace-nowrap shrink-0"
                >
                  {isCreatingShare ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Generating link
                    </>
                  ) : (
                    <>
                      <Share2 className="h-4 w-4" aria-hidden="true" />
                      Share link
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="default"
                  onClick={handleDownloadPdf}
                  disabled={isDownloadingPdf}
                  className="whitespace-nowrap shrink-0"
                >
                  {isDownloadingPdf ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Preparing PDF
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Download PDF
                    </>
                  )}
                </Button>
              </div>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}
