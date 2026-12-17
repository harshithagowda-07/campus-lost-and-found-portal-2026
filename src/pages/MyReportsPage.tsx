import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Trash2,
  ExternalLink,
  MapPin,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { itemService } from '../services/itemService';
import { Item } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { ItemPhoto } from '../components/common/ItemPhoto';
import { formatDate } from '../lib/utils';
import { ConfirmModal } from '../components/common/ConfirmModal';

export const MyReportsPage: React.FC = () => {
  const { profile } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<Item | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchUserItems = () => {
    if (!profile?.id) return;
    setLoading(true);
    setError(null);
    itemService
      .getUserItems(profile.id)
      .then(setItems)
      .catch((err) => setError(err.message || 'Failed to load your submissions.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUserItems();
  }, [profile?.id]);

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      await itemService.deleteItem(itemToDelete.id);
      setItems((prev) => prev.filter((i) => i.id !== itemToDelete.id));
      setItemToDelete(null);
    } catch (err: any) {
      setError(err.message || 'Failed to delete report');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Submissions</h1>
          <p className="text-xs text-slate-500 mt-1">
            Private list of your own Lost and Found reports and their current verification status.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/report/lost"
            className="px-3.5 py-2 rounded-xl bg-campus-600 text-white font-semibold text-xs shadow-xs hover:bg-campus-700 transition-colors"
          >
            + Report Lost
          </Link>
          <Link
            to="/report/found"
            className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-semibold text-xs shadow-xs hover:bg-emerald-700 transition-colors"
          >
            + Report Found
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-12 flex justify-center">
          <div className="w-8 h-8 border-4 border-campus-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : items.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
          {items.map((item) => {
            const canDelete = item.status === 'pending';

            return (
              <div
                key={item.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                    <ItemPhoto
                      path={item.image_path}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-1.5 flex-1 min-w-0">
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
                      <span className="text-xs text-slate-400">• {item.category}</span>
                    </div>

                    <Link
                      to={`/items/${item.id}`}
                      className="font-bold text-slate-900 hover:text-campus-700 text-base block truncate"
                    >
                      {item.title}
                    </Link>

                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" /> {item.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" /> {formatDate(item.incident_date)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                  <Link
                    to={`/items/${item.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> View
                  </Link>

                  {canDelete && (
                    <button
                      onClick={() => setItemToDelete(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 space-y-4">
          <FileText className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No submissions yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You have not submitted any lost or found reports yet.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              to="/report/lost"
              className="px-4 py-2 rounded-xl bg-campus-600 text-white font-semibold text-xs"
            >
              Report Lost Item
            </Link>
            <Link
              to="/report/found"
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold text-xs"
            >
              Report Found Item
            </Link>
          </div>
        </div>
      )}

      {itemToDelete && (
        <ConfirmModal
          isOpen={Boolean(itemToDelete)}
          title="Remove Pending Report?"
          message={`Are you sure you want to withdraw "${itemToDelete.title}"? This cannot be undone.`}
          confirmText="Yes, Remove"
          cancelText="Cancel"
          isDestructive={true}
          isLoading={isDeleting}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setItemToDelete(null)}
        />
      )}
    </div>
  );
};
