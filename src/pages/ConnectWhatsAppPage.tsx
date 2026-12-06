import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  LogOut,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { formatDateIST } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';
import {
  ApiError,
  clearAuthSession,
  fetchWhatsAppStatus,
  getAuthSession,
  sendWhatsAppOtp,
  verifyWhatsAppOtp,
  WhatsAppConnectionState,
  WhatsAppVerificationStatus,
} from '@/src/services/api';

type ScenarioMode =
  | 'not_started'
  | 'otp_sent'
  | 'verification_pending'
  | 'approved'
  | 'rejected'
  | 'error';

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

function StatusBadge({ status }: { status: WhatsAppVerificationStatus }) {
  if (status === 'Approved') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-[#0F766E] whitespace-nowrap shrink-0">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Approved
      </span>
    );
  }
  if (status === 'Verification pending') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 whitespace-nowrap shrink-0">
        <Clock className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
        Verification pending
      </span>
    );
  }
  if (status === 'Rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700 whitespace-nowrap shrink-0">
        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
        Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
      Not started
    </span>
  );
}

export function ConnectWhatsAppPage() {
  const navigate = useNavigate();
  const session = getAuthSession();

  const [scenario, setScenario] = useState<ScenarioMode>('not_started');
  const [waState, setWaState] = useState<WhatsAppConnectionState | null>(null);

  const [phoneDigits, setPhoneDigits] = useState('');
  const [phoneError, setPhoneError] = useState<string | undefined>();
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState<string | undefined>();

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  const loadWhatsApp = useCallback(async (mode: ScenarioMode) => {
    setIsLoading(true);
    setLoadError(null);
    setActionError(null);
    setPhoneError(undefined);
    setOtpError(undefined);
    setOtp('');
    try {
      const result = await fetchWhatsAppStatus({ scenario: mode });
      setWaState(result);
      setPhoneDigits(result.phoneNumber ?? '');
    } catch (err) {
      if (err instanceof ApiError) {
        setLoadError(err.message);
      } else {
        setLoadError('Unable to load WhatsApp Business status. Please retry.');
      }
      setWaState(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWhatsApp(scenario);
  }, [loadWhatsApp, scenario]);

  const validatePhone = (digits: string): string | undefined => {
    if (!digits.trim()) return 'Enter your 10-digit WhatsApp Business number.';
    if (!INDIAN_MOBILE_REGEX.test(digits.trim())) {
      return 'Enter a valid 10-digit Indian mobile number starting with 6 to 9.';
    }
    return undefined;
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);

    const err = validatePhone(phoneDigits);
    setPhoneError(err);
    if (err) return;

    setIsSendingOtp(true);
    try {
      const updated = await sendWhatsAppOtp(phoneDigits);
      setWaState(updated);
      setOtp('');
      setOtpError(undefined);
    } catch (errResponse) {
      if (errResponse instanceof ApiError) {
        setActionError(errResponse.message);
      } else {
        setActionError('Unable to send verification code. Please try again.');
      }
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);

    if (!/^\d{6}$/.test(otp.trim())) {
      setOtpError('Enter the 6-digit verification code.');
      return;
    }
    setOtpError(undefined);

    setIsVerifyingOtp(true);
    try {
      const updated = await verifyWhatsAppOtp({
        phoneDigits: waState?.phoneNumber ?? phoneDigits,
        otp,
      });
      setWaState(updated);
    } catch (errResponse) {
      if (errResponse instanceof ApiError) {
        setActionError(errResponse.message);
      } else {
        setActionError('Unable to verify code. Please try again.');
      }
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleResetNumber = () => {
    setActionError(null);
    setOtp('');
    setOtpError(undefined);
    setPhoneError(undefined);
    setWaState({
      status: 'Not started',
      phoneNumber: phoneDigits || null,
      otpSent: false,
      otpVerified: false,
      submittedAt: null,
      reviewedAt: null,
      rejectionReason: null,
    });
  };

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login', { replace: true });
  };

  const step1Done = Boolean(
    waState && (waState.otpSent || waState.otpVerified || waState.status !== 'Not started')
  );
  const step2Done = Boolean(
    waState && (waState.otpVerified || waState.status !== 'Not started')
  );
  const step3Status = waState?.status ?? 'Not started';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <BrandMark variant="dark" size="sm" />
          <span className="hidden sm:inline text-sm text-slate-600 tabular-nums">
            Onboarding · Step 3 of 4
          </span>
          {session ? (
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Log out
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/login')}
            >
              Log in
            </Button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 space-y-7">
          {/* Progress indicator + Preview Switcher */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#0F766E] tabular-nums">
                Step 3 of 4
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-500 mr-1">Preview:</span>
                {(
                  [
                    { id: 'not_started', label: 'Not started' },
                    { id: 'otp_sent', label: 'OTP' },
                    { id: 'verification_pending', label: 'Pending' },
                    { id: 'approved', label: 'Approved' },
                    { id: 'rejected', label: 'Rejected' },
                    { id: 'error', label: 'Error' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setScenario(item.id)}
                    className={cn(
                      'rounded px-2 py-0.5 text-xs font-medium transition-colors whitespace-nowrap',
                      scenario === item.id
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div
              className="grid grid-cols-4 gap-1.5"
              role="progressbar"
              aria-valuenow={3}
              aria-valuemin={1}
              aria-valuemax={4}
              aria-label="Onboarding step 3 of 4"
            >
              <div className="h-1.5 rounded-full bg-[#0F766E]" />
              <div className="h-1.5 rounded-full bg-[#0F766E]" />
              <div className="h-1.5 rounded-full bg-[#0F766E]" />
              <div className="h-1.5 rounded-full bg-slate-200" />
            </div>
          </div>

          {/* Page Title */}
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Connect WhatsApp Business
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Verify your business phone number so GrowthNest can send approved
              broadcasts and collect customer enquiries.
            </p>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div
              className="space-y-5"
              aria-busy="true"
              aria-label="Loading WhatsApp Business setup"
            >
              <div className="h-24 rounded-lg border border-slate-200 bg-slate-100 animate-pulse" />
              <div className="h-36 rounded-lg border border-slate-200 bg-slate-100 animate-pulse" />
              <div className="h-20 rounded-lg border border-slate-200 bg-slate-100 animate-pulse" />
            </div>
          )}

          {/* Error State */}
          {!isLoading && loadError && (
            <Alert variant="destructive" className="items-center justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
                <div>
                  <AlertTitle>Could not load WhatsApp Business</AlertTitle>
                  <AlertDescription className="mt-1">{loadError}</AlertDescription>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setScenario('not_started');
                  loadWhatsApp('not_started');
                }}
                className="shrink-0 bg-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </Button>
            </Alert>
          )}

          {/* Loaded State */}
          {!isLoading && !loadError && waState && (
            <>
              {/* Status Panel */}
              <section
                aria-label="WhatsApp Business verification status"
                className={cn(
                  'rounded-lg border p-5 space-y-2',
                  waState.status === 'Approved'
                    ? 'border-teal-200 bg-teal-50/70'
                    : waState.status === 'Verification pending'
                      ? 'border-amber-200 bg-amber-50/70'
                      : waState.status === 'Rejected'
                        ? 'border-red-200 bg-red-50/80'
                        : 'border-slate-200 bg-slate-50'
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      Current status
                    </span>
                    {waState.phoneNumber && (
                      <span className="text-xs text-slate-600 tabular-nums">
                        · +91 {waState.phoneNumber}
                      </span>
                    )}
                  </div>
                  <StatusBadge status={waState.status} />
                </div>

                {waState.status === 'Not started' && (
                  <p className="text-sm text-slate-600">
                    {waState.otpSent
                      ? 'We sent a 6-digit verification code to your number. Enter it below to submit for Meta approval.'
                      : 'Enter your WhatsApp Business mobile number below to begin verification.'}
                  </p>
                )}

                {waState.status === 'Verification pending' && (
                  <p className="text-sm text-slate-700">
                    Your number is verified and submitted to Meta for business
                    approval
                    {waState.submittedAt && (
                      <>
                        {' '}
                        on{' '}
                        <span className="tabular-nums font-medium">
                          {formatDateIST(waState.submittedAt)}
                        </span>
                      </>
                    )}
                    . We will email you as soon as Meta approves it.
                  </p>
                )}

                {waState.status === 'Approved' && (
                  <p className="text-sm text-slate-700">
                    Your WhatsApp Business account is approved
                    {waState.reviewedAt && (
                      <>
                        {' '}
                        (since{' '}
                        <span className="tabular-nums font-medium">
                          {formatDateIST(waState.reviewedAt)}
                        </span>
                        )
                      </>
                    )}{' '}
                    and ready to send broadcasts.
                  </p>
                )}

                {waState.status === 'Rejected' && (
                  <div className="space-y-1.5">
                    <p className="text-sm font-medium text-red-900">
                      Meta did not approve this submission.
                    </p>
                    {waState.rejectionReason && (
                      <p className="text-sm text-red-800 leading-relaxed">
                        Reason: {waState.rejectionReason}
                      </p>
                    )}
                  </div>
                )}
              </section>

              {/* Three-Step Checklist */}
              <section aria-label="Setup checklist" className="space-y-3">
                <h2 className="text-sm font-semibold text-slate-900">
                  Setup checklist
                </h2>
                <ol className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                  {/* Step 1 */}
                  <li className="flex items-start gap-3.5 p-4">
                    <span
                      className={cn(
                        'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
                        step1Done
                          ? 'bg-[#0F766E] text-white'
                          : 'border border-[#0F766E] bg-teal-50 text-[#0F766E]'
                      )}
                    >
                      {step1Done ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        '1'
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900">
                        1. Enter your WhatsApp Business phone number
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Use an active +91 mobile number not linked to a personal
                        WhatsApp app.
                      </p>
                    </div>
                  </li>

                  {/* Step 2 */}
                  <li className="flex items-start gap-3.5 p-4">
                    <span
                      className={cn(
                        'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
                        step2Done
                          ? 'bg-[#0F766E] text-white'
                          : step1Done
                            ? 'border border-[#0F766E] bg-teal-50 text-[#0F766E]'
                            : 'border border-slate-300 bg-slate-50 text-slate-500'
                      )}
                    >
                      {step2Done ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        '2'
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900">
                        2. Verify via OTP
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Confirm you own the number by entering the 6-digit SMS or
                        WhatsApp code.
                      </p>
                    </div>
                  </li>

                  {/* Step 3 */}
                  <li className="flex items-start gap-3.5 p-4">
                    <span
                      className={cn(
                        'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
                        step3Status === 'Approved'
                          ? 'bg-[#0F766E] text-white'
                          : step3Status === 'Verification pending'
                            ? 'border border-amber-400 bg-amber-50 text-amber-800'
                            : step3Status === 'Rejected'
                              ? 'border border-red-400 bg-red-50 text-red-700'
                              : 'border border-slate-300 bg-slate-50 text-slate-500'
                      )}
                    >
                      {step3Status === 'Approved' ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        '3'
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900">
                        3. Meta approval{' '}
                        {step3Status === 'Approved'
                          ? 'approved'
                          : step3Status === 'Rejected'
                            ? 'needs updates'
                            : 'pending or approved'}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Meta reviews your business display name and activates
                        messaging.
                      </p>
                    </div>
                  </li>
                </ol>
              </section>

              {actionError && (
                <Alert variant="destructive" aria-live="polite">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                  <AlertDescription>{actionError}</AlertDescription>
                </Alert>
              )}

              {/* Step 1 Form: Phone number (+91) */}
              {waState.status === 'Not started' && !waState.otpSent && (
                <form
                  onSubmit={handleSendOtp}
                  noValidate
                  className="rounded-lg border border-slate-200 bg-slate-50 p-5 space-y-4"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="wa-phone">
                      WhatsApp Business phone number
                    </Label>
                    <div className="flex max-w-sm">
                      <span
                        className={cn(
                          'inline-flex h-10 items-center rounded-l-md border border-r-0 bg-white px-3 text-sm font-medium text-slate-700 tabular-nums select-none',
                          phoneError ? 'border-red-500' : 'border-slate-300'
                        )}
                      >
                        +91
                      </span>
                      <Input
                        id="wa-phone"
                        name="phoneNumber"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        placeholder="9820144120"
                        value={phoneDigits}
                        onChange={(e) => {
                          const digits = e.target.value
                            .replace(/\D/g, '')
                            .slice(0, 10);
                          setPhoneDigits(digits);
                          if (phoneError) setPhoneError(validatePhone(digits));
                          if (actionError) setActionError(null);
                        }}
                        hasError={Boolean(phoneError)}
                        aria-describedby={
                          phoneError ? 'wa-phone-error' : undefined
                        }
                        disabled={isSendingOtp}
                        className="rounded-l-none bg-white tabular-nums"
                      />
                    </div>
                    {phoneError && (
                      <p
                        id="wa-phone-error"
                        role="alert"
                        className="text-xs font-medium text-red-600"
                      >
                        {phoneError}
                      </p>
                    )}
                  </div>

                  <Button type="submit" disabled={isSendingOtp}>
                    {isSendingOtp ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        Sending verification code...
                      </>
                    ) : (
                      'Send verification code'
                    )}
                  </Button>
                </form>
              )}

              {/* Step 2 Form: OTP Verification */}
              {waState.status === 'Not started' && waState.otpSent && (
                <form
                  onSubmit={handleVerifyOtp}
                  noValidate
                  className="rounded-lg border border-slate-200 bg-slate-50 p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        Enter the 6-digit code sent to{' '}
                        <span className="tabular-nums">
                          +91 {waState.phoneNumber}
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Demo OTP: <span className="font-mono">123456</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetNumber}
                      disabled={isVerifyingOtp}
                      className="text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap"
                    >
                      Change number
                    </button>
                  </div>

                  <div className="space-y-1.5 max-w-xs">
                    <Label htmlFor="wa-otp">Verification code</Label>
                    <Input
                      id="wa-otp"
                      name="otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="123456"
                      value={otp}
                      onChange={(e) => {
                        const digits = e.target.value
                          .replace(/\D/g, '')
                          .slice(0, 6);
                        setOtp(digits);
                        if (otpError) setOtpError(undefined);
                        if (actionError) setActionError(null);
                      }}
                      hasError={Boolean(otpError)}
                      aria-describedby={otpError ? 'wa-otp-error' : undefined}
                      disabled={isVerifyingOtp}
                      className="bg-white font-mono tracking-widest tabular-nums"
                    />
                    {otpError && (
                      <p
                        id="wa-otp-error"
                        role="alert"
                        className="text-xs font-medium text-red-600"
                      >
                        {otpError}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Button type="submit" disabled={isVerifyingOtp}>
                      {isVerifyingOtp ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          Verifying...
                        </>
                      ) : (
                        'Verify code'
                      )}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => sendWhatsAppOtp(waState.phoneNumber ?? phoneDigits)}
                      disabled={isVerifyingOtp}
                    >
                      Resend code
                    </Button>
                  </div>
                </form>
              )}

              {/* Actions when Pending / Approved / Rejected */}
              {(waState.status === 'Verification pending' ||
                waState.status === 'Approved' ||
                waState.status === 'Rejected') && (
                <div className="flex flex-wrap items-center gap-3">
                  {waState.status === 'Rejected' ? (
                    <Button type="button" onClick={handleResetNumber}>
                      Resubmit with a number
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      onClick={() => navigate('/onboarding/posting-preferences')}
                    >
                      Continue to posting preferences
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  )}

                  {waState.status !== 'Rejected' && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleResetNumber}
                    >
                      Use another number
                    </Button>
                  )}
                </div>
              )}

              {/* Help Box explaining Meta business verification up to two weeks */}
              <aside
                aria-label="Verification timeline help"
                className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700"
              >
                <Info
                  className="h-4 w-4 shrink-0 mt-0.5 text-[#0F766E]"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="font-medium text-slate-900">
                    Meta business verification can take up to two weeks
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Meta checks your business registration documents before
                    activating WhatsApp Business messaging. You can skip this
                    step for now and continue approving Facebook and Instagram
                    posts while Meta completes its review.
                  </p>
                </div>
              </aside>
            </>
          )}

          {/* Footer Navigation */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/onboarding/social-accounts')}
              disabled={isSendingOtp || isVerifyingOtp}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Button>

            <Link
              to="/onboarding/posting-preferences"
              className="text-center text-sm font-medium text-slate-600 hover:text-[#0F766E] hover:underline py-1 whitespace-nowrap"
            >
              Skip for now
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
