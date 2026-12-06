import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Loader2, LogOut } from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { formatINR } from '@/src/lib/format';
import {
  ApiError,
  clearAuthSession,
  getAuthSession,
  saveBusinessProfile,
} from '@/src/services/api';

const BUDGET_OPTIONS = [15000, 35000, 75000, 100000];
const INDUSTRY_OPTIONS = [
  'Food & Beverage',
  'Retail & D2C',
  'Healthcare & Clinics',
  'Manufacturing & B2B',
  'Education & Training',
  'Professional Services',
];

export function BusinessProfileOnboardingPage() {
  const navigate = useNavigate();
  const session = getAuthSession();

  const [isInitializing, setIsInitializing] = useState(true);
  const [businessName, setBusinessName] = useState('');
  const [industry, setIndustry] = useState(INDUSTRY_OPTIONS[0]);
  const [city, setCity] = useState('');
  const [gstin, setGstin] = useState('');
  const [websiteOrHandle, setWebsiteOrHandle] = useState('');
  const [monthlyBudgetINR, setMonthlyBudgetINR] = useState<number>(35000);

  const [cityError, setCityError] = useState<string | undefined>();
  const [businessError, setBusinessError] = useState<string | undefined>();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!session) {
      navigate('/signup', { replace: true });
      return;
    }
    setBusinessName(session.user.businessName);
    const timer = setTimeout(() => setIsInitializing(false), 300);
    return () => clearTimeout(timer);
  }, [session, navigate]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    let hasError = false;
    if (!businessName.trim()) {
      setBusinessError('Enter your business name.');
      hasError = true;
    } else {
      setBusinessError(undefined);
    }

    if (!city.trim()) {
      setCityError('Enter your primary city.');
      hasError = true;
    } else {
      setCityError(undefined);
    }

    if (hasError) return;

    setIsSubmitting(true);
    try {
      await saveBusinessProfile({
        businessName,
        industry,
        city,
        gstin: gstin.trim() || undefined,
        monthlyBudgetINR,
        websiteOrHandle: websiteOrHandle.trim() || undefined,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError('Could not save business profile. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login', { replace: true });
  };

  if (!session) return null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <BrandMark variant="dark" size="sm" />
          <span className="hidden sm:inline text-sm text-slate-500">
            Step 1 of 3 · Business profile
          </span>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Log out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
          <p className="text-xs font-medium text-[#0F766E]">
            Welcome, {session.user.name}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Complete your business profile
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Share a few details so our team can tailor your monthly content calendar.
          </p>

          {isInitializing ? (
            <div className="mt-6 space-y-4" aria-busy="true">
              <div className="h-10 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-10 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-10 w-full animate-pulse rounded bg-slate-100" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              {serverError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="onb-business">Business name</Label>
                  <Input
                    id="onb-business"
                    value={businessName}
                    onChange={(e) => {
                      setBusinessName(e.target.value);
                      if (businessError) setBusinessError(undefined);
                    }}
                    hasError={Boolean(businessError)}
                    disabled={isSubmitting}
                  />
                  {businessError && (
                    <p role="alert" className="text-xs font-medium text-red-600">
                      {businessError}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="onb-industry">Industry</Label>
                  <select
                    id="onb-industry"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    disabled={isSubmitting}
                    className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/20 focus-visible:border-[#0F766E]"
                  >
                    {INDUSTRY_OPTIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="onb-city">City</Label>
                  <Input
                    id="onb-city"
                    placeholder="Kochi, Kerala"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      if (cityError) setCityError(undefined);
                    }}
                    hasError={Boolean(cityError)}
                    disabled={isSubmitting}
                  />
                  {cityError && (
                    <p role="alert" className="text-xs font-medium text-red-600">
                      {cityError}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="onb-gstin">GSTIN (optional)</Label>
                  <Input
                    id="onb-gstin"
                    placeholder="29ABCDE1234F1Z5"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    maxLength={15}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="onb-handle">Website or Instagram handle (optional)</Label>
                <Input
                  id="onb-handle"
                  placeholder="https://yourbusiness.in or @yourhandle"
                  value={websiteOrHandle}
                  onChange={(e) => setWebsiteOrHandle(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label>Monthly ad budget (INR)</Label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {BUDGET_OPTIONS.map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => setMonthlyBudgetINR(amount)}
                      disabled={isSubmitting}
                      className={`h-10 rounded-md border px-3 text-sm font-medium tabular-nums transition-colors ${
                        monthlyBudgetINR === amount
                          ? 'border-[#0F766E] bg-[#0F766E] text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {formatINR(amount)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => navigate('/dashboard')}
                  disabled={isSubmitting}
                >
                  Skip for now
                </Button>

                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Saving profile...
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
      </main>
    </div>
  );
}
