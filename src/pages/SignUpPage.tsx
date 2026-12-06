import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, X } from 'lucide-react';
import { AuthSplitLayout } from '@/src/components/AuthSplitLayout';
import { Alert, AlertDescription } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Checkbox } from '@/src/components/ui/checkbox';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { formatINR } from '@/src/lib/format';
import { ApiError, registerAccount } from '@/src/services/api';

type SignUpPlanId = 'starter' | 'professional' | 'enterprise';
type SignUpBilling = 'monthly' | 'quarterly';

const SIGNUP_PLANS: Record<
  SignUpPlanId,
  { name: string; monthlyPriceInr: number; setupFeeInr: number }
> = {
  starter: { name: 'Starter', monthlyPriceInr: 7500, setupFeeInr: 2500 },
  professional: {
    name: 'Professional',
    monthlyPriceInr: 15000,
    setupFeeInr: 5000,
  },
  enterprise: { name: 'Enterprise', monthlyPriceInr: 30000, setupFeeInr: 10000 },
};

function parsePlanParam(value: string | null): SignUpPlanId | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (
    normalized === 'starter' ||
    normalized === 'professional' ||
    normalized === 'enterprise'
  ) {
    return normalized;
  }
  return null;
}

function parseBillingParam(value: string | null): SignUpBilling {
  return value?.trim().toLowerCase() === 'quarterly' ? 'quarterly' : 'monthly';
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

interface SignUpErrors {
  name?: string;
  email?: string;
  mobileNumber?: string;
  businessName?: string;
  password?: string;
  confirmPassword?: string;
  acceptedTerms?: string;
}

type TouchedFields = {
  [K in keyof SignUpErrors]?: boolean;
};

interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  hint: string;
  barColor: string;
  textColor: string;
}

function evaluatePasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return {
      score: 0,
      label: '',
      hint: 'Use at least 8 characters with letters, a number, and a symbol.',
      barColor: 'bg-slate-200',
      textColor: 'text-slate-500',
    };
  }

  let checks = 0;
  if (password.length >= 8) checks += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) checks += 1;
  if (/\d/.test(password)) checks += 1;
  if (/[^A-Za-z0-9]/.test(password)) checks += 1;

  if (password.length < 8 || checks <= 1) {
    return {
      score: 1,
      label: 'Weak',
      hint: 'Add uppercase letters, a number, and at least 8 characters.',
      barColor: 'bg-red-500',
      textColor: 'text-red-700',
    };
  }
  if (checks === 2) {
    return {
      score: 2,
      label: 'Fair',
      hint: 'Add a number or symbol to make your password stronger.',
      barColor: 'bg-[#F59E0B]',
      textColor: 'text-amber-700',
    };
  }
  if (checks === 3) {
    return {
      score: 3,
      label: 'Good',
      hint: 'Good password. Add a symbol for extra security.',
      barColor: 'bg-[#0F766E]',
      textColor: 'text-[#0F766E]',
    };
  }
  return {
    score: 4,
    label: 'Strong',
    hint: 'Strong password.',
    barColor: 'bg-[#0F766E]',
    textColor: 'text-[#0F766E]',
  };
}

export function SignUpPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialPlan = parsePlanParam(searchParams.get('plan'));
  const initialBilling = parseBillingParam(searchParams.get('billing'));

  const [selectedPlan, setSelectedPlan] = useState<SignUpPlanId | null>(
    initialPlan
  );
  const [selectedBilling, setSelectedBilling] =
    useState<SignUpBilling>(initialBilling);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<SignUpErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [legalDialog, setLegalDialog] = useState<'terms' | 'privacy' | null>(null);

  const strength = useMemo(
    () => evaluatePasswordStrength(password),
    [password]
  );

  const validateField = (
    field: keyof SignUpErrors,
    overrides?: Partial<{
      name: string;
      email: string;
      mobileNumber: string;
      businessName: string;
      password: string;
      confirmPassword: string;
      acceptedTerms: boolean;
    }>
  ): string | undefined => {
    const valName = overrides?.name ?? name;
    const valEmail = overrides?.email ?? email;
    const valMobile = overrides?.mobileNumber ?? mobileNumber;
    const valBusiness = overrides?.businessName ?? businessName;
    const valPassword = overrides?.password ?? password;
    const valConfirm = overrides?.confirmPassword ?? confirmPassword;
    const valTerms = overrides?.acceptedTerms ?? acceptedTerms;

    switch (field) {
      case 'name':
        return valName.trim() ? undefined : 'Enter your full name.';
      case 'email': {
        const trimmed = valEmail.trim();
        if (!trimmed) return 'Enter your work email.';
        if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.';
        return undefined;
      }
      case 'mobileNumber': {
        const digits = valMobile.trim();
        if (!digits) return 'Enter your 10-digit mobile number.';
        if (!INDIAN_MOBILE_REGEX.test(digits)) {
          return 'Enter a valid 10-digit Indian mobile number starting with 6 to 9.';
        }
        return undefined;
      }
      case 'businessName':
        return valBusiness.trim() ? undefined : 'Enter your business name.';
      case 'password':
        if (!valPassword) return 'Create a password.';
        if (valPassword.length < 8) {
          return 'Password must be at least 8 characters.';
        }
        return undefined;
      case 'confirmPassword':
        if (!valConfirm) return 'Re-enter your password to confirm.';
        if (valConfirm !== valPassword) {
          return 'Passwords do not match.';
        }
        return undefined;
      case 'acceptedTerms':
        return valTerms
          ? undefined
          : 'Accept the Terms of Service and Privacy Policy to continue.';
    }
  };

  const handleBlur = (field: keyof SignUpErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field) }));
  };

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setMobileNumber(digitsOnly);
    if (serverError) setServerError(null);
    if (touched.mobileNumber) {
      setErrors((prev) => ({
        ...prev,
        mobileNumber: validateField('mobileNumber', { mobileNumber: digitsOnly }),
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const nextErrors: SignUpErrors = {
      name: validateField('name'),
      email: validateField('email'),
      mobileNumber: validateField('mobileNumber'),
      businessName: validateField('businessName'),
      password: validateField('password'),
      confirmPassword: validateField('confirmPassword'),
      acceptedTerms: validateField('acceptedTerms'),
    };

    setTouched({
      name: true,
      email: true,
      mobileNumber: true,
      businessName: true,
      password: true,
      confirmPassword: true,
      acceptedTerms: true,
    });
    setErrors(nextErrors);

    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) return;

    setIsSubmitting(true);
    try {
      await registerAccount({
        name,
        email,
        mobileNumber,
        businessName,
        password,
        acceptedTerms,
      });
      if (selectedPlan) {
        try {
          window.localStorage.setItem(
            'growthnest_selected_plan',
            JSON.stringify({
              plan: selectedPlan,
              billing: selectedBilling,
            })
          );
        } catch {
          // Ignore storage unavailability
        }
      }
      navigate('/onboarding/business-profile', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError('Unable to create your account right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillSampleBusiness = () => {
    setName('Vikram Nair');
    setEmail('vikram@malabarroasters.in');
    setMobileNumber('9845012345');
    setBusinessName('Malabar Coffee Roasters');
    setPassword('RoastIndia@2026');
    setConfirmPassword('RoastIndia@2026');
    setAcceptedTerms(true);
    setErrors({});
    setServerError(null);
  };

  return (
    <AuthSplitLayout>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Create your business account
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Set up your portal to approve posts and track monthly results.
        </p>

        {selectedPlan && (
          <div
            aria-label="Selected package"
            className="mt-5 rounded-lg border border-teal-200 bg-teal-50/70 p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold text-[#0F766E]">
                    Selected plan: {SIGNUP_PLANS[selectedPlan].name} (
                    {selectedBilling === 'quarterly' ? 'Quarterly · 10% off' : 'Monthly'})
                  </p>
                  <p className="mt-0.5 text-xs text-slate-700 tabular-nums">
                    {formatINR(
                      selectedBilling === 'quarterly'
                        ? Math.round(SIGNUP_PLANS[selectedPlan].monthlyPriceInr * 0.9)
                        : SIGNUP_PLANS[selectedPlan].monthlyPriceInr
                    )}
                    /mo + {formatINR(SIGNUP_PLANS[selectedPlan].setupFeeInr)} setup fee
                  </p>
                </div>
              </div>

              <Link
                to="/pricing"
                className="text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap shrink-0"
              >
                Compare plans
              </Link>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label htmlFor="signup-plan-select" className="sr-only">
                Selected package
              </label>
              <select
                id="signup-plan-select"
                value={selectedPlan}
                onChange={(e) => setSelectedPlan(e.target.value as SignUpPlanId)}
                disabled={isSubmitting}
                className="h-8 rounded-md border border-teal-200 bg-white px-2.5 text-xs font-medium text-slate-900 focus:border-[#0F766E] focus:outline-none"
              >
                <option value="starter">Starter — ₹7,500/mo</option>
                <option value="professional">Professional — ₹15,000/mo</option>
                <option value="enterprise">Enterprise — ₹30,000/mo</option>
              </select>

              <select
                aria-label="Billing cycle"
                value={selectedBilling}
                onChange={(e) =>
                  setSelectedBilling(e.target.value as SignUpBilling)
                }
                disabled={isSubmitting}
                className="h-8 rounded-md border border-teal-200 bg-white px-2.5 text-xs font-medium text-slate-900 focus:border-[#0F766E] focus:outline-none"
              >
                <option value="monthly">Monthly billing</option>
                <option value="quarterly">Quarterly (Save 10%)</option>
              </select>
            </div>
          </div>
        )}

        {serverError && (
          <Alert variant="destructive" className="mt-5" aria-live="polite">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="signup-fullname">Full name</Label>
            <Input
              id="signup-fullname"
              name="name"
              autoComplete="name"
              placeholder="Ananya Sharma"
              value={name}
              onChange={(e) => {
                const next = e.target.value;
                setName(next);
                if (serverError) setServerError(null);
                if (touched.name) {
                  setErrors((p) => ({
                    ...p,
                    name: validateField('name', { name: next }),
                  }));
                }
              }}
              onBlur={() => handleBlur('name')}
              hasError={Boolean(errors.name)}
              aria-describedby={errors.name ? 'signup-fullname-error' : undefined}
              disabled={isSubmitting}
            />
            {errors.name && (
              <p
                id="signup-fullname-error"
                role="alert"
                className="text-xs font-medium text-red-600"
              >
                {errors.name}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-email">Work email</Label>
            <Input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.in"
              value={email}
              onChange={(e) => {
                const next = e.target.value;
                setEmail(next);
                if (serverError) setServerError(null);
                if (touched.email) {
                  setErrors((p) => ({
                    ...p,
                    email: validateField('email', { email: next }),
                  }));
                }
              }}
              onBlur={() => handleBlur('email')}
              hasError={Boolean(errors.email)}
              aria-describedby={errors.email ? 'signup-email-error' : undefined}
              disabled={isSubmitting}
            />
            {errors.email && (
              <p
                id="signup-email-error"
                role="alert"
                className="text-xs font-medium text-red-600"
              >
                {errors.email}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-mobile">Mobile number</Label>
            <div className="flex">
              <span
                className={`inline-flex h-10 items-center rounded-l-md border border-r-0 bg-slate-50 px-3 text-sm font-medium text-slate-700 tabular-nums select-none ${
                  errors.mobileNumber ? 'border-red-500' : 'border-slate-300'
                }`}
              >
                +91
              </span>
              <Input
                id="signup-mobile"
                name="mobileNumber"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                placeholder="9820144120"
                value={mobileNumber}
                onChange={handleMobileChange}
                onBlur={() => handleBlur('mobileNumber')}
                hasError={Boolean(errors.mobileNumber)}
                aria-describedby={
                  errors.mobileNumber ? 'signup-mobile-error' : undefined
                }
                disabled={isSubmitting}
                className="rounded-l-none tabular-nums"
              />
            </div>
            {errors.mobileNumber && (
              <p
                id="signup-mobile-error"
                role="alert"
                className="text-xs font-medium text-red-600"
              >
                {errors.mobileNumber}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-business">Business name</Label>
            <Input
              id="signup-business"
              name="businessName"
              autoComplete="organization"
              placeholder="SpiceCraft Foods Pvt. Ltd."
              value={businessName}
              onChange={(e) => {
                const next = e.target.value;
                setBusinessName(next);
                if (serverError) setServerError(null);
                if (touched.businessName) {
                  setErrors((p) => ({
                    ...p,
                    businessName: validateField('businessName', {
                      businessName: next,
                    }),
                  }));
                }
              }}
              onBlur={() => handleBlur('businessName')}
              hasError={Boolean(errors.businessName)}
              aria-describedby={
                errors.businessName ? 'signup-business-error' : undefined
              }
              disabled={isSubmitting}
            />
            {errors.businessName && (
              <p
                id="signup-business-error"
                role="alert"
                className="text-xs font-medium text-red-600"
              >
                {errors.businessName}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-password">Password</Label>
            <div className="relative">
              <Input
                id="signup-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => {
                  const next = e.target.value;
                  setPassword(next);
                  if (serverError) setServerError(null);
                  setErrors((p) => ({
                    ...p,
                    password: touched.password
                      ? validateField('password', { password: next })
                      : p.password,
                    confirmPassword: touched.confirmPassword
                      ? validateField('confirmPassword', {
                          password: next,
                          confirmPassword,
                        })
                      : p.confirmPassword,
                  }));
                }}
                onBlur={() => handleBlur('password')}
                hasError={Boolean(errors.password)}
                aria-describedby="signup-password-strength"
                disabled={isSubmitting}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                disabled={isSubmitting}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded text-slate-500 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] disabled:opacity-50"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {/* Password strength meter */}
            <div id="signup-password-strength" className="pt-1 space-y-1">
              <div
                className="grid grid-cols-4 gap-1.5"
                role="progressbar"
                aria-valuenow={strength.score}
                aria-valuemin={0}
                aria-valuemax={4}
                aria-label="Password strength"
              >
                {[1, 2, 3, 4].map((segment) => (
                  <div
                    key={segment}
                    className={`h-1.5 rounded-full transition-colors duration-150 ${
                      strength.score >= segment
                        ? strength.barColor
                        : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500">{strength.hint}</span>
                {strength.label && (
                  <span
                    className={`font-medium shrink-0 ${strength.textColor}`}
                  >
                    {strength.label}
                  </span>
                )}
              </div>
            </div>

            {errors.password && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {errors.password}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-confirm-password">Confirm password</Label>
            <div className="relative">
              <Input
                id="signup-confirm-password"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => {
                  const next = e.target.value;
                  setConfirmPassword(next);
                  if (serverError) setServerError(null);
                  if (touched.confirmPassword) {
                    setErrors((p) => ({
                      ...p,
                      confirmPassword: validateField('confirmPassword', {
                        confirmPassword: next,
                      }),
                    }));
                  }
                }}
                onBlur={() => handleBlur('confirmPassword')}
                hasError={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword
                    ? 'signup-confirm-password-error'
                    : undefined
                }
                disabled={isSubmitting}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
                aria-pressed={showConfirmPassword}
                disabled={isSubmitting}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded text-slate-500 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] disabled:opacity-50"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p
                id="signup-confirm-password-error"
                role="alert"
                className="text-xs font-medium text-red-600"
              >
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="flex items-start gap-2.5">
              <Checkbox
                id="accept-terms"
                checked={acceptedTerms}
                onCheckedChange={(checked) => {
                  const isChecked = checked === true;
                  setAcceptedTerms(isChecked);
                  setTouched((p) => ({ ...p, acceptedTerms: true }));
                  setErrors((p) => ({
                    ...p,
                    acceptedTerms: validateField('acceptedTerms', {
                      acceptedTerms: isChecked,
                    }),
                  }));
                }}
                disabled={isSubmitting}
                className="mt-0.5"
              />
              <Label
                htmlFor="accept-terms"
                className="text-sm font-normal leading-snug text-slate-700 cursor-pointer"
              >
                I agree to the{' '}
                <button
                  type="button"
                  onClick={() => setLegalDialog('terms')}
                  className="font-medium text-[#0F766E] hover:underline"
                >
                  Terms of Service
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={() => setLegalDialog('privacy')}
                  className="font-medium text-[#0F766E] hover:underline"
                >
                  Privacy Policy
                </button>
                .
              </Label>
            </div>
            {errors.acceptedTerms && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {errors.acceptedTerms}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Creating account...
              </>
            ) : (
              'Create account'
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-[#0F766E] hover:text-[#0D655E] hover:underline whitespace-nowrap"
          >
            Log in
          </Link>
        </p>

        <div className="mt-5 border-t border-slate-200 pt-4 flex items-center justify-between gap-3 text-xs text-slate-500">
          <span>Testing standalone?</span>
          <button
            type="button"
            onClick={fillSampleBusiness}
            disabled={isSubmitting}
            className="font-medium text-[#0F766E] hover:underline whitespace-nowrap shrink-0"
          >
            Fill sample business
          </button>
        </div>
      </div>

      {/* Terms / Privacy Summary Modal */}
      {legalDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-dialog-title"
        >
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <h2
                id="legal-dialog-title"
                className="text-lg font-semibold text-slate-900"
              >
                {legalDialog === 'terms' ? 'Terms of Service' : 'Privacy Policy'}
              </h2>
              <button
                type="button"
                onClick={() => setLegalDialog(null)}
                aria-label="Close"
                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600">
              {legalDialog === 'terms' ? (
                <>
                  <p>
                    GrowthNest Digital provides social media scheduling, content
                    approvals, and monthly reporting for Indian businesses.
                  </p>
                  <p>
                    Subscriptions are billed monthly in INR. You can cancel or
                    change your plan before your next billing date.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    We collect your name, work email, +91 mobile number, and
                    business details only to run your client portal and send
                    post approval alerts.
                  </p>
                  <p>
                    Connected Facebook, Instagram, and WhatsApp Business tokens
                    are stored securely and never shared with third parties.
                  </p>
                </>
              )}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setLegalDialog(null)}
              >
                Close
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setAcceptedTerms(true);
                  setErrors((p) => ({ ...p, acceptedTerms: undefined }));
                  setLegalDialog(null);
                }}
              >
                Accept and close
              </Button>
            </div>
          </div>
        </div>
      )}
    </AuthSplitLayout>
  );
}
