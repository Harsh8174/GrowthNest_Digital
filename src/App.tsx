import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AcceptInvitationPage } from '@/src/pages/AcceptInvitationPage';
import { BusinessProfileOnboardingPage } from '@/src/pages/BusinessProfileOnboardingPage';
import { BusinessProfileSettingsPage } from '@/src/pages/BusinessProfileSettingsPage';
import { ConnectSocialAccountsPage } from '@/src/pages/ConnectSocialAccountsPage';
import { ConnectWhatsAppPage } from '@/src/pages/ConnectWhatsAppPage';
import { DashboardPage } from '@/src/pages/DashboardPage';
import { ForgotPasswordPage } from '@/src/pages/ForgotPasswordPage';
import { LoginPage } from '@/src/pages/LoginPage';
import { PostingPreferencesPage } from '@/src/pages/PostingPreferencesPage';
import { ResetPasswordPage } from '@/src/pages/ResetPasswordPage';
import { SignUpPage } from '@/src/pages/SignUpPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/register" element={<SignUpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        <Route path="/accept-invitation" element={<AcceptInvitationPage />} />
        <Route
          path="/accept-invitation/:token"
          element={<AcceptInvitationPage />}
        />
        <Route path="/invite" element={<AcceptInvitationPage />} />
        <Route path="/invite/:token" element={<AcceptInvitationPage />} />
        <Route
          path="/onboarding/business-profile"
          element={<BusinessProfileOnboardingPage />}
        />
        <Route
          path="/onboarding/social-accounts"
          element={<ConnectSocialAccountsPage />}
        />
        <Route
          path="/connect-accounts"
          element={<ConnectSocialAccountsPage />}
        />
        <Route
          path="/onboarding/whatsapp"
          element={<ConnectWhatsAppPage />}
        />
        <Route path="/connect-whatsapp" element={<ConnectWhatsAppPage />} />
        <Route
          path="/onboarding/posting-preferences"
          element={<PostingPreferencesPage />}
        />
        <Route
          path="/posting-preferences"
          element={<PostingPreferencesPage />}
        />
        <Route
          path="/settings/business-profile"
          element={<BusinessProfileSettingsPage />}
        />
        <Route
          path="/settings/posting-preferences"
          element={<PostingPreferencesPage />}
        />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
