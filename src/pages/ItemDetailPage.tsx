import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, Navigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  Tag,
  ShieldCheck,
  AlertCircle,
  Lock,
  User,
  Mail,
  CheckCircle,
} from 'lucide-react';
import { itemService } from '../services/itemService';
import { Item } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { ItemPhoto } from '../components/common/ItemPhoto';
import { formatDate, formatDateTime } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';

export const ItemDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile, isAdmin, isStaff, loading: authLoading } = useAuth();

  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !profile || !id) return;
    setLoading(true);
    setError(null);

    itemService
      .getItemById(id)
      .then((data) => {
        if (!data) {
          setError('Report not found or you do not have permission to view it.');
        } else if (!isAdmin && data.reporter_id !== profile.id) {
          setError('Access denied. You may only view your own submitted reports.');
        } else {
          setItem(data);
        }
      })
      .catch((err) => {
        console.error(err);
        setError('Error loading report details.');
      })
      .finally(() => setLoading(false));
  }, [id, profile, isAdmin, authLoading]);

  if (!authLoading && !profile) {
    return <Navigate to="/login" replace />;
  }

  if (authLoading || loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-campus-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const backPath = isAdmin ? '/admin/reports' : isStaff ? '/staff/dashboard' : '/student/dashboard';

  if (error || !item) {
    return (
      <div className="max-w-xl mx-auto my-16 px-4 text-center">
        <div className="p-8 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Report Unavailable</h2>
          <p className="text-sm text-slate-600 mb-6">{error || 'Record does not exist.'}</p>
          <Link
            to={backPath}
            className="px-4 py-2 text-sm font-semibold text-white bg-campus-600 hover:bg-campus-700 rounded-lg transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const isFound = item.report_type === 'found';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <button
          onClick={() => navigate(backPath)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to {isAdmin ? 'Admin Reports' : 'My Dashboard'}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${
                isFound
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
              }`}
            >
              {isFound ? (
                <>
                  <ShieldCheck className="w-4 h-4" /> Found Item
                </>
              ) : (
                'Lost Item'
              )}
            </span>
            <StatusBadge status={item.status} type="item" />
          </div>

          <div className="text-xs text-slate-500">
            Report ID: <span className="font-mono text-slate-700">{item.id.slice(0, 8)}</span>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-campus-600 mb-1">
              <Tag className="w-3.5 h-3.5" />
              <span>{item.category}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
              {item.title}
            </h1>
          </div>

          {/* Submitter info — visible ONLY to Admin */}
          {isAdmin && item.reporter && (
            <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-indigo-700 shrink-0" />
                <div>
                  <span className="text-[10px] font-bold uppercase text-indigo-700 block">
                    Submitter Name ({item.reporter.role})
                  </span>
                  <span className="font-semibold text-slate-900">{item.reporter.full_name}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-indigo-700 shrink-0" />
                <div>
                  <span className="text-[10px] font-bold uppercase text-indigo-700 block">
                    Submitter Email
                  </span>
                  <span className="font-semibold text-slate-900">{item.reporter.email}</span>
                </div>
              </div>
            </div>
          )}

          {/* Location, Date, Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-campus-600" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Location
                </p>
                <p className="text-sm font-semibold text-slate-800">{item.location}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5 text-campus-600" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Date
                </p>
                <p className="text-sm font-semibold text-slate-800">{formatDate(item.incident_date)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-campus-600" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Time
                </p>
                <p className="text-sm font-semibold text-slate-800">
                  {item.approximate_time || 'Not specified'}
                </p>
              </div>
            </div>
          </div>

          {/* Item Description */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">
              Item Description
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-white p-4 rounded-xl border border-slate-100">
              {item.description}
            </p>
          </div>

          {/* Mandatory Item Photo */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">
              Item Photo
            </h3>
            <div className="max-w-md rounded-xl overflow-hidden border border-slate-200 shadow-xs bg-slate-100">
              <ItemPhoto
                path={item.image_path}
                alt={item.title}
                className="w-full h-auto object-cover max-h-80"
              />
            </div>
          </div>

          {/* Verification / Handover Status Notice */}
          {item.status === 'returned' && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong>Returned & Handover Completed:</strong> Ownership was verified by Campus Administration and the item was formally returned.
                {item.resolved_at && (
                  <span className="block text-[11px] text-emerald-700 mt-0.5">
                    Completed on {formatDateTime(item.resolved_at)}
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-3">
            <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <strong>Privacy Protection:</strong> This submission is private and accessible only to
              you and authorized Campus Administrators.
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>Submitted on {formatDateTime(item.created_at)}</span>
            {isAdmin && (
              <Link
                to="/admin/reports"
                className="font-semibold text-indigo-700 hover:text-indigo-900"
              >
                Manage in Admin Console →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
