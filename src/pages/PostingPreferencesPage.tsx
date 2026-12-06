import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  LogOut,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Checkbox } from '@/src/components/ui/checkbox';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { formatTimeIST } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';
import {
  ApiError,
  clearAuthSession,
  ContentLanguage,
  DayOfWeek,
  fetchPostingPreferences,
  getAuthSession,
  PostingPreferencesPayload,
  savePostingPreferences,
} from '@/src/services/api';

type ScenarioMode = 'default' | 'empty' | 'error';

const DAYS_OF_WEEK: { id: DayOfWeek; short: string }[] = [
  { id: 'Monday', short: 'Mon' },
  { id: 'Tuesday', short: 'Tue' },
  { id: 'Wednesday', short: 'Wed' },
  { id: 'Thursday', short: 'Thu' },
  { id: 'Friday', short: 'Fri' },
  { id: 'Saturday', short: 'Sat' },
  { id: 'Sunday', short: 'Sun' },
];

const LANGUAGE_OPTIONS: ContentLanguage[] = [
  'English',
  'Hindi',
  'Gujarati',
  'Marathi',
  'Other',
];

const SUGGESTED_TIMES = ['09:30', '12:30', '16:00', '18:30', '20:00', '10:00'];

function formatSlot12hIST(time24: string): string {
  const [hourStr, minStr] = time24.split(':');
  const hour = Number(hourStr);
  const minute = Number(minStr);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return time24;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${String(hour12).padStart(2, '0')}:${String(minute).padStart(
    2,
    '0'
  )} ${suffix} IST`;
}

interface PreferenceErrors {
  daysOfWeek?: string;
  postingTimes?: string;
  languages?: string;
  otherLanguage?: string;
  postsPerWeek?: string;
}

export function PostingPreferencesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const session = getAuthSession();
  const isSettingsMode = location.pathname.startsWith('/settings');

  const [scenario, setScenario] = useState<ScenarioMode>('default');
  const [prefs, setPrefs] = useState<PostingPreferencesPayload>({
    daysOfWeek: ['Monday', 'Wednesday', 'Friday', 'Saturday'],
    postingTimes: ['10:00', '18:30'],
    languages: ['English', 'Hindi'],
    otherLanguage: '',
    postsPerWeek: 4,
    autoApprove: false,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedTimeIST, setSavedTimeIST] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [errors, setErrors] = useState<PreferenceErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);

  const loadPreferences = useCallback(async (mode: ScenarioMode) => {
    setIsLoading(true);
    setLoadError(null);
    setSaveError(null);
    setSavedTimeIST(null);
    setErrors({});
    setSubmittedOnce(false);
    try {
      const data = await fetchPostingPreferences({ scenario: mode });
      setPrefs(data);
    } catch (err) {
      if (err instanceof ApiError) {
        setLoadError(err.message);
      } else {
        setLoadError('Unable to load posting preferences. Please retry.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPreferences(scenario);
  }, [loadPreferences, scenario]);

  const validateAll = (current: PostingPreferencesPayload): PreferenceErrors => {
    const next: PreferenceErrors = {};
    if (current.daysOfWeek.length === 0) {
      next.daysOfWeek = 'Select at least one day of the week.';
    }
    if (current.postingTimes.length === 0) {
      next.postingTimes = 'Add at least one preferred posting time.';
    }
    if (current.languages.length === 0) {
      next.languages = 'Select at least one language.';
    }
    if (
      current.languages.includes('Other') &&
      !current.otherLanguage.trim()
    ) {
      next.otherLanguage = 'Enter the name of the other language.';
    }
    if (current.postsPerWeek < 1 || current.postsPerWeek > 14) {
      next.postsPerWeek = 'Choose between 1 and 14 posts per week.';
    }
    return next;
  };

  const updatePrefs = (
    updater: (prev: PostingPreferencesPayload) => PostingPreferencesPayload
  ) => {
    setSavedTimeIST(null);
    setSaveError(null);
    setPrefs((prev) => {
      const next = updater(prev);
      if (submittedOnce) {
        setErrors(validateAll(next));
      }
      return next;
    });
  };

  const toggleDay = (day: DayOfWeek) => {
    updatePrefs((prev) => {
      const exists = prev.daysOfWeek.includes(day);
      const updatedDays = exists
        ? prev.daysOfWeek.filter((d) => d !== day)
        : DAYS_OF_WEEK.map((d) => d.id).filter(
            (d) => d === day || prev.daysOfWeek.includes(d)
          );
      return { ...prev, daysOfWeek: updatedDays };
    });
  };

  const toggleLanguage = (language: ContentLanguage) => {
    updatePrefs((prev) => {
      const exists = prev.languages.includes(language);
      const updated = exists
        ? prev.languages.filter((l) => l !== language)
        : [...prev.languages, language];
      return {
        ...prev,
        languages: updated,
        otherLanguage:
          language === 'Other' && exists ? '' : prev.otherLanguage,
      };
    });
  };

  const handleAddTimeSlot = () => {
    updatePrefs((prev) => {
      if (prev.postingTimes.length >= 6) return prev;
      const nextCandidate =
        SUGGESTED_TIMES.find((t) => !prev.postingTimes.includes(t)) ?? '14:00';
      return {
        ...prev,
        postingTimes: [...prev.postingTimes, nextCandidate],
      };
    });
  };

  const handleUpdateTimeSlot = (index: number, value: string) => {
    if (!value) return;
    updatePrefs((prev) => {
      const nextTimes = [...prev.postingTimes];
      nextTimes[index] = value;
      return { ...prev, postingTimes: nextTimes };
    });
  };

  const handleRemoveTimeSlot = (index: number) => {
    updatePrefs((prev) => ({
      ...prev,
      postingTimes: prev.postingTimes.filter((_, idx) => idx !== index),
    }));
  };

  const handleStepPosts = (delta: number) => {
    updatePrefs((prev) => {
      const clamped = Math.min(14, Math.max(1, prev.postsPerWeek + delta));
      return { ...prev, postsPerWeek: clamped };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedOnce(true);
    setSaveError(null);
    setSavedTimeIST(null);

    const validationErrors = validateAll(prefs);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSaving(true);
    try {
      const result = await savePostingPreferences(prefs);
      setSavedTimeIST(formatTimeIST(result.savedAt));
    } catch (err) {
      if (err instanceof ApiError) {
        setSaveError(err.message);
      } else {
        setSaveError('Could not save your preferences. Please try again.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login', { replace: true });
  };

  const summaryDaysLabel = useMemo(() => {
    if (prefs.daysOfWeek.length === 0) return 'No days selected';
    if (prefs.daysOfWeek.length === 7) return 'Every day (Mon–Sun)';
    return DAYS_OF_WEEK.filter((d) => prefs.daysOfWeek.includes(d.id))
      .map((d) => d.short)
      .join(', ');
  }, [prefs.daysOfWeek]);

  const summaryLanguagesList = useMemo(() => {
    if (prefs.languages.length === 0) return ['No languages selected'];
    return prefs.languages.map((lang) =>
      lang === 'Other' && prefs.otherLanguage.trim()
        ? prefs.otherLanguage.trim()
        : lang
    );
  }, [prefs.languages, prefs.otherLanguage]);

  const estimatedMonthlyPosts = prefs.postsPerWeek * 4;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <BrandMark variant="dark" size="sm" />

          {isSettingsMode ? (
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
              <Link
                to="/dashboard"
                className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
              >
                Dashboard
              </Link>
              <Link
                to="/settings/business-profile"
                className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
              >
                Business profile
              </Link>
              <Link
                to="/settings/posting-preferences"
                className="text-slate-900 hover:text-[#0F766E] whitespace-nowrap shrink-0"
              >
                Posting preferences
              </Link>
              <Link
                to="/subscription"
                className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
              >
                Subscription
              </Link>
            </nav>
          ) : (
            <span className="hidden sm:inline text-sm text-slate-600 tabular-nums">
              Onboarding · Step 4 of 4
            </span>
          )}

          <div className="flex items-center gap-3 shrink-0">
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
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        {/* Progress Header & Preview Switcher */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {!isSettingsMode && (
              <p className="text-xs font-semibold text-[#0F766E] tabular-nums">
                Step 4 of 4
              </p>
            )}
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Posting preferences
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Choose when GrowthNest schedules your posts, which languages we
              write in, and how posts are approved.
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-xs shrink-0">
            <span className="text-slate-500 mr-1">Preview:</span>
            {(
              [
                { id: 'default', label: 'Default' },
                { id: 'empty', label: 'Empty' },
                { id: 'error', label: 'Error' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setScenario(item.id)}
                className={cn(
                  'rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                  scenario === item.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {!isSettingsMode && (
          <div
            className="grid grid-cols-4 gap-1.5"
            role="progressbar"
            aria-valuenow={4}
            aria-valuemin={1}
            aria-valuemax={4}
            aria-label="Onboarding step 4 of 4"
          >
            <div className="h-1.5 rounded-full bg-[#0F766E]" />
            <div className="h-1.5 rounded-full bg-[#0F766E]" />
            <div className="h-1.5 rounded-full bg-[#0F766E]" />
            <div className="h-1.5 rounded-full bg-[#0F766E]" />
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            aria-busy="true"
            aria-label="Loading posting preferences"
          >
            <div className="lg:col-span-7 rounded-lg border border-slate-200 bg-white p-6 space-y-5">
              <div className="h-24 rounded bg-slate-100 animate-pulse" />
              <div className="h-28 rounded bg-slate-100 animate-pulse" />
              <div className="h-24 rounded bg-slate-100 animate-pulse" />
            </div>
            <div className="lg:col-span-5 rounded-lg border border-slate-200 bg-white p-6 space-y-4 h-72">
              <div className="h-5 w-36 rounded bg-slate-200 animate-pulse" />
              <div className="h-4 w-full rounded bg-slate-100 animate-pulse" />
              <div className="h-4 w-3/4 rounded bg-slate-100 animate-pulse" />
              <div className="h-4 w-2/3 rounded bg-slate-100 animate-pulse" />
            </div>
          </div>
        )}

        {/* Load Error State */}
        {!isLoading && loadError && (
          <Alert variant="destructive" className="items-center justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
              <div>
                <AlertTitle>Could not load preferences</AlertTitle>
                <AlertDescription className="mt-1">{loadError}</AlertDescription>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setScenario('default');
                loadPreferences('default');
              }}
              className="shrink-0 bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </Alert>
        )}

        {/* Main 2-Column Layout: Form on Left + Live Summary Card on Right */}
        {!isLoading && !loadError && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Left Column: Preferences Form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="lg:col-span-7 rounded-lg border border-slate-200 bg-white p-6 sm:p-8 space-y-7"
            >
              {saveError && (
                <Alert variant="destructive" aria-live="polite">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                  <AlertDescription>{saveError}</AlertDescription>
                </Alert>
              )}

              {savedTimeIST && (
                <Alert
                  variant="success"
                  className="items-center justify-between gap-4"
                  aria-live="polite"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
                    <AlertDescription>
                      Posting preferences saved at{' '}
                      <span className="tabular-nums font-medium">
                        {savedTimeIST}
                      </span>
                      .
                    </AlertDescription>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!isSettingsMode && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => navigate('/onboarding/checklist')}
                        className="bg-white"
                      >
                        View checklist
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => navigate('/dashboard')}
                    >
                      Go to dashboard
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </Alert>
              )}

              {/* 1. Days of the week */}
              <fieldset className="space-y-3">
                <div>
                  <legend className="text-sm font-semibold text-slate-900">
                    Days of the week
                  </legend>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pick the days your business wants posts published.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {DAYS_OF_WEEK.map((day) => {
                    const checked = prefs.daysOfWeek.includes(day.id);
                    const checkboxId = `day-${day.id.toLowerCase()}`;
                    return (
                      <label
                        key={day.id}
                        htmlFor={checkboxId}
                        className={cn(
                          'flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2.5 text-sm transition-colors',
                          checked
                            ? 'border-[#0F766E] bg-teal-50/60 text-slate-900 font-medium'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        )}
                      >
                        <Checkbox
                          id={checkboxId}
                          checked={checked}
                          onCheckedChange={() => toggleDay(day.id)}
                          disabled={isSaving}
                        />
                        <span>{day.id}</span>
                      </label>
                    );
                  })}
                </div>
                {errors.daysOfWeek && (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {errors.daysOfWeek}
                  </p>
                )}
              </fieldset>

              {/* 2. Preferred posting times */}
              <div className="space-y-3 border-t border-slate-200 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Label>Preferred posting times (IST)</Label>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Times are scheduled in Asia/Kolkata timezone.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddTimeSlot}
                    disabled={isSaving || prefs.postingTimes.length >= 6}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add time slot
                  </Button>
                </div>

                {prefs.postingTimes.length === 0 ? (
                  <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center space-y-2">
                    <p className="text-sm text-slate-600">
                      No posting times added yet.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddTimeSlot}
                      disabled={isSaving}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add first time slot
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {prefs.postingTimes.map((slot, index) => (
                      <div
                        key={`${index}-${slot}`}
                        className="flex items-center gap-3"
                      >
                        <div className="flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-1.5">
                          <input
                            type="time"
                            aria-label={`Preferred posting time ${index + 1}`}
                            value={slot}
                            onChange={(e) =>
                              handleUpdateTimeSlot(index, e.target.value)
                            }
                            disabled={isSaving}
                            className="bg-transparent text-sm text-slate-900 tabular-nums focus:outline-none"
                          />
                          <span className="text-xs font-medium text-slate-500">
                            IST
                          </span>
                        </div>
                        <span className="text-xs text-slate-500 tabular-nums hidden sm:inline">
                          {formatSlot12hIST(slot)}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveTimeSlot(index)}
                          disabled={isSaving}
                          aria-label={`Remove time slot ${formatSlot12hIST(slot)}`}
                          className="ml-auto text-slate-500 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {errors.postingTimes && (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {errors.postingTimes}
                  </p>
                )}
              </div>

              {/* 3. Languages */}
              <fieldset className="space-y-3 border-t border-slate-200 pt-6">
                <div>
                  <legend className="text-sm font-semibold text-slate-900">
                    Languages
                  </legend>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select one or more languages for your post captions and
                    graphics.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {LANGUAGE_OPTIONS.map((lang) => {
                    const checked = prefs.languages.includes(lang);
                    const id = `lang-${lang.toLowerCase()}`;
                    return (
                      <label
                        key={lang}
                        htmlFor={id}
                        className={cn(
                          'flex cursor-pointer items-center gap-2 rounded-md border px-3.5 py-2 text-sm transition-colors whitespace-nowrap',
                          checked
                            ? 'border-[#0F766E] bg-teal-50/60 text-slate-900 font-medium'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        )}
                      >
                        <Checkbox
                          id={id}
                          checked={checked}
                          onCheckedChange={() => toggleLanguage(lang)}
                          disabled={isSaving}
                        />
                        <span>{lang}</span>
                      </label>
                    );
                  })}
                </div>

                {prefs.languages.includes('Other') && (
                  <div className="pt-1 max-w-sm space-y-1.5">
                    <Label htmlFor="other-language-input">
                      Specify other language
                    </Label>
                    <Input
                      id="other-language-input"
                      placeholder="For example: Tamil, Kannada, Malayalam"
                      value={prefs.otherLanguage}
                      onChange={(e) =>
                        updatePrefs((prev) => ({
                          ...prev,
                          otherLanguage: e.target.value,
                        }))
                      }
                      hasError={Boolean(errors.otherLanguage)}
                      disabled={isSaving}
                    />
                    {errors.otherLanguage && (
                      <p
                        role="alert"
                        className="text-xs font-medium text-red-600"
                      >
                        {errors.otherLanguage}
                      </p>
                    )}
                  </div>
                )}

                {errors.languages && (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {errors.languages}
                  </p>
                )}
              </fieldset>

              {/* 4. Posts per week (stepper 1 to 14) */}
              <div className="space-y-3 border-t border-slate-200 pt-6">
                <div>
                  <Label htmlFor="posts-per-week-input">Posts per week</Label>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Choose between 1 and 14 posts each week.
                  </p>
                </div>

                <div className="inline-flex items-center rounded-md border border-slate-300 bg-white">
                  <button
                    type="button"
                    onClick={() => handleStepPosts(-1)}
                    disabled={isSaving || prefs.postsPerWeek <= 1}
                    aria-label="Decrease posts per week"
                    className="inline-flex h-10 w-10 items-center justify-center border-r border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <input
                    id="posts-per-week-input"
                    type="number"
                    min={1}
                    max={14}
                    value={prefs.postsPerWeek}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isNaN(val)) return;
                      updatePrefs((prev) => ({
                        ...prev,
                        postsPerWeek: Math.min(14, Math.max(1, Math.round(val))),
                      }));
                    }}
                    disabled={isSaving}
                    className="h-10 w-16 bg-transparent text-center text-sm font-semibold text-slate-900 tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleStepPosts(1)}
                    disabled={isSaving || prefs.postsPerWeek >= 14}
                    aria-label="Increase posts per week"
                    className="inline-flex h-10 w-10 items-center justify-center border-l border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {errors.postsPerWeek && (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {errors.postsPerWeek}
                  </p>
                )}
              </div>

              {/* 5. Auto-approve toggle with warning */}
              <div className="space-y-3 border-t border-slate-200 pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Label
                      htmlFor="auto-approve-toggle"
                      className="cursor-pointer"
                    >
                      Auto-approve posts
                    </Label>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Let GrowthNest publish scheduled posts automatically on
                      your chosen days.
                    </p>
                  </div>

                  <button
                    id="auto-approve-toggle"
                    type="button"
                    role="switch"
                    aria-checked={prefs.autoApprove}
                    disabled={isSaving}
                    onClick={() =>
                      updatePrefs((prev) => ({
                        ...prev,
                        autoApprove: !prev.autoApprove,
                      }))
                    }
                    className={cn(
                      'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2',
                      prefs.autoApprove
                        ? 'border-[#0F766E] bg-[#0F766E]'
                        : 'border-slate-300 bg-slate-200'
                    )}
                  >
                    <span
                      className={cn(
                        'inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-150',
                        prefs.autoApprove ? 'translate-x-6' : 'translate-x-1'
                      )}
                    />
                  </button>
                </div>

                {prefs.autoApprove ? (
                  <Alert variant="warning" aria-live="polite">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                    <AlertDescription className="font-medium">
                      Posts will publish without your approval.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <p className="text-xs text-slate-600">
                    Off by default. Turning this on means{' '}
                    <span className="font-medium text-slate-800">
                      posts will publish without your approval
                    </span>
                    .
                  </p>
                )}
              </div>

              {/* Footer Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    navigate(
                      isSettingsMode ? '/dashboard' : '/onboarding/whatsapp'
                    )
                  }
                  disabled={isSaving}
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </Button>

                <Button type="submit" disabled={isSaving}>
                  {isSaving ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      Saving preferences...
                    </>
                  ) : (
                    'Save preferences'
                  )}
                </Button>
              </div>
            </form>

            {/* Right Column: Live Summary Card */}
            <aside
              aria-label="Live schedule summary"
              className="lg:col-span-5 lg:sticky lg:top-6 rounded-lg border border-slate-200 bg-white p-6 space-y-5"
            >
              <div className="border-b border-slate-200 pb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Schedule summary
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Updates live as you change your settings.
                </p>
              </div>

              <dl className="space-y-4 text-sm">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-slate-500">Weekly volume</dt>
                  <dd className="font-semibold text-slate-900 tabular-nums text-right">
                    {prefs.postsPerWeek}{' '}
                    {prefs.postsPerWeek === 1 ? 'post' : 'posts'} / week
                    <span className="block text-xs font-normal text-slate-500">
                      ~{estimatedMonthlyPosts} posts per month
                    </span>
                  </dd>
                </div>

                <div className="border-t border-slate-100 pt-3 flex items-baseline justify-between gap-4">
                  <dt className="text-slate-500 shrink-0">Active days</dt>
                  <dd
                    className={cn(
                      'text-right font-medium',
                      prefs.daysOfWeek.length === 0
                        ? 'text-red-600'
                        : 'text-slate-900'
                    )}
                  >
                    {summaryDaysLabel}
                  </dd>
                </div>

                <div className="border-t border-slate-100 pt-3 flex items-start justify-between gap-4">
                  <dt className="text-slate-500 shrink-0">Time slots</dt>
                  <dd className="text-right space-y-1 tabular-nums">
                    {prefs.postingTimes.length === 0 ? (
                      <span className="font-medium text-red-600">
                        None added
                      </span>
                    ) : (
                      prefs.postingTimes.map((slot, i) => (
                        <div
                          key={`${i}-${slot}`}
                          className="font-medium text-slate-900"
                        >
                          {formatSlot12hIST(slot)}
                        </div>
                      ))
                    )}
                  </dd>
                </div>

                <div className="border-t border-slate-100 pt-3 flex items-baseline justify-between gap-4">
                  <dt className="text-slate-500 shrink-0">Languages</dt>
                  <dd
                    className={cn(
                      'text-right font-medium',
                      prefs.languages.length === 0
                        ? 'text-red-600'
                        : 'text-slate-900'
                    )}
                  >
                    {summaryLanguagesList.join(', ')}
                  </dd>
                </div>

                <div className="border-t border-slate-100 pt-3 flex items-start justify-between gap-4">
                  <dt className="text-slate-500 shrink-0">Approval</dt>
                  <dd className="text-right">
                    {prefs.autoApprove ? (
                      <span className="font-medium text-amber-800">
                        Auto-approve on
                        <span className="block text-xs font-normal text-amber-700 mt-0.5">
                          Posts will publish without your approval
                        </span>
                      </span>
                    ) : (
                      <span className="font-medium text-[#0F766E]">
                        Review required
                        <span className="block text-xs font-normal text-slate-500 mt-0.5">
                          You approve each post first
                        </span>
                      </span>
                    )}
                  </dd>
                </div>
              </dl>

              {!isSettingsMode && (
                <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-xs text-slate-500">
                  <span>Timezone: Asia/Kolkata</span>
                  <Link
                    to="/onboarding/checklist"
                    className="font-medium text-[#0F766E] hover:underline"
                  >
                    View setup checklist
                  </Link>
                </div>
              )}
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
