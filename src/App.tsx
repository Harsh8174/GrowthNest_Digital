import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AcceptInvitationPage } from '@/src/pages/AcceptInvitationPage';
import { AdminAutomationHealthPage } from '@/src/pages/AdminAutomationHealthPage';
import { AdminClientDetailPage } from '@/src/pages/AdminClientDetailPage';
import { AdminClientsPage } from '@/src/pages/AdminClientsPage';
import { BusinessProfileOnboardingPage } from '@/src/pages/BusinessProfileOnboardingPage';
import { BusinessProfileSettingsPage } from '@/src/pages/BusinessProfileSettingsPage';
import { CaseStudiesPage } from '@/src/pages/CaseStudiesPage';
import { CaseStudyDetailPage } from '@/src/pages/CaseStudyDetailPage';
import { ConnectSocialAccountsPage } from '@/src/pages/ConnectSocialAccountsPage';
import { ConnectWhatsAppPage } from '@/src/pages/ConnectWhatsAppPage';
import { ContactPage } from '@/src/pages/ContactPage';
import { ContentCalendarPage } from '@/src/pages/ContentCalendarPage';
import { CreatePostPage } from '@/src/pages/CreatePostPage';
import { DashboardPage } from '@/src/pages/DashboardPage';
import { ForgotPasswordPage } from '@/src/pages/ForgotPasswordPage';
import { InvoicesPage } from '@/src/pages/InvoicesPage';
import { LandingPage } from '@/src/pages/LandingPage';
import { LoginPage } from '@/src/pages/LoginPage';
import { MediaLibraryPage } from '@/src/pages/MediaLibraryPage';
import { MonthlyReportPage } from '@/src/pages/MonthlyReportPage';
import { OnboardingChecklistPage } from '@/src/pages/OnboardingChecklistPage';
import { PostDetailPage } from '@/src/pages/PostDetailPage';
import { PostHistoryPage } from '@/src/pages/PostHistoryPage';
import { PostingPreferencesPage } from '@/src/pages/PostingPreferencesPage';
import { PricingPage } from '@/src/pages/PricingPage';
import { PrivacyPolicyPage } from '@/src/pages/PrivacyPolicyPage';
import { ResetPasswordPage } from '@/src/pages/ResetPasswordPage';
import { SettingsPage } from '@/src/pages/SettingsPage';
import { SignUpPage } from '@/src/pages/SignUpPage';
import { SubscriptionPage } from '@/src/pages/SubscriptionPage';
import { TermsOfServicePage } from '@/src/pages/TermsOfServicePage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/home" element={<LandingPage />} />
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/plans" element={<PricingPage />} />
        <Route path="/case-studies" element={<CaseStudiesPage />} />
        <Route path="/case-studies/:slug" element={<CaseStudyDetailPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/book-demo" element={<ContactPage />} />
        <Route path="/demo" element={<ContactPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsOfServicePage />} />
        <Route path="/terms-of-service" element={<TermsOfServicePage />} />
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
        <Route path="/onboarding" element={<OnboardingChecklistPage />} />
        <Route
          path="/onboarding/checklist"
          element={<OnboardingChecklistPage />}
        />
        <Route
          path="/onboarding/complete"
          element={<OnboardingChecklistPage />}
        />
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
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/account/settings" element={<SettingsPage />} />
        <Route
          path="/settings/business-profile"
          element={<BusinessProfileSettingsPage />}
        />
        <Route
          path="/settings/posting-preferences"
          element={<PostingPreferencesPage />}
        />
        <Route path="/subscription" element={<SubscriptionPage />} />
        <Route path="/settings/subscription" element={<SubscriptionPage />} />
        <Route path="/billing" element={<SubscriptionPage />} />
        <Route path="/invoices" element={<InvoicesPage />} />
        <Route path="/billing/invoices" element={<InvoicesPage />} />
        <Route path="/calendar" element={<ContentCalendarPage />} />
        <Route path="/history" element={<PostHistoryPage />} />
        <Route path="/post-history" element={<PostHistoryPage />} />
        <Route path="/media" element={<MediaLibraryPage />} />
        <Route path="/media-library" element={<MediaLibraryPage />} />
        <Route path="/reports/monthly" element={<MonthlyReportPage />} />
        <Route path="/reports" element={<MonthlyReportPage />} />
        <Route path="/monthly-report" element={<MonthlyReportPage />} />
        <Route path="/posts/new" element={<CreatePostPage />} />
        <Route path="/create-post" element={<CreatePostPage />} />
        <Route path="/posts/:id" element={<PostDetailPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/admin" element={<AdminClientsPage />} />
        <Route path="/admin/clients" element={<AdminClientsPage />} />
        <Route path="/admin/clients/:id" element={<AdminClientDetailPage />} />
        <Route path="/admin/automation" element={<AdminAutomationHealthPage />} />
        <Route
          path="/admin/automation-health"
          element={<AdminAutomationHealthPage />}
        />
        <Route path="/admin/health" element={<AdminAutomationHealthPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
