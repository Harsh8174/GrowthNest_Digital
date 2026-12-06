import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Building2,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Monitor,
  RefreshCw,
  RotateCcw,
  Shield,
  Smartphone,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { formatDateIST, formatTimeIST } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';
import {
  ActiveSessionItem,
  ApiError,
  clearAuthSession,
  fetchAccountSettings,
  getAuthSession,
  NotificationPreferences,
  revokeActiveSession,
  saveAccountProfile,
  saveNotificationPreferences,
  updateAccountPassword,
  updateTwoFactorAuth,
  UserSettingsProfile,
} from '@/src/services/api';

type SettingsTab = 'profile' | 'security' | 'notifications' | 'business';
type PreviewScenario = 'populated' | 'empty' | 'error';

interface ToastNotice {
  id: number;
  title: string;
  description: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'GN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function evaluatePasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  barColor: string;
  textColor: string;
} {
  if (!password) {
    return {
      score: 0,
      label: 'Enter a password',
      barColor: 'bg-slate-200',
      textColor: 'text-slate-500',
    };
  }

  let checks = 0;
  if (password.length >= 8) checks += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) checks += 1;
  if (/\d/.test(password)) checks += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) checks += 1;

  if (checks <= 1) {
    return {
      score: 1,
      label: 'Weak',
      barColor: 'bg-red-600',
      textColor: 'text-red-700',
    };
  }
  if (checks === 2) {
    return {
      score: 2,
      label: 'Fair',
      barColor: 'bg-[#F59E0B]',
      textColor: 'text-amber-700',
    };
  }
  if (checks === 3) {
    return {
      score: 3,
      label: 'Good',
      barColor: 'bg-teal-600',
      textColor: 'text-[#0F766E]',
    };
  }
  return {
    score: 4,
    label: 'Strong',
    barColor: 'bg-emerald-600',
    textColor: 'text-emerald-700',
  };
}

function ToggleSwitch({
  id,
  checked,
  disabled,
  onChange,
  label,
}: {
  id: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 disabled:opacity-50',
        checked ? 'bg-[#0F766E]' : 'bg-slate-300'
      )}
    >
      <span
        className={cn(
          'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform',
          checked ? 'translate-x-5' : 'translate-x-0'
        )}
      />
    </button>
  );
}

const SIDEBAR_TABS: {
  id: SettingsTab;
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}[] = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'business', label: 'Business details', icon: Building2 },
];

export function SettingsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const session = getAuthSession();
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const createdObjectUrlsRef = useRef<string[]>([]);

  const rawTab = searchParams.get('tab');
  const initialTab: SettingsTab =
    rawTab === 'security' ||
    rawTab === 'notifications' ||
    rawTab === 'business'
      ? rawTab
      : 'profile';

  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);
  const [scenario, setScenario] = useState<PreviewScenario>('populated');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isEmptyData, setIsEmptyData] = useState(false);

  // Toast notification state
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const showToast = useCallback((title: string, description: string) => {
    setToast({ id: Date.now(), title, description });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    return () => {
      for (const url of createdObjectUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  // Tab 1: Profile state
  const [profile, setProfile] = useState<UserSettingsProfile>({
    fullName: '',
    email: '',
    mobile: '',
    avatarUrl: null,
  });
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Tab 2: Security state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [isUpdating2fa, setIsUpdating2fa] = useState(false);

  const [activeSessions, setActiveSessions] = useState<ActiveSessionItem[]>([]);
  const [loggingOutSessionId, setLoggingOutSessionId] = useState<string | null>(
    null
  );

  // Tab 3: Notifications state
  const [notifications, setNotifications] = useState<NotificationPreferences>({
    emailOnPostApproval: true,
    emailOnFailedPosts: true,
    emailWeeklySummary: true,
  });
  const [isSavingNotifications, setIsSavingNotifications] = useState(false);

  const loadSettings = useCallback(async (mode: PreviewScenario) => {
    setIsLoading(true);
    setLoadError(null);
    setIsEmptyData(false);
    try {
      const data = await fetchAccountSettings({
        simulateEmpty: mode === 'empty',
        simulateError: mode === 'error',
      });
      if (!data) {
        setIsEmptyData(true);
      } else {
        setProfile(data.profile);
        setAvatarLoadError(false);
        setTwoFactorEnabled(data.twoFactorEnabled);
        setActiveSessions(data.activeSessions);
        setNotifications(data.notifications);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setLoadError(err.message);
      } else {
        setLoadError('Unable to load settings. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings(scenario);
  }, [loadSettings, scenario]);

  const handleSelectTab = (tab: SettingsTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login');
  };

  const handleAvatarSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setProfileError(null);
    if (!file.type.startsWith('image/')) {
      setProfileError('Please select a PNG, JPG, or WebP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfileError('Avatar image must be 5 MB or smaller.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    createdObjectUrlsRef.current.push(objectUrl);
    setAvatarLoadError(false);
    setProfile((prev) => ({ ...prev, avatarUrl: objectUrl }));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);

    const trimmedName = profile.fullName.trim();
    const trimmedEmail = profile.email.trim();
    const mobileDigits = profile.mobile.replace(/\D/g, '');

    if (!trimmedName) {
      setProfileError('Enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setProfileError('Enter a valid email address.');
      return;
    }
    if (mobileDigits.length !== 10) {
      setProfileError('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    setIsSavingProfile(true);
    try {
      const saved = await saveAccountProfile({
        ...profile,
        fullName: trimmedName,
        email: trimmedEmail,
        mobile: mobileDigits,
      });
      setProfile(saved);
      showToast('Profile saved', 'Your name, contact details, and avatar are updated.');
    } catch (err) {
      if (err instanceof ApiError) {
        setProfileError(err.message);
      } else {
        setProfileError('Unable to save profile changes.');
      }
    } finally {
      setIsSavingProfile(false);
    }
  };

  const passwordStrength = useMemo(
    () => evaluatePasswordStrength(newPassword),
    [newPassword]
  );

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);

    if (!currentPassword) {
      setPasswordError('Enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await updateAccountPassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password updated', 'Your account password has been changed.');
    } catch (err) {
      if (err instanceof ApiError) {
        setPasswordError(err.message);
      } else {
        setPasswordError('Could not update password. Please try again.');
      }
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleToggle2fa = async (nextValue: boolean) => {
    setIsUpdating2fa(true);
    try {
      const res = await updateTwoFactorAuth(nextValue);
      setTwoFactorEnabled(res.twoFactorEnabled);
      showToast(
        res.twoFactorEnabled
          ? 'Two-factor authentication enabled'
          : 'Two-factor authentication disabled',
        res.twoFactorEnabled
          ? 'Verification codes will be required when signing in from new devices.'
          : 'Two-factor verification has been turned off for your account.'
      );
    } catch {
      showToast(
        'Could not update two-factor setting',
        'Please try again in a moment.'
      );
    } finally {
      setIsUpdating2fa(false);
    }
  };

  const handleLogoutSession = async (item: ActiveSessionItem) => {
    setLoggingOutSessionId(item.id);
    try {
      if (item.isCurrent) {
        clearAuthSession();
        navigate('/login');
        return;
      }
      const remaining = await revokeActiveSession(item.id);
      setActiveSessions(remaining);
      showToast(
        'Session logged out',
        `Signed out ${item.deviceLabel} (${item.location}).`
      );
    } catch {
      showToast('Could not log out session', 'Please try again.');
    } finally {
      setLoggingOutSessionId(null);
    }
  };

  const handleSaveNotifications = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingNotifications(true);
    try {
      const saved = await saveNotificationPreferences(notifications);
      setNotifications(saved);
      showToast(
        'Notifications saved',
        'Your email alert preferences have been updated.'
      );
    } catch {
      showToast(
        'Could not save notification preferences',
        'Please try again.'
      );
    } finally {
      setIsSavingNotifications(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar: 3-Zone Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <Link to="/dashboard" className="shrink-0">
            <BrandMark variant="dark" size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link
              to="/dashboard"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Dashboard
            </Link>
            <Link
              to="/calendar"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Calendar
            </Link>
            <Link
              to="/reports/monthly"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Reports
            </Link>
            <Link
              to="/subscription"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Subscription
            </Link>
            <Link
              to="/settings"
              className="text-slate-900 hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Settings
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {session ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Log out
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/login')}
                className="whitespace-nowrap shrink-0"
              >
                Log in
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{session?.user.businessName ?? 'SpiceCraft Foods Pvt. Ltd.'}</span>
              <span aria-hidden="true">·</span>
              <span>Account preferences</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Settings
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage your personal profile, security controls, email alerts, and business details.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex items-center rounded-md border border-slate-200 bg-white p-0.5 text-xs"
              role="group"
              aria-label="Preview state"
            >
              {(['populated', 'empty', 'error'] as PreviewScenario[]).map(
                (mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setScenario(mode)}
                    className={cn(
                      'rounded px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap shrink-0',
                      scenario === mode
                        ? 'bg-[#0F766E] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    )}
                  >
                    {mode === 'populated'
                      ? 'Active'
                      : mode === 'empty'
                        ? 'Empty'
                        : 'Error'}
                  </button>
                )
              )}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => loadSettings(scenario)}
              disabled={isLoading}
              className="h-9 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', isLoading && 'animate-spin')}
                aria-hidden="true"
              />
              Refresh
            </Button>
          </div>
        </div>

        {/* Error State */}
        {loadError ? (
          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              <AlertTitle>Could not load settings</AlertTitle>
              <AlertDescription>{loadError}</AlertDescription>
            </Alert>
            <div className="mt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => loadSettings(scenario)}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Try again
              </Button>
            </div>
          </section>
        ) : isLoading ? (
          <div
            aria-busy="true"
            aria-label="Loading settings"
            className="grid grid-cols-1 gap-6 lg:grid-cols-12 animate-pulse"
          >
            <div className="lg:col-span-3 rounded-lg border border-slate-200 bg-white p-3 space-y-2 h-48">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-9 rounded bg-slate-100" />
              ))}
            </div>
            <div className="lg:col-span-9 rounded-lg border border-slate-200 bg-white p-6 space-y-4">
              <div className="h-5 w-40 rounded bg-slate-200" />
              <div className="h-16 w-16 rounded-full bg-slate-200" />
              <div className="h-10 w-full rounded bg-slate-100" />
              <div className="h-10 w-full rounded bg-slate-100" />
            </div>
          </div>
        ) : isEmptyData ? (
          <section className="rounded-lg border border-slate-200 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400">
              <User className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              No profile settings loaded
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
              Sign in or restore your account settings to manage your profile, security, and email preferences.
            </p>
            <div className="mt-5">
              <Button
                type="button"
                size="sm"
                onClick={() => setScenario('populated')}
              >
                Restore settings
              </Button>
            </div>
          </section>
        ) : (
          /* Main Two-Column Settings Layout: Left Sidebar Tabs + Tab Content */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Left Sidebar Tabs */}
            <aside className="lg:col-span-3">
              <nav
                aria-label="Settings sections"
                className="flex flex-row gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-white p-2 lg:flex-col"
              >
                {SIDEBAR_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectTab(tab.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 text-left',
                        isActive
                          ? 'bg-teal-50 text-[#0F766E]'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isActive ? 'text-[#0F766E]' : 'text-slate-400'
                        )}
                        aria-hidden="true"
                      />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Right Tab Panel */}
            <div className="lg:col-span-9 space-y-6">
              {/* TAB 1: PROFILE */}
              {activeTab === 'profile' && (
                <section
                  aria-label="Profile settings"
                  className="rounded-lg border border-slate-200 bg-white p-6"
                >
                  <div className="border-b border-slate-200 pb-4">
                    <h2 className="text-lg font-semibold text-slate-900">
                      Profile
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                      Update your personal details and profile photo shown on post approvals and comments.
                    </p>
                  </div>

                  <form onSubmit={handleSaveProfile} className="mt-6 space-y-6">
                    {profileError && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" aria-hidden="true" />
                        <AlertDescription>{profileError}</AlertDescription>
                      </Alert>
                    )}

                    {/* Avatar Upload */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-teal-50 flex items-center justify-center">
                        {profile.avatarUrl && !avatarLoadError ? (
                          <img
                            src={profile.avatarUrl}
                            alt={profile.fullName || 'Profile avatar'}
                            referrerPolicy="no-referrer"
                            onError={() => setAvatarLoadError(true)}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-base font-bold text-[#0F766E]">
                            {getInitials(profile.fullName)}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <input
                            ref={avatarInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handleAvatarSelected}
                            className="hidden"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => avatarInputRef.current?.click()}
                          >
                            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                            Upload avatar
                          </Button>

                          {profile.avatarUrl && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setProfile((prev) => ({
                                  ...prev,
                                  avatarUrl: null,
                                }))
                              }
                              className="text-slate-600 hover:text-red-700"
                            >
                              <Trash2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Remove
                            </Button>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          PNG, JPG, or WebP up to 5 MB.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="settings-full-name">Full name</Label>
                        <Input
                          id="settings-full-name"
                          type="text"
                          value={profile.fullName}
                          onChange={(e) =>
                            setProfile((prev) => ({
                              ...prev,
                              fullName: e.target.value,
                            }))
                          }
                          placeholder="Ananya Menon"
                          className="mt-1.5"
                        />
                      </div>

                      <div>
                        <Label htmlFor="settings-email">Email address</Label>
                        <Input
                          id="settings-email"
                          type="email"
                          value={profile.email}
                          onChange={(e) =>
                            setProfile((prev) => ({
                              ...prev,
                              email: e.target.value,
                            }))
                          }
                          placeholder="ananya@spicecraft.in"
                          className="mt-1.5"
                        />
                      </div>

                      <div className="sm:col-span-2 max-w-sm">
                        <Label htmlFor="settings-mobile">Mobile number</Label>
                        <div className="mt-1.5 flex">
                          <span className="inline-flex items-center rounded-l-md border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-600 tabular-nums">
                            +91
                          </span>
                          <Input
                            id="settings-mobile"
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            value={profile.mobile}
                            onChange={(e) =>
                              setProfile((prev) => ({
                                ...prev,
                                mobile: e.target.value
                                  .replace(/\D/g, '')
                                  .slice(0, 10),
                              }))
                            }
                            placeholder="9847012345"
                            className="rounded-l-none tabular-nums"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end border-t border-slate-100 pt-5">
                      <Button type="submit" disabled={isSavingProfile}>
                        {isSavingProfile ? (
                          <>
                            <Loader2
                              className="h-4 w-4 animate-spin"
                              aria-hidden="true"
                            />
                            Saving profile
                          </>
                        ) : (
                          'Save profile'
                        )}
                      </Button>
                    </div>
                  </form>
                </section>
              )}

              {/* TAB 2: SECURITY */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  {/* Change Password */}
                  <section
                    aria-label="Change password"
                    className="rounded-lg border border-slate-200 bg-white p-6"
                  >
                    <div className="border-b border-slate-200 pb-4">
                      <h2 className="text-lg font-semibold text-slate-900">
                        Change password
                      </h2>
                      <p className="mt-0.5 text-sm text-slate-600">
                        Use at least 8 characters with a mix of uppercase, numbers, and symbols.
                      </p>
                    </div>

                    <form
                      onSubmit={handleSavePassword}
                      className="mt-6 space-y-4 max-w-lg"
                    >
                      {passwordError && (
                        <Alert variant="destructive">
                          <AlertCircle className="h-4 w-4" aria-hidden="true" />
                          <AlertDescription>{passwordError}</AlertDescription>
                        </Alert>
                      )}

                      <div>
                        <Label htmlFor="current-password">
                          Current password
                        </Label>
                        <div className="relative mt-1.5">
                          <Input
                            id="current-password"
                            type={showCurrentPassword ? 'text' : 'password'}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            autoComplete="current-password"
                            className="pr-10"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowCurrentPassword((prev) => !prev)
                            }
                            aria-label={
                              showCurrentPassword
                                ? 'Hide current password'
                                : 'Show current password'
                            }
                            className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-700"
                          >
                            {showCurrentPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="new-password">New password</Label>
                        <div className="relative mt-1.5">
                          <Input
                            id="new-password"
                            type={showNewPassword ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            autoComplete="new-password"
                            className="pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword((prev) => !prev)}
                            aria-label={
                              showNewPassword
                                ? 'Hide new password'
                                : 'Show new password'
                            }
                            className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-700"
                          >
                            {showNewPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>

                        {/* Password Strength Meter */}
                        <div className="mt-2.5 space-y-1.5">
                          <div
                            className="grid grid-cols-4 gap-1.5"
                            aria-label={`Password strength: ${passwordStrength.label}`}
                          >
                            {[1, 2, 3, 4].map((level) => (
                              <div
                                key={level}
                                className={cn(
                                  'h-1.5 rounded-full transition-colors',
                                  passwordStrength.score >= level
                                    ? passwordStrength.barColor
                                    : 'bg-slate-200'
                                )}
                              />
                            ))}
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500">
                              Password strength
                            </span>
                            <span
                              className={cn(
                                'font-semibold',
                                passwordStrength.textColor
                              )}
                            >
                              {passwordStrength.label}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="confirm-password">
                          Confirm new password
                        </Label>
                        <Input
                          id="confirm-password"
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          autoComplete="new-password"
                          className="mt-1.5"
                        />
                      </div>

                      <div className="pt-2">
                        <Button type="submit" disabled={isUpdatingPassword}>
                          {isUpdatingPassword ? (
                            <>
                              <Loader2
                                className="h-4 w-4 animate-spin"
                                aria-hidden="true"
                              />
                              Updating password
                            </>
                          ) : (
                            'Update password'
                          )}
                        </Button>
                      </div>
                    </form>
                  </section>

                  {/* Two-Factor Authentication */}
                  <section
                    aria-label="Two-factor authentication"
                    className="rounded-lg border border-slate-200 bg-white p-6"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <h2 className="text-base font-semibold text-slate-900">
                          Two-factor authentication
                        </h2>
                        <p className="text-sm text-slate-600 max-w-xl">
                          Add an extra layer of account protection by requiring a 6-digit verification code when signing in from an unrecognized device.
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-medium text-slate-600">
                          {twoFactorEnabled ? 'Enabled' : 'Disabled'}
                        </span>
                        <ToggleSwitch
                          id="toggle-two-factor"
                          checked={twoFactorEnabled}
                          disabled={isUpdating2fa}
                          onChange={handleToggle2fa}
                          label="Enable two-factor authentication"
                        />
                      </div>
                    </div>
                  </section>

                  {/* Active Sessions */}
                  <section
                    aria-label="Active sessions"
                    className="rounded-lg border border-slate-200 bg-white overflow-hidden"
                  >
                    <div className="border-b border-slate-200 px-6 py-4">
                      <h2 className="text-base font-semibold text-slate-900">
                        Active sessions
                      </h2>
                      <p className="mt-0.5 text-sm text-slate-600">
                        Devices currently signed in to your GrowthNest client account.
                      </p>
                    </div>

                    <div className="divide-y divide-slate-200">
                      {activeSessions.map((sess) => {
                        const isMobile = sess.deviceLabel
                          .toLowerCase()
                          .includes('iphone');
                        const isRevoking = loggingOutSessionId === sess.id;

                        return (
                          <div
                            key={sess.id}
                            className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex items-start gap-3">
                              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-600">
                                {isMobile ? (
                                  <Smartphone
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Monitor
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                )}
                              </div>

                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-sm font-semibold text-slate-900">
                                    {sess.deviceLabel}
                                  </p>
                                  {sess.isCurrent && (
                                    <>
                                      <span
                                        className="text-slate-300"
                                        aria-hidden="true"
                                      >
                                        ·
                                      </span>
                                      <span className="text-xs font-medium text-[#0F766E]">
                                        Current session
                                      </span>
                                    </>
                                  )}
                                </div>

                                <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                                  {sess.browser} · {sess.location} · IP{' '}
                                  {sess.ipAddress}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                                  Last active {formatDateIST(sess.lastActiveAt)}{' '}
                                  at {formatTimeIST(sess.lastActiveAt)}
                                </p>
                              </div>
                            </div>

                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleLogoutSession(sess)}
                              disabled={isRevoking}
                              className="self-start sm:self-center whitespace-nowrap shrink-0"
                            >
                              {isRevoking ? (
                                <>
                                  <Loader2
                                    className="h-3.5 w-3.5 animate-spin"
                                    aria-hidden="true"
                                  />
                                  Logging out
                                </>
                              ) : (
                                <>
                                  <LogOut
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  Log out
                                </>
                              )}
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </div>
              )}

              {/* TAB 3: NOTIFICATIONS */}
              {activeTab === 'notifications' && (
                <section
                  aria-label="Notification preferences"
                  className="rounded-lg border border-slate-200 bg-white p-6"
                >
                  <div className="border-b border-slate-200 pb-4">
                    <h2 className="text-lg font-semibold text-slate-900">
                      Notifications
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                      Choose which email alerts are sent to {profile.email || 'your account email'}.
                    </p>
                  </div>

                  <form onSubmit={handleSaveNotifications} className="mt-2">
                    <div className="divide-y divide-slate-200">
                      <div className="flex items-center justify-between gap-6 py-5">
                        <div>
                          <Label
                            htmlFor="notif-post-approval"
                            className="text-sm font-semibold text-slate-900"
                          >
                            Email alerts on post approval
                          </Label>
                          <p className="mt-0.5 text-sm text-slate-600">
                            Receive an email when a new post is submitted for approval or approved by your team.
                          </p>
                        </div>
                        <ToggleSwitch
                          id="notif-post-approval"
                          checked={notifications.emailOnPostApproval}
                          onChange={(next) =>
                            setNotifications((prev) => ({
                              ...prev,
                              emailOnPostApproval: next,
                            }))
                          }
                          label="Email alerts on post approval"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-6 py-5">
                        <div>
                          <Label
                            htmlFor="notif-failed-posts"
                            className="text-sm font-semibold text-slate-900"
                          >
                            Email alerts on failed posts
                          </Label>
                          <p className="mt-0.5 text-sm text-slate-600">
                            Get notified immediately if Facebook, Instagram, or WhatsApp rejects a scheduled post.
                          </p>
                        </div>
                        <ToggleSwitch
                          id="notif-failed-posts"
                          checked={notifications.emailOnFailedPosts}
                          onChange={(next) =>
                            setNotifications((prev) => ({
                              ...prev,
                              emailOnFailedPosts: next,
                            }))
                          }
                          label="Email alerts on failed posts"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-6 py-5">
                        <div>
                          <Label
                            htmlFor="notif-weekly-summary"
                            className="text-sm font-semibold text-slate-900"
                          >
                            Weekly summary email
                          </Label>
                          <p className="mt-0.5 text-sm text-slate-600">
                            Receive a Monday 9:00 AM IST digest with weekly reach, engagement rate, and upcoming posts.
                          </p>
                        </div>
                        <ToggleSwitch
                          id="notif-weekly-summary"
                          checked={notifications.emailWeeklySummary}
                          onChange={(next) =>
                            setNotifications((prev) => ({
                              ...prev,
                              emailWeeklySummary: next,
                            }))
                          }
                          label="Weekly summary email"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end border-t border-slate-200 pt-5">
                      <Button type="submit" disabled={isSavingNotifications}>
                        {isSavingNotifications ? (
                          <>
                            <Loader2
                              className="h-4 w-4 animate-spin"
                              aria-hidden="true"
                            />
                            Saving notifications
                          </>
                        ) : (
                          'Save notifications'
                        )}
                      </Button>
                    </div>
                  </form>
                </section>
              )}

              {/* TAB 4: BUSINESS DETAILS */}
              {activeTab === 'business' && (
                <section
                  aria-label="Business details"
                  className="rounded-lg border border-slate-200 bg-white p-6 space-y-5"
                >
                  <div className="border-b border-slate-200 pb-4">
                    <h2 className="text-lg font-semibold text-slate-900">
                      Business details
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                      Manage your company name, industry, brand voice, website, and GST billing profile.
                    </p>
                  </div>

                  <div className="rounded-md border border-slate-200 bg-slate-50/70 p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {session?.user.businessName ?? 'SpiceCraft Foods Pvt. Ltd.'}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        Edit your business profile, brand tone, target cities, and logo on the dedicated Business Profile page.
                      </p>
                    </div>

                    <Button asChild className="whitespace-nowrap shrink-0">
                      <Link to="/settings/business-profile">
                        Open business profile
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-1">
                    <Link
                      to="/settings/posting-preferences"
                      className="flex items-center justify-between rounded-md border border-slate-200 p-4 text-sm hover:border-[#0F766E] transition-colors"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          Posting preferences
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Preferred days, IST time slots, and languages
                        </p>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 text-slate-400 shrink-0"
                        aria-hidden="true"
                      />
                    </Link>

                    <Link
                      to="/onboarding/social-accounts"
                      className="flex items-center justify-between rounded-md border border-slate-200 p-4 text-sm hover:border-[#0F766E] transition-colors"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          Connected channels
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Facebook Page, Instagram Business, WhatsApp
                        </p>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 text-slate-400 shrink-0"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </section>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Toast Confirmation */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 w-full max-w-sm rounded-lg border border-emerald-200 bg-white p-4 shadow-lg"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="h-5 w-5 mt-0.5 shrink-0 text-[#0F766E]"
              aria-hidden="true"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900">
                {toast.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                {toast.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Close notification"
              className="p-0.5 text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
