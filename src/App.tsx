import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { RootLayout } from './layouts/RootLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { AdminLayout } from './layouts/AdminLayout';

// Public & Auth Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';

// Role-Separated User Dashboards & Reporting Pages
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { StaffDashboardPage } from './pages/StaffDashboardPage';
import { ReportLostPage } from './pages/ReportLostPage';
import { ReportFoundPage } from './pages/ReportFoundPage';
import { MyReportsPage } from './pages/MyReportsPage';
import { ItemDetailPage } from './pages/ItemDetailPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';

// Admin Console Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminComparePage } from './pages/admin/AdminComparePage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';

// Legal & System Pages
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { NotFoundPage } from './pages/NotFoundPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 3,
      retry: 1,
    },
  },
});

const RoleDashboardRedirect: React.FC = () => {
  const { profile, isAdmin, isStaff, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-campus-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!profile) return <Navigate to="/login" replace />;
  if (isAdmin) return <Navigate to="/admin" replace />;
  return <Navigate to={isStaff ? '/staff/dashboard' : '/student/dashboard'} replace />;
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<RootLayout />}>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />

              {/* Private Report Submission & Own-Report Detail Routes */}
              <Route path="/report/lost" element={<ReportLostPage />} />
              <Route path="/report/found" element={<ReportFoundPage />} />
              <Route path="/items/:id" element={<ItemDetailPage />} />

              {/* Role-Separated Student & Staff Dashboards */}
              <Route path="/dashboard" element={<RoleDashboardRedirect />} />
              <Route element={<DashboardLayout />}>
                <Route path="/student/dashboard" element={<StudentDashboardPage />} />
                <Route path="/staff/dashboard" element={<StaffDashboardPage />} />
                <Route path="/my-reports" element={<MyReportsPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>

              {/* Separate Administrator Control Panel */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
                <Route path="compare" element={<AdminComparePage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="audit-logs" element={<AdminAuditLogsPage />} />
              </Route>

              {/* Legacy public browse paths redirected safely for privacy */}
              <Route path="/browse" element={<Navigate to="/dashboard" replace />} />
              <Route path="/lost" element={<Navigate to="/dashboard" replace />} />
              <Route path="/found" element={<Navigate to="/dashboard" replace />} />
              <Route path="/claims" element={<Navigate to="/dashboard" replace />} />

              {/* Fallback 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
