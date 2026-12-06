import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  LogOut,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/lib/utils';
import {
  clearAuthSession,
  fetchOnboardingChecklist,
  getAuthSession,
  type OnboardingChecklistState,
} from '@/src/services/api';

type ChecklistScenario = 'live' | 'all_done' | 'incomplete' | 'empty' | 'error';

export function OnboardingChecklistPage() {
  const navigate = useNavigate();
  const session = getAuthSession();

  const [scenario, setScenario] = useState<ChecklistScenario>('live');
  const [checklist, setChecklist] = useState<OnboardingChecklistState | null>(
    null
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadChecklist = useCallback(async (mode: ChecklistScenario) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await fetchOnboardingChecklist({ scenario: mode });
      setChecklist(data);
    } catch (err) {
      setChecklist(null);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to load your setup checklist right now. Please retry.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChecklist(scenario);
  }, [loadChecklist, scenario]);

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login');
  };

  const whatsappItem = checklist?.items.find((item) => item.id === 'whatsapp');
  const isFreshEmptyState =
    Boolean(checklist) &&
    checklist!.requiredCompletedCount === 0 &&
    !whatsappItem?.completed;

  const nextIncompleteRequired = checklist?.items.find(
    (item) => !item.optional && !item.completed
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navigation */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6">
          <Link to="/dashboard" className="shrink-0">
            <BrandMark variant="dark" size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link
              to="/onboarding/checklist"
              className="text-slate-900 hover:text-[#0F766E] whitespace-nowrap"
            >
              Setup checklist
            </Link>
            <Link
              to="/onboarding/business-profile"
              className="hover:text-[#0F766E] whitespace-nowrap"
            >
              Business profile
            </Link>
            <Link
              to="/onboarding/social-accounts"
              className="hover:text-[#0F766E] whitespace-nowrap"
            >
              Social accounts
            </Link>
            <Link
              to="/onboarding/posting-preferences"
              className="hover:text-[#0F766E] whitespace-nowrap"
            >
              Preferences
            </Link>
            <Link
              to="/dashboard"
              className="hover:text-[#0F766E] whitespace-nowrap"
            >
              Dashboard
            </Link>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {session ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleLogout}
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Log out
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => navigate('/login')}
              >
                Log in
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        {/* Page Header & Preview Switcher */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#0F766E]">
              Account setup
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Onboarding checklist
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Finish the three required steps below so our team can prepare and
              schedule your posts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs shrink-0">
            <span className="text-slate-500 mr-1">Preview:</span>
            {(
              [
                { id: 'live', label: 'Live' },
                { id: 'all_done', label: 'All done' },
                { id: 'incomplete', label: 'Incomplete' },
                { id: 'empty', label: 'Empty' },
                { id: 'error', label: 'Error' },
              ] as const
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setScenario(option.id)}
                className={cn(
                  'rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                  scenario === option.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div
            className="space-y-4"
            aria-busy="true"
            aria-label="Loading onboarding checklist"
          >
            <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-4 w-48 rounded bg-slate-200 animate-pulse" />
                <div className="h-4 w-12 rounded bg-slate-200 animate-pulse" />
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 animate-pulse" />
            </div>

            <div className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-200">
              {[0, 1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="flex items-center justify-between gap-4 p-5"
                >
                  <div className="flex items-start gap-3.5 w-full">
                    <div className="h-6 w-6 rounded-full bg-slate-200 animate-pulse shrink-0" />
                    <div className="space-y-2 flex-1 max-w-md">
                      <div className="h-4 w-44 rounded bg-slate-200 animate-pulse" />
                      <div className="h-3.5 w-full rounded bg-slate-100 animate-pulse" />
                    </div>
                  </div>
                  <div className="h-8 w-28 rounded bg-slate-100 animate-pulse shrink-0" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {!isLoading && errorMessage && (
          <Alert
            variant="destructive"
            className="items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
              <div>
                <AlertTitle>Could not load your checklist</AlertTitle>
                <AlertDescription className="mt-1">
                  {errorMessage}
                </AlertDescription>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => loadChecklist(scenario)}
              className="shrink-0 bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </Alert>
        )}

        {/* Loaded Content */}
        {!isLoading && !errorMessage && checklist && (
          <div className="space-y-6">
            {/* Celebration State when all required items are done */}
            {checklist.allRequiredComplete && (
              <section
                aria-label="Setup complete"
                className="rounded-lg border border-teal-200 bg-white p-6 sm:p-7"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-[#0F766E] border border-teal-100"
                      aria-hidden="true"
                    >
                      <Sparkles className="h-6 w-6 text-[#F59E0B]" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#0F766E]">
                        All required steps complete
                      </p>
                      <h2 className="mt-1 text-xl font-semibold text-slate-900">
                        Your GrowthNest portal is ready
                      </h2>
                      <p className="mt-1.5 text-sm text-slate-600 max-w-xl">
                        Your business details, social channels, and posting
                        schedule are set.
                        {!whatsappItem?.completed &&
                          ' You can connect WhatsApp Business anytime later — it is completely optional.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Button
                      type="button"
                      size="lg"
                      onClick={() => navigate('/dashboard')}
                      className="w-full sm:w-auto"
                    >
                      Go to dashboard
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </section>
            )}

            {/* Empty / Fresh Start State when 0 items are done */}
            {isFreshEmptyState && (
              <section
                aria-label="Start onboarding"
                className="rounded-lg border border-slate-200 bg-white p-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Nothing completed yet
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Start with your business profile. It takes about five
                      minutes, and your progress saves automatically.
                    </p>
                  </div>
                  <Button asChild className="shrink-0 w-full sm:w-auto">
                    <Link to="/onboarding/business-profile">
                      Start with business profile
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </section>
            )}

            {/* Progress Card */}
            <section
              aria-label="Setup progress"
              className="rounded-lg border border-slate-200 bg-white p-6 space-y-3"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Required setup progress
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    <span className="tabular-nums font-medium text-slate-700">
                      {checklist.requiredCompletedCount} of{' '}
                      {checklist.requiredTotalCount}
                    </span>{' '}
                    required steps completed · WhatsApp is optional
                  </p>
                </div>
                <span className="text-lg font-semibold text-[#0F766E] tabular-nums">
                  {checklist.progressPercent}%
                </span>
              </div>

              <div
                className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-valuenow={checklist.progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Required onboarding steps completed"
              >
                <div
                  className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
                  style={{ width: `${checklist.progressPercent}%` }}
                />
              </div>
            </section>

            {/* Checklist Items */}
            <section
              aria-label="Onboarding checklist items"
              className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-200"
            >
              {checklist.items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3.5">
                    {item.completed ? (
                      <span
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0F766E] text-white"
                        aria-label="Completed"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    ) : (
                      <span
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center text-slate-300"
                        aria-label="Pending"
                      >
                        <Circle className="h-5 w-5" aria-hidden="true" />
                      </span>
                    )}

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-900">
                          {item.title}
                        </h3>
                        <span className="text-xs text-slate-400">·</span>
                        <span
                          className={cn(
                            'text-xs font-medium',
                            item.completed
                              ? 'text-[#0F766E]'
                              : item.optional
                                ? 'text-slate-500'
                                : 'text-amber-700'
                          )}
                        >
                          {item.statusLabel}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="pl-9 sm:pl-0 shrink-0">
                    {item.completed ? (
                      <Link
                        to={item.route}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
                      >
                        {item.actionLabel}
                      </Link>
                    ) : (
                      <Button
                        asChild
                        size="sm"
                        variant={item.optional ? 'outline' : 'default'}
                      >
                        <Link to={item.route}>
                          {item.actionLabel}
                          <ArrowRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </section>

            {/* Footer Action Row */}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                {checklist.allRequiredComplete ? (
                  <>
                    <CheckCircle2
                      className="h-4 w-4 text-[#0F766E]"
                      aria-hidden="true"
                    />
                    Open client dashboard
                  </>
                ) : (
                  'Go to dashboard anyway'
                )}
              </Link>

              {!checklist.allRequiredComplete && nextIncompleteRequired && (
                <Button asChild>
                  <Link to={nextIncompleteRequired.route}>
                    Continue: {nextIncompleteRequired.title}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
