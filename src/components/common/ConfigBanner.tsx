import React, { useState } from 'react';
import { AlertCircle, Database, X, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const ConfigBanner: React.FC = () => {
  const { isConfigured } = useAuth();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // In production when Supabase is configured, keep the top bar clean
  if (isConfigured) {
    return null;
  }

  return (
    <>
      <div className="text-xs py-2.5 px-4 bg-amber-600 text-amber-50 border-b border-amber-700">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-200" />
            <span>
              <strong className="font-semibold">Supabase Backend Required:</strong> Environment
              variables <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> are
              not configured. Connect your Supabase project to enable authentication, database, and
              photo uploads.
            </span>
          </div>

          <button
            onClick={() => setShowGuideModal(true)}
            className="inline-flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white font-semibold px-3 py-1 rounded-lg transition-colors text-xs"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Setup Instructions</span>
          </button>
        </div>
      </div>

      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-campus-50 text-campus-700 rounded-lg">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Supabase Production Setup Guide
                  </h3>
                  <p className="text-xs text-slate-500">
                    Configure real authentication, PostgreSQL RLS, and private Storage
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGuideModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs text-slate-700 leading-relaxed">
              <div>
                <h4 className="font-bold text-slate-900 mb-1">1. Add Environment Variables</h4>
                <p className="text-slate-600 mb-2">
                  In <code>.env</code> (local) and Vercel Project Settings → Environment Variables:
                </p>
                <pre className="p-3 bg-slate-900 text-slate-100 rounded-xl font-mono text-[11px] overflow-x-auto">
                  VITE_SUPABASE_URL=https://your-project-id.supabase.co
                  {"\n"}VITE_SUPABASE_ANON_KEY=your-anon-publishable-key
                </pre>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-1">2. Run SQL Migrations in Order</h4>
                <ol className="list-decimal list-inside space-y-1 text-slate-600">
                  <li><code>supabase/migrations/20261029000001_initial_schema.sql</code></li>
                  <li><code>supabase/migrations/20261029000002_row_level_security.sql</code></li>
                  <li><code>supabase/migrations/20261216000001_strict_privacy_and_verification.sql</code></li>
                </ol>
              </div>

              <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-200">
                <h4 className="font-bold text-indigo-950 mb-1 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-indigo-700" />
                  3. Provision Admin Account Securely
                </h4>
                <p className="text-indigo-900 mb-2">
                  Create your admin user in Supabase Auth (or register via the site), then promote
                  that account in the Supabase SQL Editor:
                </p>
                <pre className="p-2.5 bg-slate-900 text-amber-200 rounded-lg font-mono text-[11px] overflow-x-auto">
                  UPDATE public.profiles
                  {"\n"}SET role = 'admin'
                  {"\n"}WHERE email = 'admin@campus.edu';
                </pre>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setShowGuideModal(false)}
                className="px-4 py-2 text-xs font-semibold text-white bg-campus-600 hover:bg-campus-700 rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
