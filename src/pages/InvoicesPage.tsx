import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  FileText,
  Loader2,
  LogOut,
  RefreshCw,
  RotateCcw,
  X,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { formatDateIST, formatINR } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';
import {
  ApiError,
  clearAuthSession,
  fetchInvoices,
  getAuthSession,
  InvoiceItem,
  InvoiceStatus,
  payInvoice,
} from '@/src/services/api';

type PreviewScenario = 'populated' | 'empty' | 'error';
type StatusFilter = 'All' | InvoiceStatus;

const STATUS_OPTIONS: StatusFilter[] = ['All', 'Paid', 'Pending', 'Overdue'];

function escapePdfText(text: string): string {
  return text
    .replace(/₹/g, 'INR ')
    .replace(/[^\x20-\x7E]/g, (ch) => (ch === '–' || ch === '—' ? '-' : ' '))
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function buildInvoicePdfBlob(
  invoice: InvoiceItem,
  businessName: string
): Blob {
  const commands: string[] = [];
  const pushText = (
    text: string,
    x: number,
    yPos: number,
    size: number,
    bold = false
  ) => {
    const font = bold ? 'F2' : 'F1';
    commands.push(
      `BT /${font} ${size} Tf ${x} ${yPos} Td (${escapePdfText(text)}) Tj ET`
    );
  };

  pushText('TAX INVOICE - GrowthNest Digital', 48, 754, 16, true);
  pushText(`Invoice Number: ${invoice.invoiceNumber}`, 48, 732, 11, true);
  pushText(
    `Issue Date: ${formatDateIST(invoice.issuedAt)}   |   Due Date: ${formatDateIST(invoice.dueDate)}   |   Status: ${invoice.status}`,
    48,
    714,
    10,
    false
  );
  commands.push('0.85 0.88 0.91 RG 48 700 m 564 700 l S');

  pushText(`Billed To: ${businessName}`, 48, 678, 11, true);
  pushText('Supplier: GrowthNest Digital Pvt. Ltd. (GSTIN: 27AABCG4821M1Z5)', 48, 662, 10, false);

  commands.push('0.85 0.88 0.91 RG 48 642 m 564 642 l S');
  pushText('Description', 48, 624, 10, true);
  pushText('Amount (INR)', 460, 624, 10, true);
  commands.push('0.85 0.88 0.91 RG 48 614 m 564 614 l S');

  pushText(invoice.description, 48, 594, 10, false);
  pushText(formatINR(invoice.subtotalInr), 460, 594, 10, false);

  pushText('IGST / CGST + SGST (18% GST)', 48, 574, 10, false);
  pushText(formatINR(invoice.gstAmountInr), 460, 574, 10, false);

  commands.push('0.85 0.88 0.91 RG 48 558 m 564 558 l S');
  pushText('Total Amount Payable (incl. 18% GST)', 48, 540, 11, true);
  pushText(formatINR(invoice.totalAmountInr), 460, 540, 11, true);

  if (invoice.paidAt) {
    pushText(
      `Paid on: ${formatDateIST(invoice.paidAt)}`,
      48,
      510,
      10,
      false
    );
  }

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

function StatusLabel({ status }: { status: InvoiceStatus }) {
  if (status === 'Paid') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Paid
      </span>
    );
  }
  if (status === 'Overdue') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Overdue
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      Pending
    </span>
  );
}

export function InvoicesPage() {
  const navigate = useNavigate();
  const session = getAuthSession();

  const [scenario, setScenario] = useState<PreviewScenario>('populated');
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [paymentMethodSummary, setPaymentMethodSummary] = useState(
    'Visa •••• •••• •••• 4289'
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Pay confirmation modal
  const [payingTarget, setPayingTarget] = useState<InvoiceItem | null>(null);
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);

  const loadInvoices = useCallback(async (mode: PreviewScenario) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const result = await fetchInvoices({
        simulateEmpty: mode === 'empty',
        simulateError: mode === 'error',
      });
      setInvoices(result.invoices);
      setPaymentMethodSummary(result.paymentMethodSummary);
    } catch (err) {
      if (err instanceof ApiError) {
        setLoadError(err.message);
      } else {
        setLoadError('Unable to load invoices. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInvoices(scenario);
  }, [loadInvoices, scenario]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && payingTarget && !isSubmittingPayment) {
        setPayingTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [payingTarget, isSubmittingPayment]);

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login');
  };

  const overdueInvoices = useMemo(
    () => invoices.filter((inv) => inv.status === 'Overdue'),
    [invoices]
  );

  const primaryOverdueInvoice = overdueInvoices[0] ?? null;

  const summaryStats = useMemo(() => {
    let totalPaidThisYear = 0;
    let paidCount = 0;
    let totalOutstanding = 0;
    let overdueTotal = 0;
    let pendingTotal = 0;

    for (const inv of invoices) {
      if (inv.status === 'Paid') {
        totalPaidThisYear += inv.totalAmountInr;
        paidCount += 1;
      } else {
        totalOutstanding += inv.totalAmountInr;
        if (inv.status === 'Overdue') {
          overdueTotal += inv.totalAmountInr;
        } else {
          pendingTotal += inv.totalAmountInr;
        }
      }
    }

    return {
      totalPaidThisYear,
      paidCount,
      totalOutstanding,
      overdueTotal,
      pendingTotal,
    };
  }, [invoices]);

  const hasActiveFilters =
    statusFilter !== 'All' || Boolean(dateFrom) || Boolean(dateTo);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      if (statusFilter !== 'All' && inv.status !== statusFilter) {
        return false;
      }
      if (dateFrom && inv.dateKey < dateFrom) {
        return false;
      }
      if (dateTo && inv.dateKey > dateTo) {
        return false;
      }
      return true;
    });
  }, [invoices, statusFilter, dateFrom, dateTo]);

  const handleResetFilters = () => {
    setStatusFilter('All');
    setDateFrom('');
    setDateTo('');
  };

  const handleDownloadPdf = (invoice: InvoiceItem) => {
    setActionError(null);
    try {
      const businessName =
        session?.user.businessName ?? 'SpiceCraft Foods Pvt. Ltd.';
      const blob = buildInvoicePdfBlob(invoice, businessName);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `growthnest-invoice-${invoice.invoiceNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setActionBanner(`Downloaded PDF for invoice ${invoice.invoiceNumber}.`);
    } catch {
      setActionError('Unable to generate invoice PDF. Please try again.');
    }
  };

  const handleConfirmPayment = async () => {
    if (!payingTarget) return;
    setIsSubmittingPayment(true);
    setActionError(null);
    setActionBanner(null);
    try {
      const updated = await payInvoice(payingTarget.id);
      setInvoices((prev) =>
        prev.map((inv) => (inv.id === updated.id ? updated : inv))
      );
      setActionBanner(
        `Payment of ${formatINR(updated.totalAmountInr)} received for ${updated.invoiceNumber}.`
      );
      setPayingTarget(null);
    } catch (err) {
      if (err instanceof ApiError) {
        setActionError(err.message);
      } else {
        setActionError('Unable to process payment right now. Please try again.');
      }
      setPayingTarget(null);
    } finally {
      setIsSubmittingPayment(false);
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
              to="/reports/monthly"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Reports
            </Link>
            <Link
              to="/subscription"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Subscription
            </Link>
            <Link
              to="/invoices"
              className="text-slate-900 hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Invoices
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
        {/* Page Heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{session?.user.businessName ?? 'SpiceCraft Foods Pvt. Ltd.'}</span>
              <span aria-hidden="true">·</span>
              <span>GST Tax Invoices (18% GST)</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Invoices
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              View your monthly retainer and add-on tax invoices, settle pending balances, and download PDF copies.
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

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => loadInvoices(scenario)}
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

        {/* Red Overdue Banner with Pay Now button */}
        {!isLoading && !loadError && primaryOverdueInvoice && (
          <div
            role="alert"
            className="flex flex-col gap-4 rounded-lg border border-red-300 bg-red-50 px-5 py-4 text-red-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="h-5 w-5 mt-0.5 shrink-0 text-red-700"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-sm font-semibold text-red-950">
                  {overdueInvoices.length === 1
                    ? `Invoice ${primaryOverdueInvoice.invoiceNumber} is overdue`
                    : `${overdueInvoices.length} invoices are overdue`}
                </h2>
                <p className="mt-0.5 text-sm text-red-800 tabular-nums">
                  {formatINR(primaryOverdueInvoice.totalAmountInr)} (incl. 18% GST) was due on{' '}
                  {formatDateIST(primaryOverdueInvoice.dueDate)}. Settle now to keep scheduled publishing uninterrupted.
                </p>
              </div>
            </div>

            <Button
              type="button"
              size="sm"
              onClick={() => setPayingTarget(primaryOverdueInvoice)}
              className="bg-red-700 text-white hover:bg-red-800 whitespace-nowrap shrink-0"
            >
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              Pay now
            </Button>
          </div>
        )}

        {/* Feedback Banners */}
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
              <AlertTitle>Could not load invoices</AlertTitle>
              <AlertDescription>{loadError}</AlertDescription>
            </Alert>
            <div className="mt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => loadInvoices(scenario)}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Try again
              </Button>
            </div>
          </section>
        ) : isLoading ? (
          /* Loading Skeletons */
          <div
            aria-busy="true"
            aria-label="Loading invoices"
            className="space-y-6 animate-pulse"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {Array.from({ length: 2 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-white p-5 space-y-2.5"
                >
                  <div className="h-4 w-36 rounded bg-slate-200" />
                  <div className="h-8 w-32 rounded bg-slate-200" />
                  <div className="h-3.5 w-48 rounded bg-slate-100" />
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4 h-20" />
            <div className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-200">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="px-4 py-4 flex justify-between gap-4">
                  <div className="h-4 w-28 rounded bg-slate-200" />
                  <div className="h-4 w-24 rounded bg-slate-100" />
                  <div className="h-4 w-64 rounded bg-slate-200" />
                  <div className="h-4 w-20 rounded bg-slate-200" />
                </div>
              ))}
            </div>
          </div>
        ) : invoices.length === 0 ? (
          /* Empty State (No invoices on account) */
          <section className="rounded-lg border border-slate-200 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              No invoices issued yet
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
              Monthly GST tax invoices and payment receipts will appear here after your first billing cycle.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Button asChild size="sm">
                <Link to="/subscription">View subscription</Link>
              </Button>
            </div>
          </section>
        ) : (
          <>
            {/* Top Summary Cards */}
            <section
              aria-label="Billing summary"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-600">
                  Total paid this year
                </p>
                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {formatINR(summaryStats.totalPaidThisYear)}
                </p>
                <p className="mt-2 text-xs text-slate-500 tabular-nums">
                  {summaryStats.paidCount}{' '}
                  {summaryStats.paidCount === 1 ? 'invoice' : 'invoices'} settled in 2026 (incl. 18% GST)
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-600">
                  Amount outstanding
                </p>
                <p
                  className={cn(
                    'mt-2 text-2xl font-bold tracking-tight tabular-nums',
                    summaryStats.overdueTotal > 0
                      ? 'text-red-700'
                      : 'text-slate-900'
                  )}
                >
                  {formatINR(summaryStats.totalOutstanding)}
                </p>
                <p className="mt-2 text-xs text-slate-500 tabular-nums">
                  {summaryStats.totalOutstanding === 0
                    ? 'All invoices are settled'
                    : `${formatINR(summaryStats.overdueTotal)} overdue · ${formatINR(summaryStats.pendingTotal)} pending`}
                </p>
              </div>
            </section>

            {/* Filter Toolbar */}
            <section
              aria-label="Filter invoices"
              className="rounded-lg border border-slate-200 bg-white p-4"
            >
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-5">
                  <span className="block text-xs font-medium text-slate-600">
                    Status
                  </span>
                  <div
                    className="mt-1.5 inline-flex w-full flex-wrap rounded-md border border-slate-200 bg-slate-100 p-0.5 sm:w-auto"
                    role="group"
                    aria-label="Filter by invoice status"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setStatusFilter(opt)}
                        className={cn(
                          'flex-1 rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:flex-initial',
                          statusFilter === opt
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-3">
                  <Label
                    htmlFor="invoices-date-from"
                    className="text-xs text-slate-600"
                  >
                    From date
                  </Label>
                  <Input
                    id="invoices-date-from"
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="mt-1.5 h-9 text-sm tabular-nums"
                  />
                </div>

                <div className="lg:col-span-3">
                  <Label
                    htmlFor="invoices-date-to"
                    className="text-xs text-slate-600"
                  >
                    To date
                  </Label>
                  <Input
                    id="invoices-date-to"
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="mt-1.5 h-9 text-sm tabular-nums"
                  />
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

            {/* Invoices Table */}
            <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
              {filteredInvoices.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-base font-semibold text-slate-900">
                    No invoices match these filters
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Adjust your status or date range filter to view other invoices.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleResetFilters}
                    className="mt-4"
                  >
                    Reset filters
                  </Button>
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                          <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                            Invoice number
                          </th>
                          <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                            Date
                          </th>
                          <th scope="col" className="px-5 py-3.5">
                            Description
                          </th>
                          <th
                            scope="col"
                            className="px-5 py-3.5 text-right whitespace-nowrap"
                          >
                            Amount (INR)
                          </th>
                          <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                            Status
                          </th>
                          <th
                            scope="col"
                            className="px-5 py-3.5 text-right whitespace-nowrap"
                          >
                            PDF
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-200">
                        {filteredInvoices.map((invoice) => (
                          <tr
                            key={invoice.id}
                            className={cn(
                              'transition-colors hover:bg-slate-50/90 align-top',
                              invoice.status === 'Overdue' && 'bg-red-50/25'
                            )}
                          >
                            <td className="px-5 py-4 whitespace-nowrap font-mono text-xs font-semibold text-slate-900 tabular-nums">
                              {invoice.invoiceNumber}
                            </td>

                            <td className="px-5 py-4 whitespace-nowrap">
                              <div className="font-medium text-slate-900 tabular-nums">
                                {formatDateIST(invoice.issuedAt)}
                              </div>
                              <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                                {invoice.status === 'Paid' && invoice.paidAt
                                  ? `Paid ${formatDateIST(invoice.paidAt)}`
                                  : `Due ${formatDateIST(invoice.dueDate)}`}
                              </div>
                            </td>

                            <td className="px-5 py-4 text-slate-800 max-w-md">
                              <p className="font-medium text-slate-900">
                                {invoice.description}
                              </p>
                            </td>

                            <td className="px-5 py-4 text-right whitespace-nowrap tabular-nums">
                              <div className="font-semibold text-slate-900">
                                {formatINR(invoice.totalAmountInr)}
                              </div>
                              <div className="mt-0.5 text-xs text-slate-500">
                                Base {formatINR(invoice.subtotalInr)} + 18% GST{' '}
                                {formatINR(invoice.gstAmountInr)}
                              </div>
                            </td>

                            <td className="px-5 py-4 whitespace-nowrap">
                              <div className="flex flex-col items-start gap-1.5">
                                <StatusLabel status={invoice.status} />
                                {invoice.status !== 'Paid' && (
                                  <button
                                    type="button"
                                    onClick={() => setPayingTarget(invoice)}
                                    className="text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap"
                                  >
                                    Pay now
                                  </button>
                                )}
                              </div>
                            </td>

                            <td className="px-5 py-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleDownloadPdf(invoice)}
                                aria-label={`Download PDF for ${invoice.invoiceNumber}`}
                                title={`Download PDF (${invoice.invoiceNumber})`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
                              >
                                <Download className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card List */}
                  <div className="divide-y divide-slate-200 md:hidden">
                    {filteredInvoices.map((invoice) => (
                      <div
                        key={invoice.id}
                        className={cn(
                          'p-4 space-y-2.5',
                          invoice.status === 'Overdue' && 'bg-red-50/25'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                            {invoice.invoiceNumber}
                          </span>
                          <StatusLabel status={invoice.status} />
                        </div>

                        <p className="text-sm font-medium text-slate-900">
                          {invoice.description}
                        </p>

                        <div className="text-xs text-slate-500 tabular-nums">
                          Issued {formatDateIST(invoice.issuedAt)}
                          <span aria-hidden="true"> · </span>
                          {invoice.status === 'Paid' && invoice.paidAt
                            ? `Paid ${formatDateIST(invoice.paidAt)}`
                            : `Due ${formatDateIST(invoice.dueDate)}`}
                        </div>

                        <div className="flex items-end justify-between gap-3 pt-1">
                          <div className="tabular-nums">
                            <p className="text-base font-bold text-slate-900">
                              {formatINR(invoice.totalAmountInr)}
                            </p>
                            <p className="text-xs text-slate-500">
                              Base {formatINR(invoice.subtotalInr)} + 18% GST{' '}
                              {formatINR(invoice.gstAmountInr)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            {invoice.status !== 'Paid' && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setPayingTarget(invoice)}
                                className="h-8 text-xs whitespace-nowrap shrink-0"
                              >
                                Pay now
                              </Button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDownloadPdf(invoice)}
                              aria-label={`Download PDF for ${invoice.invoiceNumber}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:border-[#0F766E] hover:text-[#0F766E]"
                            >
                              <Download className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>
          </>
        )}
      </main>

      {/* Pay Invoice Confirmation Modal */}
      {payingTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pay-invoice-modal-title"
          onClick={() => {
            if (!isSubmittingPayment) setPayingTarget(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="pay-invoice-modal-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  Pay invoice {payingTarget.invoiceNumber}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {payingTarget.description}
                </p>
              </div>
              <button
                type="button"
                disabled={isSubmittingPayment}
                onClick={() => setPayingTarget(null)}
                aria-label="Close modal"
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm tabular-nums">
              <div className="flex items-center justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatINR(payingTarget.subtotalInr)}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>GST (18%)</span>
                <span>{formatINR(payingTarget.gstAmountInr)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-2 font-semibold text-slate-900">
                <span>Total payable</span>
                <span>{formatINR(payingTarget.totalAmountInr)}</span>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-600">
              Charging payment method on file:{' '}
              <strong className="font-medium text-slate-900">
                {paymentMethodSummary}
              </strong>
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPayingTarget(null)}
                disabled={isSubmittingPayment}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleConfirmPayment}
                disabled={isSubmittingPayment}
              >
                {isSubmittingPayment ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Processing
                  </>
                ) : (
                  `Pay ${formatINR(payingTarget.totalAmountInr)}`
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
