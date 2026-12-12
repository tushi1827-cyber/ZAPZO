import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { ProtectedRoute, AdminRoute, AdminPermissionRoute } from '@/components/ProtectedRoute';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { FullPageSpinner } from '@/components/ui/Feedback';
const LandingPage = lazy(() => import('@/pages/LandingPage').then(m => ({ default: m.LandingPage })));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

const LoginPage = lazy(() => import('@/pages/auth/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage').then(m => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage').then(m => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage').then(m => ({ default: m.ResetPasswordPage })));
const AuthCallbackPage = lazy(() => import('@/pages/auth/AuthCallbackPage').then(m => ({ default: m.AuthCallbackPage })));
const VerifyEmailPage = lazy(() => import('@/pages/auth/VerifyEmailPage').then(m => ({ default: m.VerifyEmailPage })));

const DashboardLayout = lazy(() => import('@/components/DashboardLayout').then(m => ({ default: m.DashboardLayout })));
const MyAccountPage = lazy(() => import('@/pages/dashboard/MyAccountPage').then(m => ({ default: m.MyAccountPage })));
const HomePage = lazy(() => import('@/pages/dashboard/HomePage').then(m => ({ default: m.HomePage })));
const MySubmissionsPage = lazy(() => import('@/pages/dashboard/MySubmissionsPage').then(m => ({ default: m.MySubmissionsPage })));
const TaskDetailPage = lazy(() => import('@/pages/dashboard/TaskDetailPage').then(m => ({ default: m.TaskDetailPage })));
const WalletPage = lazy(() => import('@/pages/dashboard/WalletPage').then(m => ({ default: m.WalletPage })));
const ReferralsPage = lazy(() => import('@/pages/dashboard/ReferralsPage').then(m => ({ default: m.ReferralsPage })));
const WithdrawPage = lazy(() => import('@/pages/dashboard/WithdrawPage').then(m => ({ default: m.WithdrawPage })));
const NotificationsPage = lazy(() => import('@/pages/dashboard/NotificationsPage').then(m => ({ default: m.NotificationsPage })));
const DashboardSupportPage = lazy(() => import('@/pages/dashboard/SupportPage').then(m => ({ default: m.SupportPage })));
const FeedbackPage = lazy(() => import('@/pages/dashboard/FeedbackPage').then(m => ({ default: m.FeedbackPage })));
const TicketDetailPage = lazy(() => import('@/pages/dashboard/TicketDetailPage').then(m => ({ default: m.TicketDetailPage })));

const AdminLayout = lazy(() => import('@/components/AdminLayout').then(m => ({ default: m.AdminLayout })));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const AdminUsersPage = lazy(() => import('@/pages/admin/AdminUsersPage').then(m => ({ default: m.AdminUsersPage })));
const AdminTasksPage = lazy(() => import('@/pages/admin/AdminTasksPage').then(m => ({ default: m.AdminTasksPage })));
const AdminSubmissionsPage = lazy(() => import('@/pages/admin/AdminSubmissionsPage').then(m => ({ default: m.AdminSubmissionsPage })));
const AdminWithdrawalsPage = lazy(() => import('@/pages/admin/AdminWithdrawalsPage').then(m => ({ default: m.AdminWithdrawalsPage })));
const AdminReferralsPage = lazy(() => import('@/pages/admin/AdminReferralsPage').then(m => ({ default: m.AdminReferralsPage })));
const AdminTransactionsPage = lazy(() => import('@/pages/admin/AdminTransactionsPage').then(m => ({ default: m.AdminTransactionsPage })));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage').then(m => ({ default: m.AdminSettingsPage })));
const AdminAuditLogsPage = lazy(() => import('@/pages/admin/AdminAuditLogsPage').then(m => ({ default: m.AdminAuditLogsPage })));
const AdminFraudPage = lazy(() => import('@/pages/admin/AdminFraudPage').then(m => ({ default: m.AdminFraudPage })));
const AdminSupportPage = lazy(() => import('@/pages/admin/AdminSupportPage').then(m => ({ default: m.AdminSupportPage })));
const AdminTicketDetailPage = lazy(() => import('@/pages/admin/AdminTicketDetailPage').then(m => ({ default: m.AdminTicketDetailPage })));
const AdminHomepageEditorPage = lazy(() => import('@/pages/admin/AdminHomepageEditorPage').then(m => ({ default: m.AdminHomepageEditorPage })));
const AdminEmailTestPage = lazy(() => import('@/pages/admin/AdminEmailTestPage').then(m => ({ default: m.AdminEmailTestPage })));
const AdminFeedbackPage = lazy(() => import('@/pages/admin/AdminFeedbackPage').then(m => ({ default: m.AdminFeedbackPage })));
const AdminFeedbackDetailPage = lazy(() => import('@/pages/admin/AdminFeedbackDetailPage').then(m => ({ default: m.AdminFeedbackDetailPage })));
const AdminRolesPage = lazy(() => import('@/pages/admin/AdminRolesPage').then(m => ({ default: m.AdminRolesPage })));

const TermsPage = lazy(() => import('@/pages/legal/LegalPages').then(m => ({ default: m.TermsPage })));
const PrivacyPage = lazy(() => import('@/pages/legal/LegalPages').then(m => ({ default: m.PrivacyPage })));
const WithdrawalPolicyPage = lazy(() => import('@/pages/legal/LegalPages').then(m => ({ default: m.WithdrawalPolicyPage })));
const ResponsibleEarningPage = lazy(() => import('@/pages/legal/LegalPages').then(m => ({ default: m.ResponsibleEarningPage })));
const ContactPage = lazy(() => import('@/pages/legal/LegalPages').then(m => ({ default: m.ContactPage })));
const SupportPage = lazy(() => import('@/pages/legal/LegalPages').then(m => ({ default: m.SupportPage })));
const AboutPage = lazy(() => import('@/pages/legal/LegalPages').then(m => ({ default: m.AboutPage })));

function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<FullPageSpinner message="Loading..." />}>
            <Routes>
              {/* Public landing */}
              <Route path="/" element={<LandingLayout><LandingPage /></LandingLayout>} />

              {/* Legal pages */}
              <Route path="/about" element={<AboutPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/withdrawal-policy" element={<WithdrawalPolicyPage />} />
              <Route path="/responsible-earning" element={<ResponsibleEarningPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/support" element={<SupportPage />} />

              {/* Auth */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/auth/callback" element={<AuthCallbackPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />

              {/* User dashboard (protected) */}
              <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<HomePage />} />
                <Route path="home" element={<HomePage />} />
                <Route path="account" element={<MyAccountPage />} />
                <Route path="tasks" element={<Navigate to="/dashboard/home" replace />} />
                <Route path="offers" element={<Navigate to="/dashboard/home" replace />} />
                <Route path="submissions" element={<MySubmissionsPage />} />
                <Route path="tasks/:id" element={<TaskDetailPage />} />
                <Route path="wallet" element={<WalletPage />} />
                <Route path="referrals" element={<ReferralsPage />} />
                <Route path="withdraw" element={<WithdrawPage />} />
                <Route path="profile" element={<Navigate to="/dashboard/account?tab=profile" replace />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="support" element={<DashboardSupportPage />} />
                <Route path="support/:id" element={<TicketDetailPage />} />
                <Route path="feedback" element={<FeedbackPage />} />
              </Route>

              {/* Admin panel (protected + admin) */}
              <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="users" element={<AdminPermissionRoute permission="users"><AdminUsersPage /></AdminPermissionRoute>} />
                <Route path="tasks" element={<AdminPermissionRoute permission="tasks"><AdminTasksPage /></AdminPermissionRoute>} />
                <Route path="submissions" element={<AdminPermissionRoute permission="submissions"><AdminSubmissionsPage /></AdminPermissionRoute>} />
                <Route path="withdrawals" element={<AdminPermissionRoute permission="withdrawals"><AdminWithdrawalsPage /></AdminPermissionRoute>} />
                <Route path="referrals" element={<AdminPermissionRoute permission="referrals"><AdminReferralsPage /></AdminPermissionRoute>} />
                <Route path="transactions" element={<AdminPermissionRoute permission="transactions"><AdminTransactionsPage /></AdminPermissionRoute>} />
                <Route path="settings" element={<AdminPermissionRoute permission="settings"><AdminSettingsPage /></AdminPermissionRoute>} />
                <Route path="audit-logs" element={<AdminPermissionRoute permission="audit_logs"><AdminAuditLogsPage /></AdminPermissionRoute>} />
                <Route path="fraud" element={<AdminPermissionRoute permission="fraud"><AdminFraudPage /></AdminPermissionRoute>} />
                <Route path="support" element={<AdminPermissionRoute permission="support"><AdminSupportPage /></AdminPermissionRoute>} />
                <Route path="support/:id" element={<AdminPermissionRoute permission="support"><AdminTicketDetailPage /></AdminPermissionRoute>} />
                <Route path="homepage" element={<AdminPermissionRoute permission="homepage"><AdminHomepageEditorPage /></AdminPermissionRoute>} />
                <Route path="email-test" element={<AdminPermissionRoute permission="email_test"><AdminEmailTestPage /></AdminPermissionRoute>} />
                <Route path="feedback" element={<AdminPermissionRoute permission="feedback"><AdminFeedbackPage /></AdminPermissionRoute>} />
                <Route path="feedback/:id" element={<AdminPermissionRoute permission="feedback"><AdminFeedbackDetailPage /></AdminPermissionRoute>} />
                <Route path="roles" element={<AdminPermissionRoute permission="roles"><AdminRolesPage /></AdminPermissionRoute>} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
