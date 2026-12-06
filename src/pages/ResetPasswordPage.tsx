import React, { useEffect, useState } from 'react';
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { AuthSplitLayout } from '@/src/components/AuthSplitLayout';
import { PasswordStrengthMeter } from '@/src/components/PasswordStrengthMeter';
import { Alert, AlertDescription } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import {
  ApiError,
  resetPassword,
  validateResetToken,
} from '@/src/services/api';

type TokenStatus = 'checking' | 'valid' | 'invalid';

interface ResetErrors {
  password?: string;
  confirmPassword?: string;
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { token: pathToken } = useParams<{ token?: string }>();
  const token = searchParams.get('token') ?? pathToken ?? '';

  const [tokenStatus, setTokenStatus] = useState<TokenStatus>('checking');
  const [tokenErrorCode, setTokenErrorCode] = useState<string | null>(null);
  const [tokenErrorMessage, setTokenErrorMessage] = useState<string>('');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<ResetErrors>({});
  const [touched, setTouched] = useState<{
    password: boolean;
    confirmPassword: boolean;
  }>({ password: false, confirmPassword: false });

  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    setTokenStatus('checking');
    setTokenErrorCode(null);
    setTokenErrorMessage('');
    setIsSuccess(false);
    setServerError(null);

    validateResetToken(token)
      .then(() => {
        if (!active) return;
        setTokenStatus('valid');
      })
      .catch((err) => {
        if (!active) return;
        setTokenStatus('invalid');
        if (err instanceof ApiError) {
          setTokenErrorCode(err.code);
          setTokenErrorMessage(err.message);
        } else {
          setTokenErrorCode('TOKEN_INVALID');
          setTokenErrorMessage(
            'This password reset link is invalid or has expired.'
          );
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  const validatePassword = (value: string): string | undefined => {
    if (!value) return 'Enter a new password.';
    if (value.length < 8) return 'Password must be at least 8 characters.';
    return undefined;
  };

  const validateConfirmPassword = (
    confirmVal: string,
    passVal: string
  ): string | undefined => {
    if (!confirmVal) return 'Re-enter your new password.';
    if (confirmVal !== passVal) return 'Passwords do not match.';
    return undefined;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const passErr = validatePassword(password);
    const confirmErr = validateConfirmPassword(confirmPassword, password);
    setTouched({ password: true, confirmPassword: true });
    setErrors({ password: passErr, confirmPassword: confirmErr });

    if (passErr || confirmErr) return;

    setIsSubmitting(true);
    try {
      await resetPassword({ token, newPassword: password });
      setIsSuccess(true);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === 'TOKEN_EXPIRED' || err.code === 'TOKEN_INVALID') {
          setTokenStatus('invalid');
          setTokenErrorCode(err.code);
          setTokenErrorMessage(err.message);
        } else {
          setServerError(err.message);
        }
      } else {
        setServerError('Unable to reset your password right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout>
      <div>
        {/* Loading state while verifying token */}
        {tokenStatus === 'checking' && (
          <div className="space-y-5" aria-busy="true" aria-label="Checking reset link">
            <div className="h-7 w-48 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-64 animate-pulse rounded bg-slate-100" />
            <div className="space-y-3 pt-2">
              <div className="h-10 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-10 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-10 w-full animate-pulse rounded bg-slate-200" />
            </div>
          </div>
        )}

        {/* Expired, invalid, or missing token state */}
        {tokenStatus === 'invalid' && (
          <div className="space-y-5">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                {tokenErrorCode === 'TOKEN_EXPIRED'
                  ? 'Reset link expired'
                  : tokenErrorCode === 'TOKEN_MISSING'
                    ? 'Reset link incomplete'
                    : 'Invalid reset link'}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {tokenErrorMessage}
              </p>
            </div>

            <div className="flex flex-col gap-3 pt-1">
              <Button asChild className="w-full">
                <Link to="/forgot-password">Request a new reset link</Link>
              </Button>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 py-1"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to login
              </Link>
            </div>
          </div>
        )}

        {/* Password reset success state */}
        {tokenStatus === 'valid' && isSuccess && (
          <div className="space-y-5">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-teal-200 bg-teal-50 text-[#0F766E]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Password updated
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Your password has been changed. You can now log in to your
                GrowthNest portal with your new password.
              </p>
            </div>

            <Button
              type="button"
              className="w-full"
              onClick={() => navigate('/login', { replace: true })}
            >
              Go to login
            </Button>
          </div>
        )}

        {/* Valid token form state */}
        {tokenStatus === 'valid' && !isSuccess && (
          <>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to login
            </Link>

            <h1 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">
              Choose a new password
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Enter a strong password you have not used before on this account.
            </p>

            {serverError && (
              <Alert variant="destructive" className="mt-5" aria-live="polite">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="reset-new-password">New password</Label>
                <div className="relative">
                  <Input
                    id="reset-new-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => {
                      const next = e.target.value;
                      setPassword(next);
                      if (serverError) setServerError(null);
                      setErrors((prev) => ({
                        ...prev,
                        password: touched.password
                          ? validatePassword(next)
                          : prev.password,
                        confirmPassword: touched.confirmPassword
                          ? validateConfirmPassword(confirmPassword, next)
                          : prev.confirmPassword,
                      }));
                    }}
                    onBlur={() => {
                      setTouched((prev) => ({ ...prev, password: true }));
                      setErrors((prev) => ({
                        ...prev,
                        password: validatePassword(password),
                      }));
                    }}
                    hasError={Boolean(errors.password)}
                    aria-describedby="reset-password-strength"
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

                <PasswordStrengthMeter
                  id="reset-password-strength"
                  password={password}
                />

                {errors.password && (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reset-confirm-password">Confirm password</Label>
                <div className="relative">
                  <Input
                    id="reset-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Re-enter your new password"
                    value={confirmPassword}
                    onChange={(e) => {
                      const next = e.target.value;
                      setConfirmPassword(next);
                      if (serverError) setServerError(null);
                      if (touched.confirmPassword) {
                        setErrors((prev) => ({
                          ...prev,
                          confirmPassword: validateConfirmPassword(next, password),
                        }));
                      }
                    }}
                    onBlur={() => {
                      setTouched((prev) => ({ ...prev, confirmPassword: true }));
                      setErrors((prev) => ({
                        ...prev,
                        confirmPassword: validateConfirmPassword(
                          confirmPassword,
                          password
                        ),
                      }));
                    }}
                    hasError={Boolean(errors.confirmPassword)}
                    aria-describedby={
                      errors.confirmPassword
                        ? 'reset-confirm-password-error'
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
                    id="reset-confirm-password-error"
                    role="alert"
                    className="text-xs font-medium text-red-600"
                  >
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Saving password...
                  </>
                ) : (
                  'Save new password'
                )}
              </Button>
            </form>
          </>
        )}
      </div>
    </AuthSplitLayout>
  );
}
