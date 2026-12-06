import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  LogOut,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { formatDateIST, formatIndianNumber } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';
import {
  ApiError,
  clearAuthSession,
  confirmSocialPageSelection,
  connectWithMeta,
  fetchSocialAccountsState,
  getAuthSession,
  SocialAccountsState,
  SocialConnectionStatus,
} from '@/src/services/api';

type ScenarioMode = 'default' | 'needs_attention' | 'no_pages' | 'error';

function StatusBadge({ status }: { status: SocialConnectionStatus }) {
  if (status === 'Connected') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-[#0F766E] whitespace-nowrap shrink-0">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Connected
      </span>
    );
  }
  if (status === 'Needs attention') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 whitespace-nowrap shrink-0">
        <AlertTriangle className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
        Needs attention
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
      Not connected
    </span>
  );
}

function FacebookIcon() {
  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-[#1877F2]"
      aria-hidden="true"
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
      </svg>
    </div>
  );
}

function InstagramIcon() {
  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-800"
      aria-hidden="true"
    >
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    </div>
  );
}

export function ConnectSocialAccountsPage() {
  const navigate = useNavigate();
  const session = getAuthSession();

  const [scenario, setScenario] = useState<ScenarioMode>('default');
  const [state, setState] = useState<SocialAccountsState | null>(null);
  const [selectedPageId, setSelectedPageId] = useState<string>('');

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [isConnectingMeta, setIsConnectingMeta] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const loadState = useCallback(async (mode: ScenarioMode) => {
    setIsLoading(true);
    setLoadError(null);
    setActionError(null);
    setSelectionError(null);
    setSuccessMessage(null);
    try {
      const result = await fetchSocialAccountsState({ scenario: mode });
      setState(result);
      setSelectedPageId(
        result.selectedPageId ?? result.availablePages[0]?.id ?? ''
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setLoadError(err.message);
      } else {
        setLoadError('Unable to load social account status. Please retry.');
      }
      setState(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadState(scenario);
  }, [loadState, scenario]);

  const handleConnectMeta = async (simulateNoPages = false) => {
    setActionError(null);
    setSuccessMessage(null);
    setSelectionError(null);
    setIsConnectingMeta(true);
    try {
      const updated = await connectWithMeta({ simulateNoPages });
      setState(updated);
      setSelectedPageId(
        updated.selectedPageId ?? updated.availablePages[0]?.id ?? ''
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setActionError(err.message);
      } else {
        setActionError('Could not connect to Meta right now. Please try again.');
      }
    } finally {
      setIsConnectingMeta(false);
    }
  };

  const handleConfirmSelection = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setSuccessMessage(null);

    if (!selectedPageId) {
      setSelectionError('Select a Facebook Page before confirming.');
      return;
    }
    setSelectionError(null);

    setIsConfirming(true);
    try {
      const updated = await confirmSocialPageSelection(selectedPageId);
      setState(updated);
      setSuccessMessage(
        updated.connectedInstagramHandle
          ? `Connected ${updated.connectedFacebookPageName} and ${updated.connectedInstagramHandle}.`
          : `Connected ${updated.connectedFacebookPageName}. Link an Instagram Business profile to enable Instagram posting.`
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setActionError(err.message);
      } else {
        setActionError('Unable to save your Page selection. Please try again.');
      }
    } finally {
      setIsConfirming(false);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <BrandMark variant="dark" size="sm" />
          <span className="hidden sm:inline text-sm text-slate-600 tabular-nums">
            Onboarding · Step 2 of 4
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
          {/* Progress indicator */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#0F766E] tabular-nums">
                Step 2 of 4
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-slate-500">Preview:</span>
                {(
                  [
                    { id: 'default', label: 'Default' },
                    { id: 'needs_attention', label: 'Needs attention' },
                    { id: 'no_pages', label: 'No pages' },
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
              aria-valuenow={2}
              aria-valuemin={1}
              aria-valuemax={4}
              aria-label="Onboarding step 2 of 4"
            >
              <div className="h-1.5 rounded-full bg-[#0F766E]" />
              <div className="h-1.5 rounded-full bg-[#0F766E]" />
              <div className="h-1.5 rounded-full bg-slate-200" />
              <div className="h-1.5 rounded-full bg-slate-200" />
            </div>
          </div>

          {/* Page Title */}
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Connect your social accounts
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Link your Facebook Page and Instagram Business account so GrowthNest
              can publish approved posts and track monthly results.
            </p>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div
              className="space-y-5"
              aria-busy="true"
              aria-label="Loading social accounts"
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="h-44 rounded-lg border border-slate-200 bg-slate-100 animate-pulse" />
                <div className="h-44 rounded-lg border border-slate-200 bg-slate-100 animate-pulse" />
              </div>
              <div className="h-28 rounded-lg border border-slate-200 bg-slate-100 animate-pulse" />
            </div>
          )}

          {/* Error State */}
          {!isLoading && loadError && (
            <Alert variant="destructive" className="items-center justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
                <div>
                  <AlertTitle>Could not load social accounts</AlertTitle>
                  <AlertDescription className="mt-1">{loadError}</AlertDescription>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setScenario('default');
                  loadState('default');
                }}
                className="shrink-0 bg-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </Button>
            </Alert>
          )}

          {/* Loaded Content */}
          {!isLoading && !loadError && state && (
            <>
              {actionError && (
                <Alert variant="destructive" aria-live="polite">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                  <AlertDescription>{actionError}</AlertDescription>
                </Alert>
              )}

              {successMessage && (
                <Alert variant="success" aria-live="polite">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
                  <AlertDescription>{successMessage}</AlertDescription>
                </Alert>
              )}

              {state.attentionMessage && !successMessage && (
                <Alert variant="warning" aria-live="polite">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                  <AlertDescription>{state.attentionMessage}</AlertDescription>
                </Alert>
              )}

              {/* Two Account Cards: Facebook Page & Instagram Business */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Facebook Page Card */}
                <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <FacebookIcon />
                        <div>
                          <h2 className="text-base font-semibold text-slate-900">
                            Facebook Page
                          </h2>
                          <p className="text-xs text-slate-500">
                            Posts, reels, and reach stats
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={state.facebookStatus} />
                    </div>

                    <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                      {state.facebookStatus === 'Connected' &&
                      state.connectedFacebookPageName ? (
                        <>
                          Connected to{' '}
                          <span className="font-medium text-slate-900">
                            {state.connectedFacebookPageName}
                          </span>
                          {state.lastSyncedAt && (
                            <span className="block text-xs text-slate-500 mt-1 tabular-nums">
                              Synced {formatDateIST(state.lastSyncedAt)}
                            </span>
                          )}
                        </>
                      ) : (
                        'Connect your Meta business account to choose the Facebook Page we should manage.'
                      )}
                    </p>
                  </div>

                  <div className="mt-5">
                    <Button
                      type="button"
                      variant={
                        state.facebookStatus === 'Connected'
                          ? 'outline'
                          : 'default'
                      }
                      className="w-full"
                      onClick={() => handleConnectMeta(false)}
                      disabled={isConnectingMeta || isConfirming}
                    >
                      {isConnectingMeta ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          Connecting with Meta...
                        </>
                      ) : state.metaConnected ? (
                        'Reconnect with Meta'
                      ) : (
                        'Connect with Meta'
                      )}
                    </Button>
                  </div>
                </div>

                {/* Instagram Business Card */}
                <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <InstagramIcon />
                        <div>
                          <h2 className="text-base font-semibold text-slate-900">
                            Instagram Business
                          </h2>
                          <p className="text-xs text-slate-500">
                            Feed posts, carousels, and stories
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={state.instagramStatus} />
                    </div>

                    <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                      {state.instagramStatus === 'Connected' &&
                      state.connectedInstagramHandle ? (
                        <>
                          Connected to{' '}
                          <span className="font-medium text-slate-900">
                            {state.connectedInstagramHandle}
                          </span>
                          {state.lastSyncedAt && (
                            <span className="block text-xs text-slate-500 mt-1 tabular-nums">
                              Synced {formatDateIST(state.lastSyncedAt)}
                            </span>
                          )}
                        </>
                      ) : state.instagramStatus === 'Needs attention' ? (
                        'Link an Instagram Business profile to your Facebook Page in Meta Business Suite, then reconnect.'
                      ) : (
                        'Automatically detected when your Instagram Business account is linked to your Facebook Page.'
                      )}
                    </p>
                  </div>

                  <div className="mt-5">
                    <Button
                      type="button"
                      variant={
                        state.instagramStatus === 'Connected'
                          ? 'outline'
                          : 'default'
                      }
                      className="w-full"
                      onClick={() => handleConnectMeta(false)}
                      disabled={isConnectingMeta || isConfirming}
                    >
                      {isConnectingMeta ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          Connecting with Meta...
                        </>
                      ) : state.metaConnected ? (
                        'Reconnect with Meta'
                      ) : (
                        'Connect with Meta'
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              {/* After Connecting: Facebook Pages Radio Selection OR Empty State Guidance */}
              {state.metaConnected && state.availablePages.length > 0 && (
                <form
                  onSubmit={handleConfirmSelection}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-5 space-y-4"
                >
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Select your Facebook Page
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Choose the Page for your business. Any linked Instagram
                      Business account appears below it.
                    </p>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label="Available Facebook Pages"
                    className="space-y-2.5"
                  >
                    {state.availablePages.map((page) => {
                      const isSelected = selectedPageId === page.id;
                      return (
                        <label
                          key={page.id}
                          className={cn(
                            'flex cursor-pointer items-start gap-3 rounded-md border bg-white p-4 transition-colors',
                            isSelected
                              ? 'border-[#0F766E] ring-1 ring-[#0F766E]'
                              : 'border-slate-200 hover:border-slate-300'
                          )}
                        >
                          <input
                            type="radio"
                            name="facebookPage"
                            value={page.id}
                            checked={isSelected}
                            onChange={() => {
                              setSelectedPageId(page.id);
                              if (selectionError) setSelectionError(null);
                            }}
                            disabled={isConfirming}
                            className="mt-1 h-4 w-4 accent-[#0F766E]"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <span className="text-sm font-semibold text-slate-900">
                                {page.pageName}
                              </span>
                              <span className="text-xs text-slate-500 tabular-nums">
                                {formatIndianNumber(page.followersCount)} followers
                              </span>
                            </div>
                            <p className="text-xs text-slate-500">
                              Facebook Page · {page.category}
                            </p>
                            {page.linkedInstagram ? (
                              <p className="text-xs font-medium text-[#0F766E] tabular-nums pt-0.5">
                                Linked Instagram: {page.linkedInstagram.username} ·{' '}
                                {formatIndianNumber(
                                  page.linkedInstagram.followersCount
                                )}{' '}
                                followers
                              </p>
                            ) : (
                              <p className="text-xs text-amber-800 pt-0.5">
                                No linked Instagram Business account detected
                              </p>
                            )}
                          </div>
                        </label>
                      );
                    })}
                  </div>

                  {selectionError && (
                    <p role="alert" className="text-xs font-medium text-red-600">
                      {selectionError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <Button
                      type="submit"
                      disabled={isConfirming || isConnectingMeta}
                    >
                      {isConfirming ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          Confirming selection...
                        </>
                      ) : (
                        'Confirm selection'
                      )}
                    </Button>

                    {state.facebookStatus === 'Connected' && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => navigate('/onboarding/whatsapp')}
                      >
                        Continue to WhatsApp
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </form>
              )}

              {/* Empty State: No Facebook Pages Found */}
              {state.metaConnected && state.availablePages.length === 0 && (
                <section className="rounded-lg border border-slate-200 bg-slate-50 p-6 space-y-4">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      No Facebook Pages found on your Meta account
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      GrowthNest needs a Facebook Page to schedule posts and
                      connect Instagram Business. Create one in four quick steps:
                    </p>
                  </div>

                  <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700">
                    <li>
                      Log in to Facebook, open <strong>Pages</strong> from the
                      menu, and select <strong>Create new Page</strong>.
                    </li>
                    <li>
                      Enter your business name and category, then publish the
                      Page.
                    </li>
                    <li>
                      Open <strong>Page Settings → Linked Accounts</strong> to
                      link your Instagram Business profile.
                    </li>
                    <li>
                      Return here and select <strong>Refresh pages</strong> below.
                    </li>
                  </ol>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Button
                      type="button"
                      onClick={() => {
                        setScenario('default');
                        handleConnectMeta(false);
                      }}
                      disabled={isConnectingMeta}
                    >
                      <RefreshCw
                        className={cn(
                          'h-4 w-4',
                          isConnectingMeta && 'animate-spin'
                        )}
                        aria-hidden="true"
                      />
                      Refresh pages
                    </Button>
                    <Link
                      to="/onboarding/whatsapp"
                      className="text-sm font-medium text-[#0F766E] hover:underline"
                    >
                      I&apos;ll do this later
                    </Link>
                  </div>
                </section>
              )}

              {/* Plain-English Permissions Explanation */}
              <section className="border-t border-slate-200 pt-6 space-y-3">
                <h2 className="text-sm font-semibold text-slate-900">
                  Why we ask for these Meta permissions
                </h2>
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs leading-relaxed">
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
                    <dt className="font-semibold text-slate-900">
                      Publish posts
                    </dt>
                    <dd className="mt-1 text-slate-600">
                      Lets GrowthNest publish your scheduled posts only after you
                      approve them.
                    </dd>
                  </div>
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
                    <dt className="font-semibold text-slate-900">
                      Read page results
                    </dt>
                    <dd className="mt-1 text-slate-600">
                      Lets your portal show monthly reach, clicks, and enquiries
                      in one report.
                    </dd>
                  </div>
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
                    <dt className="font-semibold text-slate-900">
                      List your Pages
                    </dt>
                    <dd className="mt-1 text-slate-600">
                      Lets you choose which business Page and linked Instagram
                      account to connect.
                    </dd>
                  </div>
                </dl>
              </section>
            </>
          )}

          {/* Footer Navigation */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/onboarding/business-profile')}
              disabled={isConnectingMeta || isConfirming}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Button>

            <Link
              to="/onboarding/whatsapp"
              className="text-center text-sm font-medium text-slate-600 hover:text-[#0F766E] hover:underline py-1 whitespace-nowrap"
            >
              I&apos;ll do this later
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
