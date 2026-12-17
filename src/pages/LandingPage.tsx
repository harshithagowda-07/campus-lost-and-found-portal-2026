import React from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  ShieldCheck,
  Lock,
  Building,
  Camera,
  UserCheck,
  ArrowRight,
  GitCompare,
  CheckCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const LandingPage: React.FC = () => {
  const { profile, isAdmin, isStaff } = useAuth();

  const dashboardPath = isAdmin
    ? '/admin'
    : isStaff
    ? '/staff/dashboard'
    : '/student/dashboard';

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-indigo-950 via-indigo-900 to-slate-900 text-white pt-16 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#818cf8_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-indigo-200 border border-white/15 text-xs font-semibold backdrop-blur-md">
            <Building className="w-3.5 h-3.5" />
            <span>Official Central Campus Lost & Found Portal</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight sm:leading-none">
            Lost Something on Campus? <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-white to-blue-200">
              Report Safely & Privately.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-indigo-100/90 max-w-2xl mx-auto font-normal leading-relaxed">
            A secure, privacy-first portal for students and staff to report lost or found
            belongings with photographic evidence. Only authorized Campus Administration reviews,
            compares, and verifies ownership before return.
          </p>

          {/* Main Action Buttons */}
          {profile ? (
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-campus-950 hover:bg-indigo-50 font-bold text-sm shadow-md transition-all hover:scale-[1.02]"
              >
                Open {isAdmin ? 'Admin Console' : isStaff ? 'Staff Dashboard' : 'Student Dashboard'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              {!isAdmin && (
                <>
                  <Link
                    to="/report/lost"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white font-bold text-sm border border-indigo-500 shadow-md transition-all"
                  >
                    <PlusCircle className="w-4 h-4" />
                    Report Lost Item
                  </Link>
                  <Link
                    to="/report/found"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md transition-all"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Report Found Item
                  </Link>
                </>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white text-campus-950 hover:bg-indigo-50 font-bold text-sm shadow-md transition-all hover:scale-[1.02]"
              >
                <UserCheck className="w-4 h-4 text-campus-600" />
                Student / Staff Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md transition-all hover:scale-[1.02]"
              >
                Create Campus Account
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-indigo-800/80 hover:bg-indigo-700/80 text-white font-semibold text-sm border border-indigo-700 backdrop-blur-sm transition-colors"
              >
                <Lock className="w-4 h-4" />
                Admin Portal
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Highlights Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 p-6 flex items-start gap-4">
            <div className="p-3 rounded-xl bg-indigo-50 text-indigo-700 shrink-0">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Complete Report Privacy</h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Students and staff can only view their own submissions and status. Other users'
                reports and photos are strictly hidden by database Row Level Security.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 p-6 flex items-start gap-4">
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 shrink-0">
              <Camera className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Mandatory Photo Evidence</h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Every Lost and Found submission requires a clear item photo, description,
                campus location, and date for accurate visual comparison.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 p-6 flex items-start gap-4">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-700 shrink-0">
              <GitCompare className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Admin Verification & Handover</h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Campus Administrators compare Lost and Found reports, verify the rightful owner,
                and track progress from Pending to Verified, Matched, and Returned.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-slate-100/70 border-y border-slate-200 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-3">
              How the Campus Portal Works
            </h2>
            <p className="text-sm text-slate-600">
              A confidential, verified 4-step process protecting campus members' property and personal data.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-campus-100 text-campus-700 font-bold flex items-center justify-center mb-4">
                1
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Role-Based Sign In</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Register or sign in securely using your Student or Staff account to access your private dashboard.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-campus-100 text-campus-700 font-bold flex items-center justify-center mb-4">
                2
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Report Lost or Found</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Choose Report Lost Item or Report Found Item and submit item details along with a mandatory photo.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-campus-100 text-campus-700 font-bold flex items-center justify-center mb-4">
                3
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Admin Review & Match</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Campus Administrators review all reports, compare Lost and Found photos, and mark verified matches.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-campus-100 text-campus-700 font-bold flex items-center justify-center mb-4">
                4
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Verify Owner & Return</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Admin confirms the actual owner's identity at the security desk and completes the handover as Returned.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy Notice */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-indigo-50 border border-indigo-200/80 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-white text-indigo-700 rounded-xl shadow-xs shrink-0">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-indigo-950 text-base sm:text-lg">
                Strict Privacy & Role Isolation Guarantee
              </h3>
              <p className="text-xs sm:text-sm text-indigo-800 leading-relaxed max-w-2xl">
                Students cannot view other students' reports, and staff cannot view other staff
                members' or students' reports. All report records and item photos are protected by
                Supabase PostgreSQL Row Level Security and private storage access controls.
              </p>
            </div>
          </div>
          <Link
            to="/privacy"
            className="shrink-0 px-4 py-2.5 bg-indigo-900 text-white hover:bg-indigo-800 rounded-xl font-semibold text-xs transition-colors shadow-xs"
          >
            Review Privacy Policy
          </Link>
        </div>
      </section>
    </div>
  );
};
