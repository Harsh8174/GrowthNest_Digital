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
  Building2,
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
import { formatDateIST } from '@/src/lib/format';
import {
  acceptInvitation,
  ApiError,
  fetchInvitationDetails,
  InvitationDetails,
  TeamRole,
} from '@/src/services/api';

type InviteLoadState = 'loading' | 'ready' | 'invalid';

interface FormErrors {
  name?: string;
  password?: string;
}

const ROLE_DESCRIPTIONS: Record<TeamRole, string> = {
  Admin: 'Manage billing, team members, connected accounts, and approve posts.',
  Editor: 'Review, approve, and request edits on scheduled posts.',
  Viewer: 'View scheduled posts and monthly results.',
};

export function AcceptInvitationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { token: pathToken } = useParams<{ token?: string }>();
  const token = searchParams.get('token') ?? pathToken ?? '';

  const [loadState, setLoadState] = useState<InviteLoadState>('loading');
  const [invitation, setInvitation] = useState<InvitationDetails | null>(null);
  const [inviteErrorCode, setInviteErrorCode] = useState<string | null>(null);
  const [inviteErrorMessage, setInviteErrorMessage] = useState('');

  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<{ name: boolean; password: boolean }>({
    name: false,
    password: false,
  });
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadState('loading');
    setInvitation(null);
    setInviteErrorCode(null);
    setInviteErrorMessage('');
    setSubmitError(null);

    fetchInvitationDetails(token)
      .then((details) => {
        if (!active) return;
        setInvitation(details);
        setLoadState('ready');
      })
      .catch((err) => {
        if (!active) return;
        setLoadState('invalid');
        if (err instanceof ApiError) {
          setInviteErrorCode(err.code);
          setInviteErrorMessage(err.message);
        } else {
          setInviteErrorCode('INVITE_INVALID');
          setInviteErrorMessage(
            'This invitation link is invalid or has expired. Please contact the account owner.'
          );
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  const validateName = (value: string): string | undefined => {
    if (!value.trim()) return 'Enter your full name.';
    return undefined;
  };

  const validatePassword = (value: string): string | undefined => {
    if (!value) return 'Create a password.';
    if (value.length < 8) return 'Password must be at least 8 characters.';
    return undefined;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!invitation) return;
    setSubmitError(null);

    const nameErr = validateName(name);
    const passErr = validatePassword(password);
    setTouched({ name: true, password: true });
    setErrors({ name: nameErr, password: passErr });

    if (nameErr || passErr) return;

    setIsSubmitting(true);
    try {
      await acceptInvitation({
        token: invitation.token,
        name,
        password,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === 'INVITE_EXPIRED' || err.code === 'INVITE_INVALID') {
          setLoadState('invalid');
          setInviteErrorCode(err.code);
          setInviteErrorMessage(err.message);
        } else {
          setSubmitError(err.message);
        }
      } else {
        setSubmitError('Unable to join the team right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout>
      <div>
        {/* Loading state while checking invitation token */}
        {loadState === 'loading' && (
          <div
            className="space-y-5"
            aria-busy="true"
            aria-label="Loading invitation details"
          >
            <div className="h-24 w-full animate-pulse rounded-md border border-slate-200 bg-slate-100" />
            <div className="h-7 w-48 animate-pulse rounded bg-slate-200" />
            <div className="space-y-3">
              <div className="h-10 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-10 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-10 w-full animate-pulse rounded bg-slate-200" />
            </div>
          </div>
        )}

        {/* Empty / Missing / Expired / Invalid invitation state */}
        {loadState === 'invalid' && (
          <div className="space-y-5">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                {inviteErrorCode === 'INVITE_EXPIRED'
                  ? 'Invitation expired'
                  : inviteErrorCode === 'INVITE_MISSING'
                    ? 'Invitation link incomplete'
                    : 'Invalid invitation'}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {inviteErrorMessage}
              </p>
            </div>

            <div className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
              Ask the account owner at your business to resend your invitation
              from their team settings.
            </div>

            <Button asChild variant="outline" className="w-full">
              <Link to="/login">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to login
              </Link>
            </Button>

            <div className="border-t border-slate-200 pt-4 space-y-2 text-xs text-slate-500">
              <p className="font-medium text-slate-700">
                Preview invitation states:
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <Link
                  to="/accept-invitation?token=inv_admin_2026"
                  className="font-medium text-[#0F766E] hover:underline whitespace-nowrap"
                >
                  Admin invite
                </Link>
                <span aria-hidden="true">·</span>
                <Link
                  to="/accept-invitation?token=inv_editor_2026"
                  className="font-medium text-[#0F766E] hover:underline whitespace-nowrap"
                >
                  Editor invite
                </Link>
                <span aria-hidden="true">·</span>
                <Link
                  to="/accept-invitation?token=inv_viewer_2026"
                  className="font-medium text-[#0F766E] hover:underline whitespace-nowrap"
                >
                  Viewer invite
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Populated valid invitation state */}
        {loadState === 'ready' && invitation && (
          <>
            {/* Top summary: Business name, inviter name, and role offered */}
            <div className="rounded-md border border-slate-200 bg-slate-50 p-4 space-y-2.5">
              <div className="flex items-start gap-3">
                <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-[#0F766E]">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-semibold text-slate-900 leading-snug">
                    {invitation.businessName}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Invited by {invitation.inviterName} · Expires{' '}
                    <span className="tabular-nums">
                      {formatDateIST(invitation.expiresAt)}
                    </span>
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-2.5 text-xs text-slate-700 space-y-0.5">
                <p>
                  Role offered:{' '}
                  <span className="font-semibold text-[#0F766E]">
                    {invitation.role}
                  </span>
                </p>
                <p className="text-slate-600">
                  {ROLE_DESCRIPTIONS[invitation.role]}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Accept your invitation
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Set your name and password to join as{' '}
                <span className="font-medium text-slate-800">
                  {invitation.invitedEmail}
                </span>
                .
              </p>
            </div>

            {submitError && (
              <Alert variant="destructive" className="mt-5" aria-live="polite">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="invite-name">Full name</Label>
                <Input
                  id="invite-name"
                  name="name"
                  autoComplete="name"
                  placeholder="Meera Krishnan"
                  value={name}
                  onChange={(e) => {
                    const next = e.target.value;
                    setName(next);
                    if (submitError) setSubmitError(null);
                    if (touched.name) {
                      setErrors((prev) => ({
                        ...prev,
                        name: validateName(next),
                      }));
                    }
                  }}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, name: true }));
                    setErrors((prev) => ({ ...prev, name: validateName(name) }));
                  }}
                  hasError={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'invite-name-error' : undefined}
                  disabled={isSubmitting}
                />
                {errors.name && (
                  <p
                    id="invite-name-error"
                    role="alert"
                    className="text-xs font-medium text-red-600"
                  >
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="invite-password">Password</Label>
                <div className="relative">
                  <Input
                    id="invite-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => {
                      const next = e.target.value;
                      setPassword(next);
                      if (submitError) setSubmitError(null);
                      if (touched.password) {
                        setErrors((prev) => ({
                          ...prev,
                          password: validatePassword(next),
                        }));
                      }
                    }}
                    onBlur={() => {
                      setTouched((prev) => ({ ...prev, password: true }));
                      setErrors((prev) => ({
                        ...prev,
                        password: validatePassword(password),
                      }));
                    }}
                    hasError={Boolean(errors.password)}
                    aria-describedby="invite-password-strength"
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
                  id="invite-password-strength"
                  password={password}
                />

                {errors.password && (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {errors.password}
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Joining team...
                  </>
                ) : (
                  'Join team'
                )}
              </Button>
            </form>

            <div className="mt-6 border-t border-slate-200 pt-4 space-y-2 text-xs text-slate-500">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>Already joined?</span>
                <Link
                  to="/login"
                  className="font-medium text-[#0F766E] hover:underline"
                >
                  Log in instead
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>Test states:</span>
                <Link
                  to="/accept-invitation?token=inv_admin_2026"
                  className="text-slate-700 hover:underline whitespace-nowrap"
                >
                  Admin
                </Link>
                <span aria-hidden="true">·</span>
                <Link
                  to="/accept-invitation?token=inv_editor_2026"
                  className="text-slate-700 hover:underline whitespace-nowrap"
                >
                  Editor
                </Link>
                <span aria-hidden="true">·</span>
                <Link
                  to="/accept-invitation?token=inv_viewer_2026"
                  className="text-slate-700 hover:underline whitespace-nowrap"
                >
                  Viewer
                </Link>
                <span aria-hidden="true">·</span>
                <Link
                  to="/accept-invitation?token=expired"
                  className="text-slate-700 hover:underline whitespace-nowrap"
                >
                  Expired
                </Link>
                <span aria-hidden="true">·</span>
                <Link
                  to="/accept-invitation?token=invalid"
                  className="text-slate-700 hover:underline whitespace-nowrap"
                >
                  Invalid
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </AuthSplitLayout>
  );
}
