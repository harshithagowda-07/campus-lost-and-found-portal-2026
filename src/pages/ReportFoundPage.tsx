import React, { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ShieldCheck, AlertCircle, Lock, CheckCircle } from 'lucide-react';
import { reportFoundSchema, ReportFoundFormData } from '../schemas/itemSchema';
import { ITEM_CATEGORIES, CAMPUS_LOCATIONS } from '../lib/constants';
import { itemService } from '../services/itemService';
import { ImageUploader } from '../components/forms/ImageUploader';
import { useAuth } from '../contexts/AuthContext';

export const ReportFoundPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, isStaff, loading } = useAuth();

  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const dashboardPath = isStaff ? '/staff/dashboard' : '/student/dashboard';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ReportFoundFormData>({
    resolver: zodResolver(reportFoundSchema),
    defaultValues: {
      incident_date: new Date().toISOString().split('T')[0],
      image_path: '',
    },
  });

  if (!loading && !profile) {
    return <Navigate to="/login?redirect=/report/found" replace />;
  }

  const onSubmit = async (data: ReportFoundFormData) => {
    if (!profile) return;

    if (uploadingImage) {
      setServerError('Please wait for the item photo to finish uploading.');
      return;
    }

    setSubmitting(true);
    setServerError(null);

    try {
      const created = await itemService.createItem({
        reporter_id: profile.id,
        report_type: 'found',
        title: data.title,
        category: data.category,
        description: data.description,
        location: data.location,
        incident_date: data.incident_date,
        approximate_time: data.approximate_time || undefined,
        image_path: data.image_path,
        private_handover_notes: data.private_handover_notes || null,
      });

      setSuccessMessage('Found item report submitted successfully! Status: Pending verification.');
      setTimeout(() => navigate(`/items/${created.id}`), 900);
    } catch (err: any) {
      console.error(err);
      setServerError(err.message || 'Failed to submit found report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <Link
          to={dashboardPath}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="border-b border-slate-100 pb-5 mb-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> Found Item Report
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Report a Found Item
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            All fields including a clear Item Photo are mandatory. Only you and Campus Administration can view this report.
          </p>
        </div>

        <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-900 mb-6 leading-relaxed flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <strong>Campus Handover Protocol:</strong> Please deposit found items (IDs, wallets,
            phones, keys, or electronics) at the Central Security Desk so Admin can verify the
            rightful owner before handover.
          </div>
        </div>

        {successMessage && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-2 mb-6">
            <CheckCircle className="w-5 h-5 shrink-0 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        )}

        {serverError && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm flex items-center gap-2 mb-6">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <input type="hidden" {...register('image_path')} />

          {/* Item Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Item Name *
            </label>
            <input
              type="text"
              {...register('title')}
              placeholder="e.g. Black Leather Wallet or Silver Calculator"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
            />
            {errors.title && (
              <p className="text-xs text-rose-600 mt-1">{errors.title.message}</p>
            )}
          </div>

          {/* Category & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Category *
              </label>
              <select
                {...register('category')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent bg-white"
              >
                <option value="">Select a Category</option>
                {ITEM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-xs text-rose-600 mt-1">{errors.category.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Location *
              </label>
              <select
                {...register('location')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent bg-white"
              >
                <option value="">Select Location Found</option>
                {CAMPUS_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
              {errors.location && (
                <p className="text-xs text-rose-600 mt-1">{errors.location.message}</p>
              )}
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Date *
              </label>
              <input
                type="date"
                {...register('incident_date')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent bg-white"
              />
              {errors.incident_date && (
                <p className="text-xs text-rose-600 mt-1">{errors.incident_date.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Approximate Time (Optional)
              </label>
              <input
                type="text"
                {...register('approximate_time')}
                placeholder="e.g. 11:30 AM"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Item Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Item Description *
            </label>
            <textarea
              {...register('description')}
              rows={4}
              placeholder="Describe the found item clearly for Campus Administration..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
            />
            {errors.description && (
              <p className="text-xs text-rose-600 mt-1">{errors.description.message}</p>
            )}
          </div>

          {/* Private Security Handover Note */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              Desk Drop-Off Note (Optional — Admin Only)
            </label>
            <textarea
              {...register('private_handover_notes')}
              rows={2}
              placeholder="e.g. Deposited at Main Entrance Security Booth"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-transparent"
            />
            {errors.private_handover_notes && (
              <p className="text-xs text-rose-600 mt-1">{errors.private_handover_notes.message}</p>
            )}
          </div>

          {/* Mandatory Item Photo */}
          <ImageUploader
            userId={profile?.id || ''}
            onImageUploaded={(storagePath) => {
              setValue('image_path', storagePath || '', { shouldValidate: true });
            }}
            onUploadingChange={setUploadingImage}
            validationError={errors.image_path?.message}
            disabled={submitting}
          />

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(dashboardPath)}
              disabled={submitting}
              className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploadingImage}
              className="px-6 py-2.5 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-sm disabled:opacity-50"
            >
              {submitting ? 'Submitting Report...' : uploadingImage ? 'Uploading Photo...' : 'Submit Found Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
