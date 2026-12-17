import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  PlusCircle,
  ShieldCheck,
  FileText,
  MapPin,
  Calendar,
  Lock,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { itemService } from '../services/itemService';
import { Item } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { ItemPhoto } from '../components/common/ItemPhoto';
import { formatDate } from '../lib/utils';

interface RoleDashboardContentProps {
  portalTitle: string;
  portalSubtitle: string;
  roleLabel: 'Student' | 'Staff';
}

export const RoleDashboardContent: React.FC<RoleDashboardContentProps> = ({
  portalTitle,
  portalSubtitle,
  roleLabel,
}) => {
  const { profile } = useAuth();
  const [myItems, setMyItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile?.id) return;
    setLoading(true);
    setError(null);
    itemService
      .getUserItems(profile.id)
      .then(setMyItems)
      .catch((err) => setError(err.message || 'Unable to load your submissions.'))
      .finally(() => setLoading(false));
  }, [profile?.id]);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-campus-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <span className="inline-block text-[11px] uppercase font-bold tracking-wider text-indigo-200 bg-white/10 px-2.5 py-0.5 rounded-full">
          {roleLabel} Portal
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2">
          {portalTitle}, {profile?.full_name}
        </h1>
        <p className="text-xs sm:text-sm text-indigo-100/90 mt-1 max-w-2xl">
          {portalSubtitle}
        </p>
      </div>

      {/* ONLY Two Action Options */}
      <div>
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
          Choose an Action
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Link
            to="/report/lost"
            className="group bg-white rounded-2xl border-2 border-indigo-100 hover:border-indigo-500 p-6 shadow-xs hover:shadow-md transition-all flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <PlusCircle className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                Lost Item
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Report a lost item with item details, location, date, and a mandatory photo.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 mt-3">
                Report Lost Item <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

          <Link
            to="/report/found"
            className="group bg-white rounded-2xl border-2 border-emerald-100 hover:border-emerald-500 p-6 shadow-xs hover:shadow-md transition-all flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                Found Item
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Report an item you found on campus with photo evidence for Admin verification.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 mt-3">
                Report Found Item <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        </div>
      </div>

      {/* Private Submissions & Status (User's Own Reports Only) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
          <div>
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-campus-600" /> My Submissions & Status
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
              <Lock className="w-3 h-3 text-emerald-600" />
              Private view: you can see only your own submitted reports and their review status.
            </p>
          </div>
          {myItems.length > 0 && (
            <Link
              to="/my-reports"
              className="text-xs font-semibold text-campus-600 hover:text-campus-800 flex items-center gap-1"
            >
              Manage All ({myItems.length}) <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {error ? (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : loading ? (
          <div className="py-10 flex justify-center">
            <div className="w-7 h-7 border-4 border-campus-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : myItems.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {myItems.map((item) => (
              <div
                key={item.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                    <ItemPhoto
                      path={item.image_path}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                          item.report_type === 'found'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        {item.report_type}
                      </span>
                      <StatusBadge status={item.status} type="item" />
                    </div>
                    <Link
                      to={`/items/${item.id}`}
                      className="font-semibold text-sm text-slate-900 hover:text-campus-700 truncate block"
                    >
                      {item.title}
                    </Link>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" /> {item.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" /> {formatDate(item.incident_date)}
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  to={`/items/${item.id}`}
                  className="shrink-0 self-start sm:self-center px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-campus-700 hover:bg-campus-50"
                >
                  View Details
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-xs text-slate-500">
            You have not submitted any lost or found reports yet. Choose one of the two options above to get started.
          </div>
        )}
      </div>
    </div>
  );
};

export const StudentDashboardPage: React.FC = () => {
  const { profile, isAdmin, isStaff, loading } = useAuth();

  if (!loading && profile) {
    if (isAdmin) return <Navigate to="/admin" replace />;
    if (isStaff) return <Navigate to="/staff/dashboard" replace />;
  }

  return (
    <RoleDashboardContent
      portalTitle="Welcome"
      portalSubtitle="Report a lost or found belonging securely. Campus Administration will review your submission and contact you when verified or matched."
      roleLabel="Student"
    />
  );
};
