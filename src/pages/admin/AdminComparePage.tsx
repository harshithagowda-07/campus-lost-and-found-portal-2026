import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  GitCompare,
  CheckCircle,
  AlertCircle,
  Sparkles,
  MapPin,
  Calendar,
  User,
  Mail,
} from 'lucide-react';
import { itemService } from '../../services/itemService';
import { useAuth } from '../../contexts/AuthContext';
import { Item } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ItemPhoto } from '../../components/common/ItemPhoto';
import { formatDate } from '../../lib/utils';

export const AdminComparePage: React.FC = () => {
  const { profile } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedId = searchParams.get('itemId');

  const [allItems, setAllItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [selectedLost, setSelectedLost] = useState<Item | null>(null);
  const [selectedFound, setSelectedFound] = useState<Item | null>(null);
  const [matchNotes, setMatchNotes] = useState('');
  const [matching, setMatching] = useState(false);

  useEffect(() => {
    setLoading(true);
    itemService
      .getAllReportsForAdmin({ pageSize: 200 })
      .then((res) => {
        setAllItems(res.data);
        if (preselectedId) {
          const target = res.data.find((i) => i.id === preselectedId);
          if (target) {
            if (target.report_type === 'lost') setSelectedLost(target);
            else setSelectedFound(target);
          }
        }
      })
      .catch((err) => setError(err.message || 'Failed to load reports for comparison.'))
      .finally(() => setLoading(false));
  }, [preselectedId]);

  const lostItems = useMemo(
    () => allItems.filter((i) => i.report_type === 'lost' && i.status !== 'returned'),
    [allItems]
  );

  const foundItems = useMemo(
    () => allItems.filter((i) => i.report_type === 'found' && i.status !== 'returned'),
    [allItems]
  );

  const suggestedFoundIds = useMemo(() => {
    if (!selectedLost) return new Set<string>();
    return new Set(itemService.getPossibleMatches(selectedLost, foundItems).map((m) => m.id));
  }, [selectedLost, foundItems]);

  const suggestedLostIds = useMemo(() => {
    if (!selectedFound) return new Set<string>();
    return new Set(itemService.getPossibleMatches(selectedFound, lostItems).map((m) => m.id));
  }, [selectedFound, lostItems]);

  const handleConfirmMatch = async () => {
    if (!selectedLost || !selectedFound || !profile) return;
    setMatching(true);
    setError(null);
    setSuccess(null);

    try {
      const { lostItem, foundItem } = await itemService.matchReportsByAdmin({
        lostItemId: selectedLost.id,
        foundItemId: selectedFound.id,
        adminId: profile.id,
        notes:
          matchNotes.trim() ||
          `Matched Lost "${selectedLost.title}" with Found "${selectedFound.title}" after photo and description comparison.`,
      });

      setAllItems((prev) =>
        prev.map((i) =>
          i.id === lostItem.id ? lostItem : i.id === foundItem.id ? foundItem : i
        )
      );
      setSelectedLost(lostItem);
      setSelectedFound(foundItem);
      setSuccess(
        `Successfully matched "${lostItem.title}" and "${foundItem.title}". Both reports are now marked MATCHED.`
      );
      setMatchNotes('');
    } catch (err: any) {
      setError(err.message || 'Failed to match reports.');
    } finally {
      setMatching(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          Compare & Match Lost and Found Reports
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Select one Lost report and one Found report to inspect photos, descriptions, dates, and submitters side-by-side before marking them Matched.
        </p>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2 font-medium">
          <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Side-by-Side Comparison Panel */}
      {(selectedLost || selectedFound) && (
        <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-sm p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <GitCompare className="w-5 h-5 text-indigo-600" /> Side-by-Side Comparison
            </h3>
            <button
              onClick={() => {
                setSelectedLost(null);
                setSelectedFound(null);
              }}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Clear Selection
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Selected Lost */}
            <div className="p-4 rounded-xl bg-indigo-50/40 border border-indigo-200 space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                Selected Lost Report
              </span>
              {selectedLost ? (
                <>
                  <div className="h-48 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                    <ItemPhoto
                      path={selectedLost.image_path}
                      alt={selectedLost.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-slate-900 text-sm">{selectedLost.title}</h4>
                    <StatusBadge status={selectedLost.status} type="item" />
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{selectedLost.description}</p>
                  <div className="text-[11px] text-slate-600 space-y-1 pt-2 border-t border-indigo-100">
                    <p className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-indigo-600" />
                      <strong>{selectedLost.reporter?.full_name}</strong> ({selectedLost.reporter?.email})
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-indigo-600" /> {selectedLost.location}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-indigo-600" /> {formatDate(selectedLost.incident_date)}
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-500 py-8 text-center">
                  Select a Lost Item from the left list below.
                </p>
              )}
            </div>

            {/* Selected Found */}
            <div className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-200 space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                Selected Found Report
              </span>
              {selectedFound ? (
                <>
                  <div className="h-48 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                    <ItemPhoto
                      path={selectedFound.image_path}
                      alt={selectedFound.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-slate-900 text-sm">{selectedFound.title}</h4>
                    <StatusBadge status={selectedFound.status} type="item" />
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{selectedFound.description}</p>
                  <div className="text-[11px] text-slate-600 space-y-1 pt-2 border-t border-emerald-100">
                    <p className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-emerald-600" />
                      <strong>{selectedFound.reporter?.full_name}</strong> ({selectedFound.reporter?.email})
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" /> {selectedFound.location}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600" /> {formatDate(selectedFound.incident_date)}
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-500 py-8 text-center">
                  Select a Found Item from the right list below.
                </p>
              )}
            </div>
          </div>

          {selectedLost && selectedFound && (
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Comparison & Match Verification Notes
                </label>
                <input
                  type="text"
                  value={matchNotes}
                  onChange={(e) => setMatchNotes(e.target.value)}
                  placeholder="e.g. Photos, color, and campus location match; inviting owner for ID verification."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div className="flex justify-end">
                <button
                  onClick={handleConfirmMatch}
                  disabled={matching}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-white text-xs font-bold shadow-sm disabled:opacity-50"
                >
                  <GitCompare className="w-4 h-4" />
                  {matching ? 'Recording Match...' : 'Confirm Match & Mark Both Matched'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Two-Column Selection Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lost Reports Column */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-base">
              Lost Reports ({lostItems.length})
            </h3>
            <p className="text-xs text-slate-500">Click any Lost report to compare</p>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {lostItems.map((item) => {
              const isSelected = selectedLost?.id === item.id;
              const isSuggested = suggestedLostIds.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedLost(item)}
                  className={`w-full text-left p-3.5 rounded-xl border-2 transition-all flex items-center gap-3 ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70'
                      : isSuggested
                      ? 'border-amber-300 bg-amber-50/40 hover:border-amber-400'
                      : 'border-slate-100 hover:border-slate-300 bg-slate-50/40'
                  }`}
                >
                  <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                    <ItemPhoto
                      path={item.image_path}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-slate-900 truncate">{item.title}</span>
                      <StatusBadge status={item.status} type="item" />
                    </div>
                    {isSuggested && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                        <Sparkles className="w-3 h-3" /> Potential Match
                      </span>
                    )}
                    <p className="text-[11px] text-slate-600 truncate">
                      {item.reporter?.full_name} • {item.reporter?.email}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {item.location} • {formatDate(item.incident_date)}
                    </p>
                  </div>
                </button>
              );
            })}
            {lostItems.length === 0 && (
              <p className="text-center py-8 text-xs text-slate-400">No active lost reports.</p>
            )}
          </div>
        </div>

        {/* Found Reports Column */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-base">
              Found Reports ({foundItems.length})
            </h3>
            <p className="text-xs text-slate-500">Click any Found report to compare</p>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {foundItems.map((item) => {
              const isSelected = selectedFound?.id === item.id;
              const isSuggested = suggestedFoundIds.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedFound(item)}
                  className={`w-full text-left p-3.5 rounded-xl border-2 transition-all flex items-center gap-3 ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/70'
                      : isSuggested
                      ? 'border-amber-300 bg-amber-50/40 hover:border-amber-400'
                      : 'border-slate-100 hover:border-slate-300 bg-slate-50/40'
                  }`}
                >
                  <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                    <ItemPhoto
                      path={item.image_path}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-slate-900 truncate">{item.title}</span>
                      <StatusBadge status={item.status} type="item" />
                    </div>
                    {isSuggested && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                        <Sparkles className="w-3 h-3" /> Potential Match
                      </span>
                    )}
                    <p className="text-[11px] text-slate-600 truncate">
                      {item.reporter?.full_name} • {item.reporter?.email}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {item.location} • {formatDate(item.incident_date)}
                    </p>
                  </div>
                </button>
              );
            })}
            {foundItems.length === 0 && (
              <p className="text-center py-8 text-xs text-slate-400">No active found reports.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
