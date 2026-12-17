import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Search,
  ShieldCheck,
  Archive,
  ArrowRight,
  GitCompare,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { itemService } from '../../services/itemService';
import { AdminStats, Item } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ItemPhoto } from '../../components/common/ItemPhoto';
import { formatDate } from '../../lib/utils';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [lostItems, setLostItems] = useState<Item[]>([]);
  const [foundItems, setFoundItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      adminService.getStats(),
      itemService.getAllReportsForAdmin({ report_type: 'lost', page: 1, pageSize: 5 }),
      itemService.getAllReportsForAdmin({ report_type: 'found', page: 1, pageSize: 5 }),
    ])
      .then(([statsData, lostRes, foundRes]) => {
        setStats(statsData);
        setLostItems(lostRes.data);
        setFoundItems(foundRes.data);
      })
      .catch((err) => setError(err.message || 'Failed to load administrative overview.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-sm flex items-center gap-2">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span>{error || 'Unable to load admin statistics.'}</span>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Reports', value: stats.totalReports, icon: FileText, color: 'text-slate-700', bg: 'bg-slate-100' },
    { label: 'All Lost Items', value: stats.totalLostReports, icon: Search, color: 'text-indigo-700', bg: 'bg-indigo-50' },
    { label: 'All Found Items', value: stats.totalFoundReports, icon: ShieldCheck, color: 'text-emerald-700', bg: 'bg-emerald-50' },
    { label: 'Pending', value: stats.pendingReports, icon: Clock, color: 'text-amber-700', bg: 'bg-amber-50' },
    { label: 'Verified', value: stats.verifiedReports, icon: CheckCircle, color: 'text-blue-700', bg: 'bg-blue-50' },
    { label: 'Matched', value: stats.matchedReports, icon: GitCompare, color: 'text-purple-700', bg: 'bg-purple-50' },
    { label: 'Returned', value: stats.returnedItems, icon: Archive, color: 'text-emerald-700', bg: 'bg-emerald-50' },
  ];

  const renderPreviewList = (items: Item[], emptyText: string) =>
    items.length > 0 ? (
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/50 flex items-center gap-3"
          >
            <div className="w-14 h-14 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
              <ItemPhoto
                path={item.image_path}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className="font-bold text-xs text-slate-900 truncate">{item.title}</span>
                <StatusBadge status={item.status} type="item" />
              </div>
              <p className="text-[11px] text-slate-600 truncate">
                {item.reporter?.full_name || 'Unknown'} ({item.reporter?.email || 'No email'})
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {item.location} • {formatDate(item.incident_date)}
              </p>
            </div>
          </div>
        ))}
      </div>
    ) : (
      <div className="text-center py-8 text-xs text-slate-400">{emptyText}</div>
    );

  return (
    <div className="space-y-8">
      {/* Quick Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Admin Overview</h2>
          <p className="text-xs text-slate-500 mt-1">
            Monitor all campus Lost and Found submissions, compare reports, verify owners, and manage handovers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/reports"
            className="px-4 py-2 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            Manage All Reports
          </Link>
          <Link
            to="/admin/compare"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <GitCompare className="w-3.5 h-3.5" /> Compare Lost & Found
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider line-clamp-1">
                  {card.label}
                </span>
                <div className={`p-1.5 rounded-lg ${card.bg} ${card.color}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
              <p className="text-2xl font-black text-slate-900">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Side-by-Side Recent Lost vs Found */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Recent Lost Items</h3>
              <p className="text-xs text-slate-500">Latest lost reports submitted by students & staff</p>
            </div>
            <Link
              to="/admin/reports?type=lost"
              className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {renderPreviewList(lostItems, 'No lost item reports submitted yet.')}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Recent Found Items</h3>
              <p className="text-xs text-slate-500">Latest found items submitted across campus</p>
            </div>
            <Link
              to="/admin/reports?type=found"
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {renderPreviewList(foundItems, 'No found item reports submitted yet.')}
        </div>
      </div>
    </div>
  );
};
