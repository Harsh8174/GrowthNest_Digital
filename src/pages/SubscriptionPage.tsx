import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  LogOut,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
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
  cancelScheduledPlanChange,
  changeSubscriptionPlan,
  clearAuthSession,
  fetchSubscription,
  getAuthSession,
  SubscriptionDetails,
  SubscriptionPlan,
  updatePaymentMethod,
} from '@/src/services/api';

type PreviewScenario = 'populated' | 'empty' | 'error';

const COMPARISON_ROWS: {
  label: string;
  key: keyof SubscriptionPlan['matrix'];
}[] = [
  { label: 'Scheduled posts', key: 'postsPerMonth' },
  { label: 'Connected channels', key: 'socialChannels' },
  { label: 'AI image generation', key: 'aiImageCredits' },
  { label: 'Media library storage', key: 'mediaStorage' },
  { label: 'Approval workflow', key: 'approvalWorkflow' },
  { label: 'Monthly reports', key: 'monthlyReports' },
  { label: 'WhatsApp broadcasts', key: 'whatsappBroadcasts' },
  { label: 'Support response time', key: 'supportSla' },
];

function formatCardNumberInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function SubscriptionPage() {
  const navigate = useNavigate();
  const session = getAuthSession();

  const [scenario, setScenario] = useState<PreviewScenario>('populated');
  const [subscription, setSubscription] = useState<SubscriptionDetails | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Plan change confirmation modal
  const [pendingModalPlan, setPendingModalPlan] =
    useState<SubscriptionPlan | null>(null);
  const [isChangingPlan, setIsChangingPlan] = useState(false);
  const [isCancellingDowngrade, setIsCancellingDowngrade] = useState(false);

  // Update payment method modal
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryMonth, setExpiryMonth] = useState('');
  const [expiryYear, setExpiryYear] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [paymentFormError, setPaymentFormError] = useState<string | null>(null);
  const [isSavingPayment, setIsSavingPayment] = useState(false);

  const loadSubscription = useCallback(async (mode: PreviewScenario) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const result = await fetchSubscription({
        simulateEmpty: mode === 'empty',
        simulateError: mode === 'error',
      });
      setSubscription(result);
    } catch (err) {
      if (err instanceof ApiError) {
        setLoadError(err.message);
      } else {
        setLoadError('Unable to load subscription details. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubscription(scenario);
  }, [loadSubscription, scenario]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pendingModalPlan && !isChangingPlan) {
          setPendingModalPlan(null);
        } else if (isPaymentModalOpen && !isSavingPayment) {
          setIsPaymentModalOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    pendingModalPlan,
    isChangingPlan,
    isPaymentModalOpen,
    isSavingPayment,
  ]);

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login');
  };

  const currentPlan =
    subscription?.plans.find((p) => p.id === subscription.currentPlanId) ??
    null;

  const isUpgradeModal =
    pendingModalPlan && currentPlan
      ? pendingModalPlan.tierRank > currentPlan.tierRank
      : false;

  const handleConfirmPlanChange = async () => {
    if (!pendingModalPlan) return;
    setIsChangingPlan(true);
    setActionError(null);
    setActionBanner(null);
    try {
      const result = await changeSubscriptionPlan(pendingModalPlan.id);
      setSubscription(result.subscription);
      setActionBanner(result.message);
      setPendingModalPlan(null);
    } catch (err) {
      if (err instanceof ApiError) {
        setActionError(err.message);
      } else {
        setActionError('Unable to update your subscription plan.');
      }
      setPendingModalPlan(null);
    } finally {
      setIsChangingPlan(false);
    }
  };

  const handleCancelDowngrade = async () => {
    setIsCancellingDowngrade(true);
    setActionError(null);
    setActionBanner(null);
    try {
      const updated = await cancelScheduledPlanChange();
      setSubscription(updated);
      setActionBanner(
        'Scheduled plan downgrade cancelled. Your current plan remains active.'
      );
    } catch {
      setActionError('Could not cancel the scheduled plan change.');
    } finally {
      setIsCancellingDowngrade(false);
    }
  };

  const openPaymentModal = () => {
    setCardholderName(subscription?.paymentMethod.cardholderName ?? '');
    setCardNumber('');
    setExpiryMonth(subscription?.paymentMethod.expiryMonth ?? '');
    setExpiryYear(
      subscription?.paymentMethod.expiryYear
        ? subscription.paymentMethod.expiryYear.slice(-2)
        : ''
    );
    setCardCvv('');
    setPaymentFormError(null);
    setIsPaymentModalOpen(true);
  };

  const handleSavePaymentMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentFormError(null);

    const trimmedName = cardholderName.trim();
    const digits = cardNumber.replace(/\D/g, '');
    const monthNum = Number(expiryMonth);
    const yearDigits = expiryYear.replace(/\D/g, '');
    const cvvDigits = cardCvv.replace(/\D/g, '');

    if (!trimmedName) {
      setPaymentFormError('Enter the cardholder name.');
      return;
    }
    if (digits.length < 12 || digits.length > 19) {
      setPaymentFormError('Enter a valid 12–19 digit card number.');
      return;
    }
    if (!expiryMonth || Number.isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
      setPaymentFormError('Enter a valid expiry month (01–12).');
      return;
    }
    if (yearDigits.length !== 2 && yearDigits.length !== 4) {
      setPaymentFormError('Enter a valid 2-digit or 4-digit expiry year.');
      return;
    }
    if (cvvDigits.length < 3 || cvvDigits.length > 4) {
      setPaymentFormError('Enter a 3- or 4-digit security code.');
      return;
    }

    setIsSavingPayment(true);
    try {
      const updated = await updatePaymentMethod({
        cardholderName: trimmedName,
        cardNumber: digits,
        expiryMonth: String(monthNum).padStart(2, '0'),
        expiryYear: yearDigits,
      });
      setSubscription(updated);
      setIsPaymentModalOpen(false);
      setCardNumber('');
      setCardCvv('');
      setActionBanner(
        `Payment method updated to ${updated.paymentMethod.brand} ending in ${updated.paymentMethod.last4}.`
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setPaymentFormError(err.message);
      } else {
        setPaymentFormError('Unable to update payment method. Please try again.');
      }
    } finally {
      setIsSavingPayment(false);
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
              className="text-slate-900 hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Subscription
            </Link>
            <Link
              to="/invoices"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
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
        {/* Page Title & Controls */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{session?.user.businessName ?? 'SpiceCraft Foods Pvt. Ltd.'}</span>
              <span aria-hidden="true">·</span>
              <span>Billing & plans (INR)</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Subscription
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage your active retainer plan, compare tiers, and keep your payment card up to date.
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
              onClick={() => loadSubscription(scenario)}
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
                <AlertTitle>Subscription updated</AlertTitle>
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
                <AlertTitle>Could not complete request</AlertTitle>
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
              <AlertTitle>Could not load subscription</AlertTitle>
              <AlertDescription>{loadError}</AlertDescription>
            </Alert>
            <div className="mt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => loadSubscription(scenario)}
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
            aria-label="Loading subscription details"
            className="space-y-6 animate-pulse"
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 rounded-lg border border-slate-200 bg-white p-6 space-y-4">
                <div className="h-5 w-40 rounded bg-slate-200" />
                <div className="h-8 w-48 rounded bg-slate-200" />
                <div className="h-4 w-64 rounded bg-slate-100" />
                <div className="space-y-2 pt-2">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="h-3.5 w-3/4 rounded bg-slate-100" />
                  ))}
                </div>
              </div>
              <div className="lg:col-span-5 rounded-lg border border-slate-200 bg-white p-6 space-y-4">
                <div className="h-5 w-44 rounded bg-slate-200" />
                <div className="h-14 w-full rounded bg-slate-100" />
                <div className="h-9 w-44 rounded bg-slate-200" />
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-3">
              <div className="h-5 w-52 rounded bg-slate-200" />
              <div className="h-56 w-full rounded bg-slate-100" />
            </div>
          </div>
        ) : !subscription || !currentPlan ? (
          /* Empty State */
          <section className="rounded-lg border border-slate-200 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400">
              <CreditCard className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              No active subscription found
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
              Select a monthly plan to start scheduling posts and receiving monthly performance reports for your business.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Button
                type="button"
                size="sm"
                onClick={() => setScenario('populated')}
              >
                View available plans
              </Button>
            </div>
          </section>
        ) : (
          <>
            {/* Top Row: Current Plan Card + Payment Method on File */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
              {/* Current Plan Card */}
              <section
                aria-label="Current plan"
                className="lg:col-span-7 flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-slate-700">
                          Current plan
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Active
                        </span>
                      </div>
                      <h2 className="mt-1.5 text-2xl font-bold text-slate-900">
                        {currentPlan.name}
                      </h2>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {currentPlan.audienceLabel}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                        {formatINR(currentPlan.monthlyPriceInr)}
                        <span className="text-sm font-normal text-slate-500">
                          {' '}
                          / month
                        </span>
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-600 tabular-nums">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        Next billing date:{' '}
                        <strong className="font-semibold text-slate-900">
                          {formatDateIST(subscription.nextBillingDate)}
                        </strong>
                      </p>
                    </div>
                  </div>

                  {/* Scheduled Downgrade Notice */}
                  {subscription.pendingPlanChange && (
                    <div className="mt-4 flex flex-col gap-3 rounded-md border border-amber-200 bg-amber-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-2.5 text-xs text-amber-900">
                        <Clock
                          className="h-4 w-4 mt-0.5 shrink-0 text-amber-700"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-semibold">
                            Scheduled downgrade to{' '}
                            {subscription.pendingPlanChange.targetPlanName}
                          </p>
                          <p className="mt-0.5 text-amber-800 tabular-nums">
                            Takes effect on{' '}
                            {formatDateIST(
                              subscription.pendingPlanChange.effectiveDate
                            )}{' '}
                            at{' '}
                            {formatINR(
                              subscription.pendingPlanChange.targetPriceInr
                            )}
                            /month.
                          </p>
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleCancelDowngrade}
                        disabled={isCancellingDowngrade}
                        className="h-8 border-amber-300 bg-white text-amber-900 hover:bg-amber-100 whitespace-nowrap shrink-0"
                      >
                        {isCancellingDowngrade ? (
                          <Loader2
                            className="h-3.5 w-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : null}
                        Keep {currentPlan.name}
                      </Button>
                    </div>
                  )}

                  <div className="mt-5 border-t border-slate-200 pt-5">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Included in your plan
                    </h3>
                    <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {currentPlan.includedFeatures.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2 text-sm text-slate-700"
                        >
                          <Check
                            className="h-4 w-4 mt-0.5 shrink-0 text-[#0F766E]"
                            aria-hidden="true"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
                  <span>{subscription.billingCycleNote}</span>
                  <Link
                    to="/invoices"
                    className="font-medium text-[#0F766E] hover:underline whitespace-nowrap shrink-0"
                  >
                    View invoices
                  </Link>
                </div>
              </section>

              {/* Payment Method on File Card */}
              <section
                aria-label="Payment method on file"
                className="lg:col-span-5 flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        Payment method on file
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Used for recurring monthly retainer charges
                      </p>
                    </div>
                    <CreditCard
                      className="h-5 w-5 text-slate-400 shrink-0"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="mt-5 rounded-md border border-slate-200 bg-slate-50/70 p-4">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-800">
                        {subscription.paymentMethod.brand}
                      </span>
                      <span className="tabular-nums">
                        Expires {subscription.paymentMethod.expiryMonth}/
                        {subscription.paymentMethod.expiryYear}
                      </span>
                    </div>

                    <p className="mt-2.5 font-mono text-base font-semibold tracking-wider text-slate-900 tabular-nums">
                      {subscription.paymentMethod.maskedNumber}
                    </p>

                    <p className="mt-1.5 text-xs text-slate-600">
                      Cardholder: {subscription.paymentMethod.cardholderName}
                    </p>
                  </div>

                  <div className="mt-4 flex items-start gap-2 text-xs text-slate-500">
                    <ShieldCheck
                      className="h-4 w-4 mt-0.5 shrink-0 text-[#0F766E]"
                      aria-hidden="true"
                    />
                    <span>
                      Payments are processed in INR with RBI-compliant recurring e-mandate protection.
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={openPaymentModal}
                    className="w-full sm:w-auto whitespace-nowrap shrink-0"
                  >
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    Update payment method
                  </Button>
                </div>
              </section>
            </div>

            {/* Plan Comparison Table */}
            <section
              aria-label="Plan comparison"
              className="rounded-lg border border-slate-200 bg-white overflow-hidden"
            >
              <div className="border-b border-slate-200 px-6 py-5">
                <h2 className="text-lg font-semibold text-slate-900">
                  Compare plans
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  Upgrades apply immediately. Downgrades take effect at the end of your current billing period.
                </p>
              </div>

              {/* Desktop Comparison Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70">
                      <th
                        scope="col"
                        className="w-1/4 px-6 py-5 align-bottom text-xs font-semibold uppercase tracking-wide text-slate-500"
                      >
                        Features & limits
                      </th>

                      {subscription.plans.map((plan) => {
                        const isCurrent = plan.id === subscription.currentPlanId;
                        return (
                          <th
                            key={plan.id}
                            scope="col"
                            className={cn(
                              'w-1/4 px-6 py-5 align-top border-l border-slate-200',
                              isCurrent && 'bg-teal-50/40'
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-base font-bold text-slate-900">
                                {plan.name}
                              </span>
                              {isCurrent && (
                                <span className="inline-flex items-center rounded-md bg-[#0F766E] px-2 py-0.5 text-[11px] font-semibold text-white whitespace-nowrap shrink-0">
                                  Current plan
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs font-normal text-slate-500">
                              {plan.audienceLabel}
                            </p>
                            <p className="mt-3 text-xl font-bold text-slate-900 tabular-nums">
                              {formatINR(plan.monthlyPriceInr)}
                              <span className="text-xs font-normal text-slate-500">
                                {' '}
                                / mo
                              </span>
                            </p>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.key} className="hover:bg-slate-50/60">
                        <th
                          scope="row"
                          className="px-6 py-3.5 text-sm font-medium text-slate-700"
                        >
                          {row.label}
                        </th>
                        {subscription.plans.map((plan) => {
                          const isCurrent =
                            plan.id === subscription.currentPlanId;
                          return (
                            <td
                              key={plan.id}
                              className={cn(
                                'px-6 py-3.5 text-sm text-slate-700 border-l border-slate-200 tabular-nums',
                                isCurrent && 'bg-teal-50/25 font-medium text-slate-900'
                              )}
                            >
                              {plan.matrix[row.key]}
                            </td>
                          );
                        })}
                      </tr>
                    ))}

                    {/* Action Row */}
                    <tr className="bg-slate-50/50">
                      <th
                        scope="row"
                        className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                      >
                        Plan action
                      </th>
                      {subscription.plans.map((plan) => {
                        const isCurrent = plan.id === subscription.currentPlanId;
                        const isUpgrade =
                          plan.tierRank > currentPlan.tierRank;
                        const isScheduledTarget =
                          subscription.pendingPlanChange?.targetPlanId ===
                          plan.id;

                        return (
                          <td
                            key={plan.id}
                            className={cn(
                              'px-6 py-4 border-l border-slate-200',
                              isCurrent && 'bg-teal-50/40'
                            )}
                          >
                            {isCurrent ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
                                <CheckCircle2
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                                Active plan
                              </span>
                            ) : isScheduledTarget ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800">
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                Scheduled for{' '}
                                {formatDateIST(subscription.nextBillingDate)}
                              </span>
                            ) : isUpgrade ? (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => setPendingModalPlan(plan)}
                                className="whitespace-nowrap shrink-0"
                              >
                                Upgrade
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setPendingModalPlan(plan)}
                                className="whitespace-nowrap shrink-0"
                              >
                                Downgrade
                              </Button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Mobile Comparison Cards */}
              <div className="divide-y divide-slate-200 md:hidden">
                {subscription.plans.map((plan) => {
                  const isCurrent = plan.id === subscription.currentPlanId;
                  const isUpgrade = plan.tierRank > currentPlan.tierRank;
                  const isScheduledTarget =
                    subscription.pendingPlanChange?.targetPlanId === plan.id;

                  return (
                    <div
                      key={plan.id}
                      className={cn('p-5 space-y-4', isCurrent && 'bg-teal-50/25')}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-slate-900">
                              {plan.name}
                            </h3>
                            {isCurrent && (
                              <span className="inline-flex items-center rounded-md bg-[#0F766E] px-2 py-0.5 text-[11px] font-semibold text-white">
                                Current plan
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">
                            {plan.audienceLabel}
                          </p>
                        </div>

                        <p className="text-lg font-bold text-slate-900 tabular-nums">
                          {formatINR(plan.monthlyPriceInr)}
                          <span className="text-xs font-normal text-slate-500">
                            /mo
                          </span>
                        </p>
                      </div>

                      <dl className="divide-y divide-slate-100 text-xs">
                        {COMPARISON_ROWS.map((row) => (
                          <div
                            key={row.key}
                            className="flex items-center justify-between py-2 gap-3"
                          >
                            <dt className="text-slate-500">{row.label}</dt>
                            <dd className="font-medium text-slate-800 text-right tabular-nums">
                              {plan.matrix[row.key]}
                            </dd>
                          </div>
                        ))}
                      </dl>

                      <div>
                        {isCurrent ? (
                          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            Active plan
                          </p>
                        ) : isScheduledTarget ? (
                          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            Scheduled for{' '}
                            {formatDateIST(subscription.nextBillingDate)}
                          </p>
                        ) : isUpgrade ? (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => setPendingModalPlan(plan)}
                            className="w-full"
                          >
                            Upgrade
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setPendingModalPlan(plan)}
                            className="w-full"
                          >
                            Downgrade
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </main>

      {/* Upgrade / Downgrade Confirmation Modal */}
      {pendingModalPlan && currentPlan && subscription && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-change-modal-title"
          onClick={() => {
            if (!isChangingPlan) setPendingModalPlan(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id="plan-change-modal-title"
                className="text-lg font-semibold text-slate-900"
              >
                {isUpgradeModal
                  ? `Upgrade to ${pendingModalPlan.name}?`
                  : `Downgrade to ${pendingModalPlan.name}?`}
              </h2>
              <button
                type="button"
                disabled={isChangingPlan}
                onClick={() => setPendingModalPlan(null)}
                aria-label="Close modal"
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Current plan</span>
                <span className="font-medium text-slate-900 tabular-nums">
                  {currentPlan.name} ({formatINR(currentPlan.monthlyPriceInr)}/mo)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">New plan</span>
                <span className="font-semibold text-[#0F766E] tabular-nums">
                  {pendingModalPlan.name} (
                  {formatINR(pendingModalPlan.monthlyPriceInr)}/mo)
                </span>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {isUpgradeModal ? (
                <>
                  This upgrade takes effect{' '}
                  <strong className="font-semibold text-slate-900">
                    immediately
                  </strong>
                  . Your new {pendingModalPlan.name} limits unlock right away, and
                  a prorated charge for the remainder of the billing cycle will be
                  billed to your {subscription.paymentMethod.brand} card ending in{' '}
                  <span className="tabular-nums">
                    {subscription.paymentMethod.last4}
                  </span>
                  .
                </>
              ) : (
                <>
                  This downgrade takes effect on your next billing date,{' '}
                  <strong className="font-semibold text-slate-900 tabular-nums">
                    {formatDateIST(subscription.nextBillingDate)}
                  </strong>
                  . You will keep full access to your {currentPlan.name} features
                  until then, and your monthly charge will adjust to{' '}
                  <span className="tabular-nums font-medium text-slate-900">
                    {formatINR(pendingModalPlan.monthlyPriceInr)}
                  </span>{' '}
                  on renewal.
                </>
              )}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPendingModalPlan(null)}
                disabled={isChangingPlan}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="default"
                onClick={handleConfirmPlanChange}
                disabled={isChangingPlan}
              >
                {isChangingPlan ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Saving change
                  </>
                ) : isUpgradeModal ? (
                  'Confirm upgrade'
                ) : (
                  'Confirm downgrade'
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Update Payment Method Modal */}
      {isPaymentModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-modal-title"
          onClick={() => {
            if (!isSavingPayment) setIsPaymentModalOpen(false);
          }}
        >
          <div
            className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="payment-modal-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  Update payment method
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Enter your Visa, Mastercard, or RuPay corporate card details.
                </p>
              </div>
              <button
                type="button"
                disabled={isSavingPayment}
                onClick={() => setIsPaymentModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSavePaymentMethod} className="mt-5 space-y-4">
              {paymentFormError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <AlertDescription>{paymentFormError}</AlertDescription>
                </Alert>
              )}

              <div>
                <Label htmlFor="cardholder-name">Name on card</Label>
                <Input
                  id="cardholder-name"
                  type="text"
                  value={cardholderName}
                  onChange={(e) => setCardholderName(e.target.value)}
                  placeholder="Ananya Menon"
                  className="mt-1.5"
                  autoComplete="cc-name"
                />
              </div>

              <div>
                <Label htmlFor="card-number">Card number</Label>
                <Input
                  id="card-number"
                  type="text"
                  inputMode="numeric"
                  value={cardNumber}
                  onChange={(e) =>
                    setCardNumber(formatCardNumberInput(e.target.value))
                  }
                  placeholder="4532 •••• •••• 9182"
                  className="mt-1.5 font-mono tabular-nums"
                  autoComplete="cc-number"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label htmlFor="expiry-month">Month (MM)</Label>
                  <Input
                    id="expiry-month"
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={expiryMonth}
                    onChange={(e) =>
                      setExpiryMonth(e.target.value.replace(/\D/g, '').slice(0, 2))
                    }
                    placeholder="09"
                    className="mt-1.5 tabular-nums"
                    autoComplete="cc-exp-month"
                  />
                </div>
                <div>
                  <Label htmlFor="expiry-year">Year (YY)</Label>
                  <Input
                    id="expiry-year"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={expiryYear}
                    onChange={(e) =>
                      setExpiryYear(e.target.value.replace(/\D/g, '').slice(0, 4))
                    }
                    placeholder="29"
                    className="mt-1.5 tabular-nums"
                    autoComplete="cc-exp-year"
                  />
                </div>
                <div>
                  <Label htmlFor="card-cvv">CVV</Label>
                  <Input
                    id="card-cvv"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) =>
                      setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                    }
                    placeholder="•••"
                    className="mt-1.5 tabular-nums"
                    autoComplete="cc-csc"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsPaymentModalOpen(false)}
                  disabled={isSavingPayment}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSavingPayment}>
                  {isSavingPayment ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Saving card
                    </>
                  ) : (
                    'Save payment method'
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
