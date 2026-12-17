import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Trash2,
  ExternalLink,
  CheckCircle,
  GitCompare,
  User,
  Mail,
  MapPin,
  Calendar,
  AlertCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { itemService } from '../../services/itemService';
import { auditService } from '../../services/auditService';
import { useAuth } from '../../contexts/AuthContext';
import { Item, ItemStatus, ReportType } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ItemPhoto } from '../../components/common/ItemPhoto';
import { formatDate } from '../../lib/utils';
import { ConfirmModal } from '../../components/common/ConfirmModal';

export const AdminReportsPage: React.FC = () => {
  const { profile } = useAuth();
  const [searchParams] = useSearchParams();

  const initialType = (searchParams.get('type') as ReportType | 'all') || 'all';

  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<ReportType | 'all'>(initialType);
  const [filterStatus, setFilterStatus] = useState<ItemStatus | 'all'>('all');

  // Status update modal
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [newStatus, setNewStatus] = useState<Exclude<ItemStatus, 'returned'>>('verified');
  const [statusNotes, setStatusNotes] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);

  // Handover & Owner Verification modal
  const [handoverItem, setHandoverItem] = useState<Item | null>(null);
  const [ownerVerified, setOwnerVerified] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [handoverNotes, setHandoverNotes] = useState('');
  const [savingHandover, setSavingHandover] = useState(false);
  const [handoverError, setHandoverError] = useState<string | null>(null);

  // Lightbox photo modal
  const [photoModalItem, setPhotoModalItem] = useState<Item | null>(null);

  // Delete confirmation
  const [itemToDelete, setItemToDelete] = useState<Item | null>(null);

  const fetchItems = () => {
    setLoading(true);
    setError(null);
    itemService
      .getAllReportsForAdmin({
        search: searchTerm,
        report_type: filterType,
        status: filterStatus,
        pageSize: 100,
      })
      .then((res) => setItems(res.data))
      .catch((err) => setError(err.message || 'Failed to load reports.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchItems();
  }, [searchTerm, filterType, filterStatus]);

  // Also filter locally by submitter name or email if user typed submitter info in searchTerm
  const displayedItems = items.filter((item) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      (item.reporter?.full_name || '').toLowerCase().includes(q) ||
      (item.reporter?.email || '').toLowerCase().includes(q)
    );
  });

  const handleStatusSave = async () => {
    if (!editingItem || !profile) return;
    setSavingStatus(true);
    setError(null);
    try {
      const updated = await itemService.updateReportStatusByAdmin({
        itemId: editingItem.id,
        status: newStatus,
        adminId: profile.id,
        notes: statusNotes,
      });
      setItems((prev) => prev.map((i) => (i.id === editingItem.id ? updated : i)));
      setFeedback(`Report "${editingItem.title}" updated to ${newStatus.toUpperCase()}.`);
      setEditingItem(null);
    } catch (err: any) {
      setError(err.message || 'Failed to update report status.');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleOpenHandover = (item: Item) => {
    setHandoverItem(item);
    setOwnerVerified(false);
    setHandoverError(null);
    setRecipientName(item.report_type === 'lost' ? item.reporter?.full_name || '' : '');
    setRecipientEmail(item.report_type === 'lost' ? item.reporter?.email || '' : '');
    setHandoverNotes(
      'Verified actual owner identity with photo ID and matching item details at Campus Security Desk.'
    );
  };

  const handleCompleteHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handoverItem || !profile) return;
    setHandoverError(null);
    setSavingHandover(true);

    try {
      const updated = await itemService.completeHandoverByAdmin({
        itemId: handoverItem.id,
        adminId: profile.id,
        ownerVerified,
        verificationNotes: handoverNotes,
        recipientName,
        recipientEmail,
      });
      setItems((prev) =>
        prev.map((i) => {
          if (i.id === handoverItem.id) return updated;
          if (handoverItem.matched_item_id && i.id === handoverItem.matched_item_id) {
            return { ...i, status: 'returned', owner_verified: true };
          }
          return i;
        })
      );
      setFeedback(`Handover completed! "${handoverItem.title}" is now marked RETURNED.`);
      setHandoverItem(null);
    } catch (err: any) {
      setHandoverError(err.message || 'Failed to complete handover.');
    } finally {
      setSavingHandover(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete || !profile) return;
    try {
      await itemService.deleteItem(itemToDelete.id);
      setItems((prev) => prev.filter((i) => i.id !== itemToDelete.id));
      await auditService.logAction(
        'ITEM_REPORT_DELETED',
        'items',
        itemToDelete.id,
        { title: itemToDelete.title },
        profile.id
      );
      setFeedback(`Deleted report "${itemToDelete.title}".`);
      setItemToDelete(null);
    } catch (err: any) {
      setError(err.message || 'Failed to delete report.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            All Lost & Found Reports
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Review every submission with submitter identity, item photo, description, date, location, and manage verification & return.
          </p>
        </div>

        <Link
          to="/admin/compare"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-white text-xs font-semibold shadow-xs"
        >
          <GitCompare className="w-4 h-4" /> Compare Lost & Found
        </Link>
      </div>

      {feedback && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
            {feedback}
          </span>
          <button onClick={() => setFeedback(null)} className="text-emerald-700 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-3">
        <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          {(['all', 'lost', 'found'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-lg capitalize transition-colors ${
                filterType === t ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t === 'all' ? 'All Items' : `${t} Items`}
            </button>
          ))}
        </div>

        <div className="flex-1 min-w-[220px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search item, location, submitter name or email..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as any)}
          className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="verified">Verified</option>
          <option value="matched">Matched</option>
          <option value="returned">Returned</option>
        </select>
      </div>

      {/* Reports List */}
      {loading ? (
        <div className="py-12 flex justify-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : displayedItems.length > 0 ? (
        <div className="space-y-4">
          {displayedItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4"
            >
              <div className="flex flex-col md:flex-row gap-5">
                {/* Item Photo */}
                <button
                  type="button"
                  onClick={() => setPhotoModalItem(item)}
                  className="w-full md:w-44 h-40 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100 hover:opacity-90 transition-opacity"
                  title="Click to enlarge item photo"
                >
                  <ItemPhoto
                    path={item.image_path}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </button>

                {/* Complete Report Details */}
                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded ${
                          item.report_type === 'found'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        {item.report_type} item
                      </span>
                      <StatusBadge status={item.status} type="item" />
                      <span className="text-xs text-slate-500 font-medium">• {item.category}</span>
                    </div>

                    <span className="text-[11px] font-mono text-slate-400">
                      ID: {item.id.slice(0, 8)}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-700 mt-1 leading-relaxed whitespace-pre-line">
                      {item.description}
                    </p>
                  </div>

                  {/* Metadata Grid: Submitter Name, Submitter Email, Location, Date */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <User className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Submitter ({item.reporter?.role || 'user'})
                        </span>
                        <span className="font-semibold text-slate-800 truncate block">
                          {item.reporter?.full_name || 'Unknown User'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 min-w-0">
                      <Mail className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Submitter Email
                        </span>
                        <span className="font-semibold text-slate-800 truncate block">
                          {item.reporter?.email || 'Not available'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Location
                        </span>
                        <span className="font-semibold text-slate-800 truncate block">
                          {item.location}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 min-w-0">
                      <Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Date
                        </span>
                        <span className="font-semibold text-slate-800 truncate block">
                          {formatDate(item.incident_date)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {item.owner_verification_notes && (
                    <div className="p-2.5 rounded-lg bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-950">
                      <strong>Admin Notes:</strong> {item.owner_verification_notes}
                      {item.handover_recipient_name && (
                        <span className="block text-[11px] text-emerald-800 mt-0.5 font-semibold">
                          Returned to: {item.handover_recipient_name} ({item.handover_recipient_email})
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Row */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <Link
                    to={`/items/${item.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Full View
                  </Link>
                  <Link
                    to={`/admin/compare?itemId=${item.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 font-semibold"
                  >
                    <GitCompare className="w-3.5 h-3.5" /> Compare & Match
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {item.status !== 'returned' && (
                    <>
                      <button
                        onClick={() => {
                          setEditingItem(item);
                          setNewStatus(
                            item.status === 'pending'
                              ? 'verified'
                              : (item.status as Exclude<ItemStatus, 'returned'>)
                          );
                          setStatusNotes(item.owner_verification_notes || '');
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-indigo-800 hover:bg-indigo-50 font-semibold"
                      >
                        Update Status
                      </button>

                      <button
                        onClick={() => handleOpenHandover(item)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" /> Verify Owner & Complete Handover
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => setItemToDelete(item)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    title="Delete Report"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
          No reports match the current filters.
        </div>
      )}

      {/* Update Status Modal (Pending / Verified / Matched) */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-lg">Update Report Status</h3>
            <p className="text-xs text-slate-500">
              Item: <strong>{editingItem.title}</strong>
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Report Status *
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as Exclude<ItemStatus, 'returned'>)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
              >
                <option value="pending">Pending (Awaiting Review)</option>
                <option value="verified">Verified (Reviewed by Admin)</option>
                <option value="matched">Matched (Paired Lost & Found)</option>
              </select>
              <p className="text-[11px] text-slate-400 mt-1">
                To mark an item as Returned, use "Verify Owner & Complete Handover" so owner verification is recorded.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Verification / Review Notes
              </label>
              <textarea
                value={statusNotes}
                onChange={(e) => setStatusNotes(e.target.value)}
                rows={3}
                placeholder="Add notes from report review or physical custody inspection..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={() => setEditingItem(null)}
                disabled={savingStatus}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusSave}
                disabled={savingStatus}
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-900 hover:bg-indigo-800 rounded-lg shadow-sm"
              >
                {savingStatus ? 'Saving...' : 'Save Status'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Owner Verification & Handover Modal */}
      {handoverItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-emerald-700">
                <ShieldCheck className="w-6 h-6" />
                <h3 className="font-bold text-slate-900 text-lg">
                  Verify Actual Owner & Complete Handover
                </h3>
              </div>
              <button
                onClick={() => setHandoverItem(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {handoverError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{handoverError}</span>
              </div>
            )}

            <form onSubmit={handleCompleteHandover} className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="font-bold text-slate-900">{handoverItem.title}</p>
                <p className="text-slate-500 mt-0.5">
                  {handoverItem.report_type.toUpperCase()} • {handoverItem.location} •{' '}
                  {formatDate(handoverItem.incident_date)}
                </p>
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ownerVerified}
                  onChange={(e) => setOwnerVerified(e.target.checked)}
                  className="mt-0.5 rounded border-amber-400 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-amber-950 font-medium leading-relaxed">
                  I confirm that the actual owner has been verified (photo ID and unique item
                  details checked) before releasing this item. *
                </span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Verified Owner Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Full name of recipient"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Verified Owner Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="owner@campus.edu"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Owner Verification & Handover Notes *
                </label>
                <textarea
                  required
                  value={handoverNotes}
                  onChange={(e) => setHandoverNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setHandoverItem(null)}
                  disabled={savingHandover}
                  className="px-4 py-2 font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingHandover || !ownerVerified}
                  className="px-4 py-2 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm disabled:opacity-50"
                >
                  {savingHandover ? 'Completing Handover...' : 'Mark as Returned'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Photo Lightbox Modal */}
      {photoModalItem && (
        <div
          onClick={() => setPhotoModalItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
              <h4 className="font-bold text-slate-900 text-sm">{photoModalItem.title}</h4>
              <button
                onClick={() => setPhotoModalItem(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-slate-900 flex items-center justify-center">
              <ItemPhoto
                path={photoModalItem.image_path}
                alt={photoModalItem.title}
                className="max-h-[70vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}

      {itemToDelete && (
        <ConfirmModal
          isOpen={Boolean(itemToDelete)}
          title="Delete Item Report?"
          message={`Are you sure you want to permanently remove "${itemToDelete.title}"? This action is recorded in the audit log.`}
          confirmText="Yes, Delete"
          cancelText="Cancel"
          isDestructive={true}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setItemToDelete(null)}
        />
      )}
    </div>
  );
};
