import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { CityStateCombobox } from '@/src/components/CityStateCombobox';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { formatTimeIST } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';
import {
  ApiError,
  BrandVoiceOption,
  BusinessIndustry,
  BusinessProfilePayload,
  clearBusinessProfileDraft,
  fetchBusinessProfile,
  saveBusinessProfile,
  saveBusinessProfileDraft,
} from '@/src/services/api';

const INDUSTRIES: BusinessIndustry[] = [
  'Real Estate',
  'Education',
  'Healthcare',
  'Retail',
  'Manufacturing',
  'Hospitality',
  'Services',
  'Other',
];

const BRAND_VOICE_OPTIONS: BrandVoiceOption[] = [
  'Friendly',
  'Professional',
  'Playful',
  'Premium',
  'Bold',
];

const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_ABOUT_CHARS = 300;
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

interface ProfileErrors {
  businessName?: string;
  industry?: string;
  cityAndState?: string;
  websiteUrl?: string;
  logo?: string;
  primaryColor?: string;
  secondaryColor?: string;
  brandVoices?: string;
  aboutBusiness?: string;
}

interface BusinessProfileFormProps {
  mode: 'onboarding' | 'settings';
  onBack: () => void;
  onSuccess: (savedProfile: BusinessProfilePayload) => void;
}

function formatFileSize(bytes: number | null): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function isValidOptionalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(withProtocol);
    return parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export function BusinessProfileForm({
  mode,
  onBack,
  onSuccess,
}: BusinessProfileFormProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [form, setForm] = useState<BusinessProfilePayload>({
    businessName: '',
    industry: '',
    cityAndState: '',
    websiteUrl: '',
    logoDataUrl: null,
    logoFileName: null,
    logoSizeBytes: null,
    primaryColor: '#0F766E',
    secondaryColor: '#F59E0B',
    brandVoices: [],
    aboutBusiness: '',
  });

  const [errors, setErrors] = useState<ProfileErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [autoSaveState, setAutoSaveState] = useState<
    'idle' | 'saving' | 'saved'
  >('idle');
  const [lastSavedTimeIST, setLastSavedTimeIST] = useState<string | null>(null);
  const hasHydratedRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadInitialProfile = useCallback(
    async (opts?: { simulateError?: boolean; simulateEmpty?: boolean }) => {
      setIsLoading(true);
      setLoadError(null);
      hasHydratedRef.current = false;
      try {
        const data = await fetchBusinessProfile({
          mode,
          simulateError: opts?.simulateError,
          simulateEmpty: opts?.simulateEmpty,
        });
        setForm(data);
        setErrors({});
        setTouched({});
        if (opts?.simulateEmpty) {
          clearBusinessProfileDraft();
          setAutoSaveState('idle');
          setLastSavedTimeIST(null);
        }
        hasHydratedRef.current = true;
      } catch (err) {
        if (err instanceof ApiError) {
          setLoadError(err.message);
        } else {
          setLoadError('Unable to load your business profile. Please retry.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [mode]
  );

  useEffect(() => {
    loadInitialProfile();
  }, [loadInitialProfile]);

  // Automatic progress save (debounced)
  useEffect(() => {
    if (!hasHydratedRef.current || isLoading) return;

    setAutoSaveState('saving');
    const timer = setTimeout(() => {
      saveBusinessProfileDraft(form);
      setAutoSaveState('saved');
      setLastSavedTimeIST(formatTimeIST(new Date()));
    }, 600);

    return () => clearTimeout(timer);
  }, [form, isLoading]);

  const validateField = (
    field: keyof ProfileErrors,
    nextForm: BusinessProfilePayload = form
  ): string | undefined => {
    switch (field) {
      case 'businessName':
        return nextForm.businessName.trim()
          ? undefined
          : 'Enter your business name.';
      case 'industry':
        return nextForm.industry ? undefined : 'Select an industry.';
      case 'cityAndState':
        return nextForm.cityAndState.trim()
          ? undefined
          : 'Select your city and state.';
      case 'websiteUrl':
        return isValidOptionalUrl(nextForm.websiteUrl)
          ? undefined
          : 'Enter a valid website URL, such as https://yourbusiness.in.';
      case 'primaryColor':
        return HEX_COLOR_REGEX.test(nextForm.primaryColor.trim())
          ? undefined
          : 'Enter a valid 6-digit hex colour (e.g. #0F766E).';
      case 'secondaryColor':
        return HEX_COLOR_REGEX.test(nextForm.secondaryColor.trim())
          ? undefined
          : 'Enter a valid 6-digit hex colour (e.g. #F59E0B).';
      case 'brandVoices':
        return nextForm.brandVoices.length > 0
          ? undefined
          : 'Select at least one brand voice.';
      case 'aboutBusiness':
        if (!nextForm.aboutBusiness.trim()) {
          return 'Write a short summary about your business.';
        }
        if (nextForm.aboutBusiness.length > MAX_ABOUT_CHARS) {
          return `Keep your description under ${MAX_ABOUT_CHARS} characters.`;
        }
        return undefined;
      default:
        return undefined;
    }
  };

  const updateField = <K extends keyof BusinessProfilePayload>(
    key: K,
    value: BusinessProfilePayload[K]
  ) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (submitError) setSubmitError(null);
      if (touched[key as string]) {
        const errorKey = key as keyof ProfileErrors;
        setErrors((errPrev) => ({
          ...errPrev,
          [errorKey]: validateField(errorKey, next),
        }));
      }
      return next;
    });
  };

  const handleToggleVoice = (voice: BrandVoiceOption) => {
    setTouched((prev) => ({ ...prev, brandVoices: true }));
    setForm((prev) => {
      const exists = prev.brandVoices.includes(voice);
      const nextVoices = exists
        ? prev.brandVoices.filter((v) => v !== voice)
        : [...prev.brandVoices, voice];
      const next = { ...prev, brandVoices: nextVoices };
      setErrors((errPrev) => ({
        ...errPrev,
        brandVoices: validateField('brandVoices', next),
      }));
      return next;
    });
  };

  const handleLogoSelected = (file: File | null) => {
    if (!file) return;

    const validTypes = ['image/png', 'image/jpeg'];
    const hasValidExt = /\.(png|jpe?g)$/i.test(file.name);
    if (!validTypes.includes(file.type) && !hasValidExt) {
      setErrors((prev) => ({
        ...prev,
        logo: 'Please upload a PNG or JPG image.',
      }));
      return;
    }

    if (file.size > MAX_LOGO_BYTES) {
      setErrors((prev) => ({
        ...prev,
        logo: 'Logo file must be 2 MB or smaller.',
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setErrors((prev) => ({ ...prev, logo: undefined }));
      setForm((prev) => ({
        ...prev,
        logoDataUrl: typeof reader.result === 'string' ? reader.result : null,
        logoFileName: file.name,
        logoSizeBytes: file.size,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setForm((prev) => ({
      ...prev,
      logoDataUrl: null,
      logoFileName: null,
      logoSizeBytes: null,
    }));
    setErrors((prev) => ({ ...prev, logo: undefined }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const nextErrors: ProfileErrors = {
      businessName: validateField('businessName'),
      industry: validateField('industry'),
      cityAndState: validateField('cityAndState'),
      websiteUrl: validateField('websiteUrl'),
      primaryColor: validateField('primaryColor'),
      secondaryColor: validateField('secondaryColor'),
      brandVoices: validateField('brandVoices'),
      aboutBusiness: validateField('aboutBusiness'),
      logo: errors.logo,
    };

    setTouched({
      businessName: true,
      industry: true,
      cityAndState: true,
      websiteUrl: true,
      primaryColor: true,
      secondaryColor: true,
      brandVoices: true,
      aboutBusiness: true,
    });
    setErrors(nextErrors);

    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) return;

    setIsSubmitting(true);
    try {
      const normalizedWebsite =
        form.websiteUrl.trim() && !/^https?:\/\//i.test(form.websiteUrl.trim())
          ? `https://${form.websiteUrl.trim()}`
          : form.websiteUrl.trim();

      const payload: BusinessProfilePayload = {
        ...form,
        businessName: form.businessName.trim(),
        websiteUrl: normalizedWebsite,
        aboutBusiness: form.aboutBusiness.trim(),
      };

      const result = await saveBusinessProfile(payload);
      setAutoSaveState('saved');
      setLastSavedTimeIST(formatTimeIST(result.savedAt));
      onSuccess(result.profile);
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Could not save your business profile. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const aboutLength = form.aboutBusiness.length;
  const isNearLimit = aboutLength >= 270;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
      {/* Top Progress Indicator (Onboarding) + Auto-Save Status */}
      {mode === 'onboarding' ? (
        <div className="mb-6 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#0F766E] tabular-nums">
              Step 1 of 4
            </span>
            <span className="text-slate-500 tabular-nums" aria-live="polite">
              {autoSaveState === 'saving'
                ? 'Saving progress...'
                : autoSaveState === 'saved' && lastSavedTimeIST
                  ? `Saved automatically at ${lastSavedTimeIST}`
                  : 'Progress saves automatically'}
            </span>
          </div>
          <div
            className="grid grid-cols-4 gap-1.5"
            role="progressbar"
            aria-valuenow={1}
            aria-valuemin={1}
            aria-valuemax={4}
            aria-label="Onboarding step 1 of 4"
          >
            <div className="h-1.5 rounded-full bg-[#0F766E]" />
            <div className="h-1.5 rounded-full bg-slate-200" />
            <div className="h-1.5 rounded-full bg-slate-200" />
            <div className="h-1.5 rounded-full bg-slate-200" />
          </div>
        </div>
      ) : (
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <span className="text-xs text-slate-500 tabular-nums" aria-live="polite">
            {autoSaveState === 'saving'
              ? 'Saving draft...'
              : autoSaveState === 'saved' && lastSavedTimeIST
                ? `Draft saved at ${lastSavedTimeIST}`
                : 'Changes save automatically as a draft'}
          </span>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Business profile
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Add your business details, logo, and brand style for your social
            media posts.
          </p>
        </div>

        {/* Standalone state helpers */}
        <div className="flex items-center gap-3 text-xs shrink-0">
          <button
            type="button"
            onClick={() => loadInitialProfile({ simulateEmpty: true })}
            disabled={isLoading || isSubmitting}
            className="font-medium text-slate-600 hover:text-slate-900 hover:underline whitespace-nowrap"
          >
            Reset form
          </button>
          <span className="text-slate-300" aria-hidden="true">
            |
          </span>
          <button
            type="button"
            onClick={() => loadInitialProfile({ simulateError: true })}
            disabled={isLoading || isSubmitting}
            className="font-medium text-slate-600 hover:text-slate-900 hover:underline whitespace-nowrap"
          >
            Test error
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div
          className="mt-8 space-y-5"
          aria-busy="true"
          aria-label="Loading business profile"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="h-10 rounded bg-slate-100 animate-pulse" />
            <div className="h-10 rounded bg-slate-100 animate-pulse" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="h-10 rounded bg-slate-100 animate-pulse" />
            <div className="h-10 rounded bg-slate-100 animate-pulse" />
          </div>
          <div className="h-24 rounded bg-slate-100 animate-pulse" />
          <div className="h-28 rounded bg-slate-100 animate-pulse" />
        </div>
      )}

      {/* Load Error State */}
      {!isLoading && loadError && (
        <Alert
          variant="destructive"
          className="mt-6 items-center justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
            <div>
              <AlertTitle>Could not load profile</AlertTitle>
              <AlertDescription className="mt-1">{loadError}</AlertDescription>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => loadInitialProfile()}
            className="shrink-0 bg-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </Button>
        </Alert>
      )}

      {/* Populated / Empty Form State */}
      {!isLoading && !loadError && (
        <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-6">
          {submitError && (
            <Alert variant="destructive" aria-live="polite">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
              <AlertDescription>{submitError}</AlertDescription>
            </Alert>
          )}

          {/* Business Name & Industry */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="bp-business-name">Business name</Label>
              <Input
                id="bp-business-name"
                name="businessName"
                placeholder="SpiceCraft Foods Pvt. Ltd."
                value={form.businessName}
                onChange={(e) => updateField('businessName', e.target.value)}
                onBlur={() => {
                  setTouched((p) => ({ ...p, businessName: true }));
                  setErrors((p) => ({
                    ...p,
                    businessName: validateField('businessName'),
                  }));
                }}
                hasError={Boolean(errors.businessName)}
                aria-describedby={
                  errors.businessName ? 'bp-business-name-error' : undefined
                }
                disabled={isSubmitting}
              />
              {errors.businessName && (
                <p
                  id="bp-business-name-error"
                  role="alert"
                  className="text-xs font-medium text-red-600"
                >
                  {errors.businessName}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bp-industry">Industry</Label>
              <select
                id="bp-industry"
                name="industry"
                value={form.industry}
                onChange={(e) =>
                  updateField(
                    'industry',
                    e.target.value as BusinessIndustry | ''
                  )
                }
                onBlur={() => {
                  setTouched((p) => ({ ...p, industry: true }));
                  setErrors((p) => ({
                    ...p,
                    industry: validateField('industry'),
                  }));
                }}
                aria-invalid={errors.industry ? 'true' : undefined}
                aria-describedby={
                  errors.industry ? 'bp-industry-error' : undefined
                }
                disabled={isSubmitting}
                className={cn(
                  'flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50',
                  form.industry ? 'text-slate-900' : 'text-slate-400',
                  errors.industry
                    ? 'border-red-500 focus-visible:ring-red-500/30'
                    : 'border-slate-300 focus-visible:border-[#0F766E] focus-visible:ring-[#0F766E]/20'
                )}
              >
                <option value="">Select industry</option>
                {INDUSTRIES.map((industry) => (
                  <option
                    key={industry}
                    value={industry}
                    className="text-slate-900"
                  >
                    {industry}
                  </option>
                ))}
              </select>
              {errors.industry && (
                <p
                  id="bp-industry-error"
                  role="alert"
                  className="text-xs font-medium text-red-600"
                >
                  {errors.industry}
                </p>
              )}
            </div>
          </div>

          {/* City & State (searchable dropdown) and Website URL */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="bp-city-state">City and state</Label>
              <CityStateCombobox
                id="bp-city-state"
                value={form.cityAndState}
                onChange={(val) => updateField('cityAndState', val)}
                onBlur={() => {
                  setTouched((p) => ({ ...p, cityAndState: true }));
                  setErrors((p) => ({
                    ...p,
                    cityAndState: validateField('cityAndState'),
                  }));
                }}
                hasError={Boolean(errors.cityAndState)}
                describedBy={
                  errors.cityAndState ? 'bp-city-state-error' : undefined
                }
                disabled={isSubmitting}
              />
              {errors.cityAndState && (
                <p
                  id="bp-city-state-error"
                  role="alert"
                  className="text-xs font-medium text-red-600"
                >
                  {errors.cityAndState}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bp-website">
                Website URL{' '}
                <span className="font-normal text-slate-500">(optional)</span>
              </Label>
              <Input
                id="bp-website"
                name="websiteUrl"
                type="url"
                placeholder="https://yourbusiness.in"
                value={form.websiteUrl}
                onChange={(e) => updateField('websiteUrl', e.target.value)}
                onBlur={() => {
                  setTouched((p) => ({ ...p, websiteUrl: true }));
                  setErrors((p) => ({
                    ...p,
                    websiteUrl: validateField('websiteUrl'),
                  }));
                }}
                hasError={Boolean(errors.websiteUrl)}
                aria-describedby={
                  errors.websiteUrl ? 'bp-website-error' : undefined
                }
                disabled={isSubmitting}
              />
              {errors.websiteUrl && (
                <p
                  id="bp-website-error"
                  role="alert"
                  className="text-xs font-medium text-red-600"
                >
                  {errors.websiteUrl}
                </p>
              )}
            </div>
          </div>

          {/* Logo Upload */}
          <div className="space-y-2">
            <Label htmlFor="bp-logo-input">Business logo</Label>
            <div className="flex flex-col gap-4 rounded-md border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-white">
                  {form.logoDataUrl ? (
                    <img
                      src={form.logoDataUrl}
                      alt="Uploaded business logo preview"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain p-1"
                    />
                  ) : (
                    <ImageIcon
                      className="h-6 w-6 text-slate-400"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <div className="min-w-0">
                  {form.logoFileName ? (
                    <>
                      <p className="truncate text-sm font-medium text-slate-900">
                        {form.logoFileName}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {formatFileSize(form.logoSizeBytes)} · Ready for posts
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-slate-800">
                        Upload your business logo
                      </p>
                      <p className="text-xs text-slate-500">
                        PNG or JPG, maximum file size 2 MB.
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <input
                  ref={fileInputRef}
                  id="bp-logo-input"
                  type="file"
                  accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    handleLogoSelected(file);
                  }}
                  disabled={isSubmitting}
                  className="sr-only"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isSubmitting}
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  {form.logoDataUrl ? 'Replace' : 'Upload logo'}
                </Button>
                {form.logoDataUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveLogo}
                    disabled={isSubmitting}
                    aria-label="Remove logo"
                    className="text-slate-600 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </Button>
                )}
              </div>
            </div>
            {errors.logo && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {errors.logo}
              </p>
            )}
          </div>

          {/* Brand Colours (Two Colour Pickers) */}
          <div className="space-y-2">
            <Label>Brand colours</Label>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <span className="text-xs text-slate-600">Primary colour</span>
                <div className="flex items-center gap-2.5">
                  <input
                    type="color"
                    aria-label="Pick primary brand colour"
                    value={
                      HEX_COLOR_REGEX.test(form.primaryColor)
                        ? form.primaryColor
                        : '#0F766E'
                    }
                    onChange={(e) =>
                      updateField('primaryColor', e.target.value.toUpperCase())
                    }
                    disabled={isSubmitting}
                    className="h-10 w-12 shrink-0 cursor-pointer rounded border border-slate-300 bg-white p-1"
                  />
                  <Input
                    aria-label="Primary brand colour hex code"
                    value={form.primaryColor}
                    onChange={(e) =>
                      updateField('primaryColor', e.target.value.toUpperCase())
                    }
                    onBlur={() => {
                      setTouched((p) => ({ ...p, primaryColor: true }));
                      setErrors((p) => ({
                        ...p,
                        primaryColor: validateField('primaryColor'),
                      }));
                    }}
                    maxLength={7}
                    hasError={Boolean(errors.primaryColor)}
                    disabled={isSubmitting}
                    className="font-mono tabular-nums"
                  />
                </div>
                {errors.primaryColor && (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {errors.primaryColor}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <span className="text-xs text-slate-600">Secondary colour</span>
                <div className="flex items-center gap-2.5">
                  <input
                    type="color"
                    aria-label="Pick secondary brand colour"
                    value={
                      HEX_COLOR_REGEX.test(form.secondaryColor)
                        ? form.secondaryColor
                        : '#F59E0B'
                    }
                    onChange={(e) =>
                      updateField('secondaryColor', e.target.value.toUpperCase())
                    }
                    disabled={isSubmitting}
                    className="h-10 w-12 shrink-0 cursor-pointer rounded border border-slate-300 bg-white p-1"
                  />
                  <Input
                    aria-label="Secondary brand colour hex code"
                    value={form.secondaryColor}
                    onChange={(e) =>
                      updateField('secondaryColor', e.target.value.toUpperCase())
                    }
                    onBlur={() => {
                      setTouched((p) => ({ ...p, secondaryColor: true }));
                      setErrors((p) => ({
                        ...p,
                        secondaryColor: validateField('secondaryColor'),
                      }));
                    }}
                    maxLength={7}
                    hasError={Boolean(errors.secondaryColor)}
                    disabled={isSubmitting}
                    className="font-mono tabular-nums"
                  />
                </div>
                {errors.secondaryColor && (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {errors.secondaryColor}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Brand Voice Chips */}
          <div className="space-y-2">
            <div>
              <Label>Brand voice</Label>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose one or more tones for your captions and posts.
              </p>
            </div>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Brand voice options"
            >
              {BRAND_VOICE_OPTIONS.map((voice) => {
                const selected = form.brandVoices.includes(voice);
                return (
                  <button
                    key={voice}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleToggleVoice(voice)}
                    disabled={isSubmitting}
                    className={cn(
                      'inline-flex h-9 items-center rounded-md border px-3.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-1',
                      selected
                        ? 'border-[#0F766E] bg-[#0F766E] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-400'
                    )}
                  >
                    {voice}
                  </button>
                );
              })}
            </div>
            {errors.brandVoices && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {errors.brandVoices}
              </p>
            )}
          </div>

          {/* About the Business Textarea with 300-char Counter */}
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-4">
              <Label htmlFor="bp-about">About the business</Label>
              <span
                className={cn(
                  'text-xs tabular-nums',
                  aboutLength >= MAX_ABOUT_CHARS
                    ? 'font-medium text-red-600'
                    : isNearLimit
                      ? 'font-medium text-amber-700'
                      : 'text-slate-500'
                )}
              >
                {aboutLength} / {MAX_ABOUT_CHARS}
              </span>
            </div>
            <textarea
              id="bp-about"
              name="aboutBusiness"
              rows={4}
              maxLength={MAX_ABOUT_CHARS}
              placeholder="Briefly describe what you sell and who your customers are."
              value={form.aboutBusiness}
              onChange={(e) => updateField('aboutBusiness', e.target.value)}
              onBlur={() => {
                setTouched((p) => ({ ...p, aboutBusiness: true }));
                setErrors((p) => ({
                  ...p,
                  aboutBusiness: validateField('aboutBusiness'),
                }));
              }}
              aria-invalid={errors.aboutBusiness ? 'true' : undefined}
              aria-describedby={
                errors.aboutBusiness ? 'bp-about-error' : undefined
              }
              disabled={isSubmitting}
              className={cn(
                'flex w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50',
                errors.aboutBusiness
                  ? 'border-red-500 focus-visible:ring-red-500/30'
                  : 'border-slate-300 focus-visible:border-[#0F766E] focus-visible:ring-[#0F766E]/20'
              )}
            />
            {errors.aboutBusiness && (
              <p
                id="bp-about-error"
                role="alert"
                className="text-xs font-medium text-red-600"
              >
                {errors.aboutBusiness}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={onBack}
              disabled={isSubmitting}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Button>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                <>
                  Save and continue
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
