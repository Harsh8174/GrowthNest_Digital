import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, LogOut } from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { BusinessProfileForm } from '@/src/components/BusinessProfileForm';
import { Alert, AlertDescription } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { clearAuthSession, getAuthSession } from '@/src/services/api';

export function BusinessProfileSettingsPage() {
  const navigate = useNavigate();
  const session = getAuthSession();
  const [savedNotice, setSavedNotice] = useState(false);

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <BrandMark variant="dark" size="sm" />

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link
              to="/dashboard"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Dashboard
            </Link>
            <Link
              to="/settings/business-profile"
              className="text-slate-900 hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Business profile
            </Link>
            <Link
              to="/settings/posting-preferences"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Posting preferences
            </Link>
            <Link
              to="/subscription"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Subscription
            </Link>
            <Link
              to="/settings"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Account settings
            </Link>
          </nav>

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

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-5">
        {savedNotice && (
          <Alert variant="success">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
            <AlertDescription>
              Your business profile settings have been updated.
            </AlertDescription>
          </Alert>
        )}

        <BusinessProfileForm
          mode="settings"
          onBack={() => navigate('/dashboard')}
          onSuccess={() => {
            setSavedNotice(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </main>
    </div>
  );
}
