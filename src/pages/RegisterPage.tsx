import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ShieldCheck,
  AlertCircle,
  Lock,
  Mail,
  User,
  CheckCircle,
  GraduationCap,
  Briefcase,
  ShieldAlert,
} from 'lucide-react';
import { registerSchema, RegisterFormData } from '../schemas/authSchema';
import { useAuth } from '../contexts/AuthContext';
import { NormalUserRole } from '../types';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { signUp } = useAuth();

  const [selectedRole, setSelectedRole] = useState<NormalUserRole>('student');
  const [serverError, setServerError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'student',
    },
  });

  const handleRoleSelect = (role: NormalUserRole) => {
    setSelectedRole(role);
    setValue('role', role, { shouldValidate: true });
  };

  const onSubmit = async (data: RegisterFormData) => {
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
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-campus-600 text-white flex items-center justify-center mx-auto mb-3 shadow-sm">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Create Campus Account
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Register as a Student or Staff member to submit and track your Lost & Found reports.
          </p>
        </div>

        {successNotice ? (
          <div className="bg-white p-8 rounded-2xl border border-emerald-200 text-center shadow-sm space-y-4">
            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900">Registration Successful</h2>
            <p className="text-xs text-slate-600 leading-relaxed">{successNotice}</p>
            <Link
              to="/login"
              className="inline-block px-5 py-2.5 rounded-xl bg-campus-600 hover:bg-campus-700 text-white font-semibold text-xs transition-colors"
            >
              Go to Sign In
            </Link>
          </div>
        ) : (
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
            {serverError && (
              <div className="p-3.5 mb-5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Role Selection: Strictly Student or Staff ONLY */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Account Role *
                </label>
                <input type="hidden" {...register('role')} />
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
                  </button>
                </div>
                {errors.role && (
                  <p className="text-xs text-rose-600 mt-1">{errors.role.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    {...register('full_name')}
                    placeholder="e.g. Maya Patel"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
                  />
                </div>
                {errors.full_name && (
                  <p className="text-xs text-rose-600 mt-1">{errors.full_name.message}</p>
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
                    {...register('email')}
                    placeholder="mpatel@campus.edu"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Department (Optional)
                  </label>
                  <input
                    type="text"
                    {...register('department')}
                    placeholder="e.g. Engineering"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {selectedRole === 'staff' ? 'Staff ID' : 'Student ID'} (Optional)
                  </label>
                  <input
                    type="text"
                    {...register('campus_identifier')}
                    placeholder={selectedRole === 'staff' ? 'e.g. STF-102' : 'e.g. STU-4412'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Password * (Min 8 characters)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    {...register('password')}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
                  />
                </div>
                {errors.password && (
                  <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>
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
                    {...register('confirm_password')}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
                  />
                </div>
                {errors.confirm_password && (
                  <p className="text-xs text-rose-600 mt-1">{errors.confirm_password.message}</p>
                )}
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  Only <strong>Student</strong> and <strong>Staff</strong> accounts can be registered
                  here. Administrator accounts are provisioned separately by Campus Security.
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-campus-600 hover:bg-campus-700 text-white font-bold text-sm shadow-sm transition-colors disabled:opacity-50 mt-2"
              >
                {submitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <div className="pt-5 mt-5 border-t border-slate-100 text-center text-xs text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-campus-600 hover:text-campus-800">
                Sign in
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
