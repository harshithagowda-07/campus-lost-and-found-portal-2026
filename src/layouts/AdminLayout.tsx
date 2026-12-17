import React from 'react';
import { NavLink, Outlet, Link, Navigate } from 'react-router-dom';
import {
  BarChart3,
  FileCheck,
  GitCompare,
  Users,
  History,
  ShieldAlert,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const AdminLayout: React.FC = () => {
  const { profile, role, isAdmin, isStaff, loading, signOut } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!profile) {
    return <Navigate to="/admin/login" replace />;
  }

  // Strict security guard: Students and Staff must NEVER access the Admin Dashboard
  if (!isAdmin) {
    const returnPath = isStaff ? '/staff/dashboard' : '/student/dashboard';
    return (
      <div className="max-w-xl mx-auto my-20 p-8 bg-white rounded-2xl border border-rose-200 text-center shadow-lg">
        <div className="w-14 h-14 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Access Denied — Admin Only</h2>
        <p className="text-sm text-slate-600 mb-6 leading-relaxed">
          The Admin Dashboard is strictly restricted to authorized Campus Administrators. Your
          signed-in account ({profile.email}) has <strong>{role}</strong> access and cannot view
          campus-wide reports or verification tools.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to={returnPath}
            className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-campus-600 hover:bg-campus-700 text-white transition-colors"
          >
            Return to My Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const adminNavItems = [
    { label: 'Admin Dashboard', to: '/admin', icon: BarChart3, end: true },
    { label: 'All Lost & Found Reports', to: '/admin/reports', icon: FileCheck, end: false },
    { label: 'Compare & Match', to: '/admin/compare', icon: GitCompare, end: false },
    { label: 'User Directory', to: '/admin/users', icon: Users, end: false },
    { label: 'Audit Trail', to: '/admin/audit-logs', icon: History, end: false },
  ];

  return (
    <div className="bg-slate-100/60 min-h-[calc(100vh-4rem)]">
      {/* Admin Header */}
      <div className="bg-indigo-950 text-white border-b border-indigo-900 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-800/80 text-indigo-300">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">Campus Administrative Console</h1>
              <p className="text-xs text-indigo-300">
                Report Verification, Lost/Found Comparison, Owner Verification & Handover Desk
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="bg-indigo-900 text-indigo-200 px-3 py-1 rounded-full border border-indigo-800">
              Admin: <strong>{profile.full_name}</strong>
            </span>
            <button
              onClick={() => signOut()}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-900/80 hover:bg-indigo-800 text-indigo-200 hover:text-white transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Admin Navigation */}
          <aside className="w-full lg:w-64 shrink-0">
            <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-xs sticky top-24">
              <div className="px-3 py-2 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Admin Modules
              </div>
              <nav className="space-y-1">
                {adminNavItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-indigo-50 text-indigo-900 font-semibold shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0 text-indigo-600" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Admin Content Area */}
          <main className="flex-1 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
