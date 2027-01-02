import { Route, Routes, Navigate } from 'react-router-dom';
import { GuestRoute } from "../features/auth/guards/GuestRoute";
import { ProtectedRoute } from "../features/auth/guards/ProtectedRoute";
import { AppLayout } from "../layouts/AppLayout";
import { ChangePasswordPage } from "../pages/ChangePasswordPage";
import { ForgotPasswordPage } from "../pages/ForgotPasswordPage";
import { LoginPage } from "../pages/LoginPage";
import { ProfilePage } from "../pages/ProfilePage";
import { RegisterPage } from "../pages/RegisterPage";
import { ResetPasswordPage } from "../pages/ResetPasswordPage";
import { SettingsPage } from "../pages/SettingsPage";
import { PrivacyPolicyPage } from "../pages/PrivacyPolicyPage";
import { AdminRoute } from "../routes/AdminRoute";
import { AdminDashboardPage } from "../pages/admin/AdminDashboardPage";
import { AccountLifecyclePage } from '../pages/AccountLifecyclePage';
import { Home } from '../pages/Home';
import { VerifyEmailPage } from '../pages/VerifyEmailPage';

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/change-password" element={<ChangePasswordPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/account-lifecycle" element={<AccountLifecyclePage />} />

          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}