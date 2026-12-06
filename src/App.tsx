import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BusinessProfileOnboardingPage } from '@/src/pages/BusinessProfileOnboardingPage';
import { DashboardPage } from '@/src/pages/DashboardPage';
import { ForgotPasswordPage } from '@/src/pages/ForgotPasswordPage';
import { LoginPage } from '@/src/pages/LoginPage';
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
        <Route
          path="/onboarding/business-profile"
          element={<BusinessProfileOnboardingPage />}
        />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
