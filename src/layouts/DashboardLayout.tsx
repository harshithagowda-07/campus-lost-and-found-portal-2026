import React from 'react';
import { NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Bell,
  User,
  ShieldCheck,
  PlusCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const DashboardLayout: React.FC = () => {
  const { profile, isAdmin, isStaff, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-campus-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!profile) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  // Keep Admin strictly separated in Admin Console
  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const roleDashboardPath = isStaff ? '/staff/dashboard' : '/student/dashboard';

  const navItems = [
    { label: isStaff ? 'Staff Dashboard' : 'Student Dashboard', to: roleDashboardPath, icon: LayoutDashboard },
    { label: 'My Submissions', to: '/my-reports', icon: FileText },
    { label: 'Notifications', to: '/notifications', icon: Bell },
    { label: 'Account Profile', to: '/profile', icon: User },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs sticky top-24">
            {/* User Quick Info */}
            <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-100">
              <div className="w-12 h-12 rounded-xl bg-campus-100 text-campus-700 font-bold text-lg flex items-center justify-center shrink-0">
                {profile.full_name?.charAt(0) || 'U'}
              </div>
              <div className="overflow-hidden">
                <h2 className="font-semibold text-slate-900 text-sm truncate">{profile.full_name}</h2>
                <p className="text-xs text-slate-500 truncate">{profile.email}</p>
                <span
                  className={`inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                    isStaff ? 'bg-blue-50 text-blue-700' : 'bg-campus-50 text-campus-700'
                  }`}
                >
                  {profile.role} account
                </span>
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === roleDashboardPath}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-campus-50 text-campus-700 font-semibold shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            {/* Only Two Report Options */}
            <div className="pt-5 mt-5 border-t border-slate-100 space-y-2">
              <NavLink
                to="/report/lost"
                className="flex items-center justify-center gap-2 w-full py-2.5 px-3 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-xs"
              >
                <PlusCircle className="w-4 h-4" /> Report Lost Item
              </NavLink>
              <NavLink
                to="/report/found"
                className="flex items-center justify-center gap-2 w-full py-2.5 px-3 text-xs font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-xs"
              >
                <ShieldCheck className="w-4 h-4" /> Report Found Item
              </NavLink>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="flex-1 min-w-0">
          <Outlet />
        </section>
      </div>
    </div>
  );
};
