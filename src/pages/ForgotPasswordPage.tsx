import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { AuthSplitLayout } from '@/src/components/AuthSplitLayout';
import { Alert, AlertDescription } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { ApiError, requestPasswordReset } from '@/src/services/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    message: string;
    previewToken: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateEmail = (value: string): string | undefined => {
    const trimmed = value.trim();
    if (!trimmed) return 'Enter your email address.';
    if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.';
    return undefined;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);
    setTouched(true);

    const nextError = validateEmail(email);
    setEmailError(nextError);
    if (nextError) return;

    setIsSubmitting(true);
    try {
      const response = await requestPasswordReset(email);
      setConfirmation(response);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError('Unable to send reset link right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTryAnotherEmail = () => {
    setConfirmation(null);
    setServerError(null);
    setEmail('');
    setEmailError(undefined);
    setTouched(false);
  };

  return (
    <AuthSplitLayout>
      <div>
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to login
        </Link>

        {confirmation ? (
          <div className="mt-6 space-y-5">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-teal-200 bg-teal-50 text-[#0F766E]">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Check your inbox
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {confirmation.message} The link stays active for 30 minutes.
              </p>
            </div>

            <Alert variant="success">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
              <AlertDescription>
                Did not receive the email? Check your spam folder or try another
                address.
              </AlertDescription>
            </Alert>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={handleTryAnotherEmail}
                className="flex-1"
              >
                Try another email
              </Button>
              <Button asChild className="flex-1">
                <Link to="/login">Return to login</Link>
              </Button>
            </div>

            <div className="border-t border-slate-200 pt-4 space-y-2 text-xs text-slate-500">
              <p className="font-medium text-slate-700">
                Preview reset link states:
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <Link
                  to={`/reset-password?token=${confirmation.previewToken}`}
                  className="font-medium text-[#0F766E] hover:underline whitespace-nowrap"
                >
                  Open valid link
                </Link>
                <span aria-hidden="true">·</span>
                <Link
                  to="/reset-password?token=expired"
                  className="font-medium text-slate-700 hover:underline whitespace-nowrap"
                >
                  Test expired token
                </Link>
                <span aria-hidden="true">·</span>
                <Link
                  to="/reset-password?token=invalid"
                  className="font-medium text-slate-700 hover:underline whitespace-nowrap"
                >
                  Test invalid token
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">
              Forgot your password?
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Enter your email address and we will send a link to set a new
              password.
            </p>

            {serverError && (
              <Alert variant="destructive" className="mt-5" aria-live="polite">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="forgot-email">Email</Label>
                <Input
                  id="forgot-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.in"
                  value={email}
                  onChange={(e) => {
                    const next = e.target.value;
                    setEmail(next);
                    if (serverError) setServerError(null);
                    if (touched) setEmailError(validateEmail(next));
                  }}
                  onBlur={() => {
                    setTouched(true);
                    setEmailError(validateEmail(email));
                  }}
                  hasError={Boolean(emailError)}
                  aria-describedby={emailError ? 'forgot-email-error' : undefined}
                  disabled={isSubmitting}
                />
                {emailError && (
                  <p
                    id="forgot-email-error"
                    role="alert"
                    className="text-xs font-medium text-red-600"
                  >
                    {emailError}
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Sending reset link...
                  </>
                ) : (
                  'Send reset link'
                )}
              </Button>
            </form>
          </>
        )}
      </div>
    </AuthSplitLayout>
  );
}
