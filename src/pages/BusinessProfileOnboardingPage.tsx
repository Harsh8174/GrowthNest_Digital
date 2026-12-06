import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { BusinessProfileForm } from '@/src/components/BusinessProfileForm';
import { Button } from '@/src/components/ui/button';
import { clearAuthSession, getAuthSession } from '@/src/services/api';

export function BusinessProfileOnboardingPage() {
  const navigate = useNavigate();
  const session = getAuthSession();

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login', { replace: true });
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/signup');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <BrandMark variant="dark" size="sm" />
          <span className="hidden sm:inline text-sm text-slate-600 tabular-nums">
            Onboarding · Step 1 of 4
          </span>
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
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <BusinessProfileForm
          mode="onboarding"
          onBack={handleBack}
          onSuccess={() => {
            navigate('/onboarding/social-accounts');
          }}
        />
      </main>
    </div>
  );
}
