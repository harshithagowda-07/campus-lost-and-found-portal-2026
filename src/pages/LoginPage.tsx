import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ShieldCheck,
  AlertCircle,
  Lock,
  Mail,
  User,
  GraduationCap,
  Briefcase,
  CheckCircle,
  ShieldAlert,
} from 'lucide-react';
import {
  loginSchema,
  LoginFormData,
  registerSchema,
  RegisterFormData,
} from '../schemas/authSchema';
import { useAuth } from '../contexts/AuthContext';
import { NormalUserRole } from '../types';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [selectedRole, setSelectedRole] = useState<NormalUserRole>('student');
  const [serverError, setServerError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const redirectParam = new URLSearchParams(location.search).get('redirect');

  const signInForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { role: 'student' },
  });

  const signUpForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'student' },
  });

  const handleRoleSelect = (role: NormalUserRole) => {
    setSelectedRole(role);
    signInForm.setValue('role', role, { shouldValidate: true });
    signUpForm.setValue('role', role, { shouldValidate: true });
    setServerError(null);
  };

  const onSignInSubmit = async (data: LoginFormData) => {
    setSubmitting(true);
    setServerError(null);

    try {
      const { error, profile } = await signIn(data.email, data.password, data.role);
      if (error) {
        setServerError(error.message);
      } else {
        const defaultTarget =
          profile?.role === 'staff' ? '/staff/dashboard' : '/student/dashboard';
        const safeRedirect =
          redirectParam && !redirectParam.startsWith('/admin') ? redirectParam : defaultTarget;
        navigate(safeRedirect, { replace: true });
      }
    } catch (err: any) {
      setServerError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const onSignUpSubmit = async (data: RegisterFormData) => {
    setSubmitting(true);
    setServerError(null);

    try {
      const { error, needsEmailVerification } = await signUp({
        email: data.email,
        password: data.password,
        fullName: data.full_name,
        role: data.role,
        department: data.department,
        campusIdentifier: data.campus_identifier,
      });

      if (error) {
        setServerError(error.message);
      } else if (needsEmailVerification) {
        setSuccessNotice(
          `Your ${data.role === 'staff' ? 'Staff' : 'Student'} account has been created! Please check your email inbox to verify your address, then sign in.`
        );
      } else {
        navigate(data.role === 'staff' ? '/staff/dashboard' : '/student/dashboard', {
          replace: true,
        });
      }
    } catch (err: any) {
      setServerError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg w-full space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-campus-600 text-white flex items-center justify-center mx-auto mb-3 shadow-sm">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Campus Lost & Found Login
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {mode === 'signin'
              ? 'Choose Student Login, Staff Login, or separate secure Admin Login.'
              : 'Create a Student or Staff account using your email and password.'}
          </p>
        </div>

        {successNotice ? (
          <div className="bg-white p-8 rounded-2xl border border-emerald-200 text-center shadow-sm space-y-4">
            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900">Account Created</h2>
            <p className="text-xs text-slate-600 leading-relaxed">{successNotice}</p>
            <button
              type="button"
              onClick={() => {
                setSuccessNotice(null);
                setMode('signin');
              }}
              className="px-5 py-2.5 rounded-xl bg-campus-600 hover:bg-campus-700 text-white font-semibold text-xs transition-colors"
            >
              Proceed to Sign In
            </button>
          </div>
        ) : (
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5">
            {/* Mode Tabs: Sign In / Create Account */}
            <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setServerError(null);
                }}
                className={`py-2 rounded-lg transition-colors ${
                  mode === 'signin'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setServerError(null);
                }}
                className={`py-2 rounded-lg transition-colors ${
                  mode === 'register'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>

            {serverError && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{serverError}</span>
              </div>
            )}

            {mode === 'signin' ? (
              <>
                {/* Three Clear Login Options: Student Login, Staff Login, Admin Login */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Select Login Option *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleRoleSelect('student')}
                      className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 text-xs font-bold transition-all ${
                        selectedRole === 'student'
                          ? 'border-campus-600 bg-campus-50 text-campus-800 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <GraduationCap className="w-4 h-4 shrink-0" />
                      <span>Student Login</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRoleSelect('staff')}
                      className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 text-xs font-bold transition-all ${
                        selectedRole === 'staff'
                          ? 'border-campus-600 bg-campus-50 text-campus-800 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <Briefcase className="w-4 h-4 shrink-0" />
                      <span>Staff Login</span>
                    </button>

                    <Link
                      to="/admin/login"
                      className="flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-indigo-200 bg-indigo-950 text-white hover:bg-indigo-900 text-xs font-bold transition-all shadow-xs"
                    >
                      <ShieldAlert className="w-4 h-4 shrink-0 text-indigo-300" />
                      <span>Admin Login</span>
                    </Link>
                  </div>
                </div>

                <form onSubmit={signInForm.handleSubmit(onSignInSubmit)} className="space-y-4">
                  <input type="hidden" {...signInForm.register('role')} />

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      {selectedRole === 'staff' ? 'Staff Email *' : 'Student Email *'}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        {...signInForm.register('email')}
                        placeholder="your-name@campus.edu"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
                      />
                    </div>
                    {signInForm.formState.errors.email && (
                      <p className="text-xs text-rose-600 mt-1">
                        {signInForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Password *
                      </label>
                      <Link
                        to="/forgot-password"
                        className="text-xs text-campus-600 hover:text-campus-800 font-medium"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        {...signInForm.register('password')}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
                      />
                    </div>
                    {signInForm.formState.errors.password && (
                      <p className="text-xs text-rose-600 mt-1">
                        {signInForm.formState.errors.password.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 px-4 rounded-xl bg-campus-600 hover:bg-campus-700 text-white font-bold text-sm shadow-sm transition-colors disabled:opacity-50"
                  >
                    {submitting
                      ? 'Signing In...'
                      : `Sign In as ${selectedRole === 'staff' ? 'Staff' : 'Student'}`}
                  </button>
                </form>
              </>
            ) : (
              <>
                {/* Registration Role Selection: Strictly Student or Staff ONLY (Admin NEVER selectable) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Select Account Role *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleRoleSelect('student')}
                      className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                        selectedRole === 'student'
                          ? 'border-campus-600 bg-campus-50 text-campus-800 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <GraduationCap className="w-4 h-4" />
                      <span>Student</span>
                      {selectedRole === 'student' && (
                        <CheckCircle className="w-3.5 h-3.5 text-campus-600" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRoleSelect('staff')}
                      className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                        selectedRole === 'staff'
                          ? 'border-campus-600 bg-campus-50 text-campus-800 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <Briefcase className="w-4 h-4" />
                      <span>Staff</span>
                      {selectedRole === 'staff' && (
                        <CheckCircle className="w-3.5 h-3.5 text-campus-600" />
                      )}
                    </button>
                  </div>
                </div>

                <form onSubmit={signUpForm.handleSubmit(onSignUpSubmit)} className="space-y-4">
                  <input type="hidden" {...signUpForm.register('role')} />

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        {...signUpForm.register('full_name')}
                        placeholder="e.g. Maya Patel"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
                      />
                    </div>
                    {signUpForm.formState.errors.full_name && (
                      <p className="text-xs text-rose-600 mt-1">
                        {signUpForm.formState.errors.full_name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Email *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        {...signUpForm.register('email')}
                        placeholder="mpatel@campus.edu"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
                      />
                    </div>
                    {signUpForm.formState.errors.email && (
                      <p className="text-xs text-rose-600 mt-1">
                        {signUpForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Password * (Min 8 characters)
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        {...signUpForm.register('password')}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
                      />
                    </div>
                    {signUpForm.formState.errors.password && (
                      <p className="text-xs text-rose-600 mt-1">
                        {signUpForm.formState.errors.password.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        {...signUpForm.register('confirm_password')}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
                      />
                    </div>
                    {signUpForm.formState.errors.confirm_password && (
                      <p className="text-xs text-rose-600 mt-1">
                        {signUpForm.formState.errors.confirm_password.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 px-4 rounded-xl bg-campus-600 hover:bg-campus-700 text-white font-bold text-sm shadow-sm transition-colors disabled:opacity-50"
                  >
                    {submitting
                      ? 'Creating Account...'
                      : `Create ${selectedRole === 'staff' ? 'Staff' : 'Student'} Account`}
                  </button>
                </form>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
