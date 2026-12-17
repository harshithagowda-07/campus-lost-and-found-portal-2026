import React, { useState, useEffect } from 'react';
import { History, Shield, Clock, FileText, CheckCircle, AlertTriangle } from 'lucide-react';
import { auditService } from '../../services/auditService';
import { AuditLog } from '../../types';
import { formatDateTime } from '../../lib/utils';

export const AdminAuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    auditService
      .getAuditLogs(100, 0)
      .then(setLogs)
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Administrative Audit Log</h1>
        <p className="text-xs text-slate-500 mt-1">
          Chronological record of privileged administrative actions, claim approvals, status transitions, and role edits.
        </p>
      </div>

      {loading ? (
        <div className="py-12 flex justify-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : logs.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="divide-y divide-slate-100">
            {logs.map((log) => (
              <div key={log.id} className="p-4 hover:bg-slate-50/50 transition-colors flex items-start gap-3.5">
                <div className="p-2 rounded-xl bg-slate-100 text-slate-600 shrink-0 mt-0.5">
                  <Shield className="w-4 h-4 text-indigo-700" />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-950 px-2 py-0.5 rounded bg-indigo-50 border border-indigo-100">
                      {log.action}
                    </span>
                    <span className="text-[11px] text-slate-400">{formatDateTime(log.created_at)}</span>
                  </div>

                  <p className="text-xs text-slate-700">
                    Target: <strong className="font-mono text-[11px]">{log.entity_type}</strong>{' '}
                    {log.entity_id && (
                      <span className="text-slate-400 font-mono text-[10px]">({log.entity_id})</span>
                    )}
                  </p>

                  {log.metadata && Object.keys(log.metadata).length > 0 && (
                    <pre className="p-2 bg-slate-50 rounded-lg text-[11px] font-mono text-slate-600 overflow-x-auto border border-slate-100 mt-1">
                      {JSON.stringify(log.metadata, null, 2)}
                    </pre>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8">
          <History className="w-12 h-12 text-slate-300 mx-auto mb-2" />
          <h3 className="text-base font-bold text-slate-900">No audit logs recorded yet</h3>
          <p className="text-xs text-slate-500">Privileged events will appear here automatically.</p>
        </div>
      )}
    </div>
  );
};
