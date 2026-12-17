import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Bell,
  User,
  Menu,
  X,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  FileText,
  ShieldAlert,
  Lock,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { notificationService } from '../../services/notificationService';

export const Navbar: React.FC = () => {
  const { profile, role, isAdmin, isStaff, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (profile?.id) {
      notificationService
        .getUserNotifications(profile.id)
        .then((list) => {
          setUnreadCount(list.filter((n) => !n.read_at).length);
        })
        .catch(() => setUnreadCount(0));
    } else {
      setUnreadCount(0);
    }
  }, [profile?.id, location.pathname]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const dashboardPath = isAdmin
    ? '/admin'
    : isStaff
    ? '/staff/dashboard'
    : '/student/dashboard';

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to={profile ? dashboardPath : '/'} className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-campus-600 group-hover:bg-campus-700 flex items-center justify-center text-white shadow-sm transition-colors">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold text-slate-900 tracking-tight text-base sm:text-lg flex items-center gap-1.5 leading-none">
                <span>Campus</span>
                <span className="text-campus-600">Lost & Found</span>
              </div>
              <span className="text-[11px] font-medium text-slate-600 uppercase tracking-wider block mt-0.5">
                Secure Campus Portal
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-2">
            {profile && !isAdmin && (
              <>
                <Link
                  to={dashboardPath}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive(dashboardPath)
                      ? 'bg-campus-50 text-campus-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {isStaff ? 'Staff Dashboard' : 'Student Dashboard'}
                </Link>
                <Link
                  to="/my-reports"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/my-reports')
                      ? 'bg-campus-50 text-campus-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  My Submissions
                </Link>
              </>
            )}

            {isAdmin && (
              <>
                <Link
                  to="/admin"
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    location.pathname === '/admin'
                      ? 'bg-indigo-900 text-white shadow-xs'
                      : 'text-indigo-700 bg-indigo-50 hover:bg-indigo-100'
                  }`}
                >
                  <ShieldAlert className="w-4 h-4" />
                  Admin Dashboard
                </Link>
                <Link
                  to="/admin/reports"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/admin/reports')
                      ? 'bg-indigo-50 text-indigo-900 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  All Reports
                </Link>
                <Link
                  to="/admin/compare"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/admin/compare')
                      ? 'bg-indigo-50 text-indigo-900 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Compare & Match
                </Link>
              </>
            )}
          </nav>

          {/* Right Action Controls */}
          <div className="hidden md:flex items-center space-x-3">
            {profile ? (
              <div className="flex items-center space-x-2">
                {!isAdmin && (
                  <Link
                    to="/notifications"
                    className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                    title="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </Link>
                )}

                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-campus-100 text-campus-700 font-semibold text-xs flex items-center justify-center">
                      {profile.full_name?.charAt(0) || 'U'}
                    </div>
                    <div className="text-left text-xs max-w-[140px] truncate hidden lg:block">
                      <p className="font-semibold text-slate-900 truncate">{profile.full_name}</p>
                      <span className="text-[10px] text-slate-600 capitalize">{role}</span>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="font-semibold text-slate-900 text-sm truncate">{profile.full_name}</p>
                        <p className="text-xs text-slate-600 truncate">{profile.email}</p>
                        <span className="mt-1 inline-block text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                          {role} account
                        </span>
                      </div>

                      <div className="py-1">
                        <Link
                          to={dashboardPath}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <LayoutDashboard className="w-4 h-4 text-slate-400" /> Dashboard
                        </Link>
                        {!isAdmin && (
                          <>
                            <Link
                              to="/my-reports"
                              className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                            >
                              <FileText className="w-4 h-4 text-slate-400" /> My Submissions
                            </Link>
                            <Link
                              to="/profile"
                              className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                            >
                              <User className="w-4 h-4 text-slate-400" /> Account Profile
                            </Link>
                          </>
                        )}
                      </div>

                      <div className="border-t border-slate-100 pt-1">
                        <button
                          onClick={handleSignOut}
                          className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
                        >
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Student / Staff Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-campus-600 hover:bg-campus-700 rounded-lg shadow-xs transition-colors"
                >
                  Register
                </Link>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-indigo-900 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" /> Admin Login
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center space-x-2">
            {profile && !isAdmin && (
              <Link
                to="/notifications"
                className="relative p-2 text-slate-600"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3">
          {profile ? (
            <>
              <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-200">
                <div>
                  <p className="font-semibold text-slate-900 text-sm">{profile.full_name}</p>
                  <p className="text-xs text-slate-500">{profile.email}</p>
                  <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider text-campus-700 bg-campus-50 px-2 py-0.5 rounded">
                    {role}
                  </span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="text-xs text-rose-600 font-semibold px-2.5 py-1.5 rounded bg-rose-50"
                >
                  Sign Out
                </button>
              </div>

              {isAdmin ? (
                <div className="space-y-1">
                  <Link
                    to="/admin"
                    className="block px-3 py-2 rounded-lg text-sm font-semibold text-indigo-700 bg-indigo-50"
                  >
                    Admin Dashboard
                  </Link>
                  <Link
                    to="/admin/reports"
                    className="block px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
                  >
                    All Reports
                  </Link>
                  <Link
                    to="/admin/compare"
                    className="block px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Compare & Match
                  </Link>
                  <Link
                    to="/admin/users"
                    className="block px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
                  >
                    User Directory
                  </Link>
                </div>
              ) : (
                <div className="space-y-1">
                  <Link
                    to={dashboardPath}
                    className="block px-3 py-2 rounded-lg text-sm font-semibold text-campus-700 bg-campus-50"
                  >
                    {isStaff ? 'Staff Dashboard' : 'Student Dashboard'}
                  </Link>
                  <Link
                    to="/my-reports"
                    className="block px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
                  >
                    My Submissions
                  </Link>
                  <Link
                    to="/notifications"
                    className="block px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Notifications
                  </Link>
                  <Link
                    to="/profile"
                    className="block px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Account Profile
                  </Link>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-2 pt-2">
              <Link
                to="/login"
                className="block w-full py-2.5 text-center text-sm font-semibold border border-slate-200 rounded-lg text-slate-700"
              >
                Student / Staff Login
              </Link>
              <Link
                to="/register"
                className="block w-full py-2.5 text-center text-sm font-semibold bg-campus-600 text-white rounded-lg"
              >
                Create Account
              </Link>
              <Link
                to="/admin/login"
                className="block w-full py-2.5 text-center text-xs font-semibold bg-indigo-50 text-indigo-900 border border-indigo-200 rounded-lg"
              >
                Admin Portal Login
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
