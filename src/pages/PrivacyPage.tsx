import React from 'react';
import { Lock, ShieldCheck, EyeOff, Database, FileText } from 'lucide-react';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-5">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-campus-700 bg-campus-50 px-2.5 py-0.5 rounded mb-2">
          Privacy & Access Control Policy
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Privacy Policy</h1>
        <p className="text-xs text-slate-500 mt-1">
          Effective Date: Academic Year 2026–2027 • Central University Campus Services
        </p>
      </div>

      <div className="prose prose-slate max-w-none text-sm text-slate-700 leading-relaxed space-y-6">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Lock className="w-5 h-5 text-campus-600" /> 1. Strict Report Confidentiality
          </h2>
          <p>
            The Central University Lost & Found Portal enforces strict tenant privacy. Students cannot
            view other students' reports, and Staff cannot view other staff members' or students'
            reports. Users can view only their own submitted reports and current review status.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <EyeOff className="w-5 h-5 text-campus-600" /> 2. Protected Item Photos & Storage
          </h2>
          <p>
            Mandatory item photographs are stored in a private storage bucket and served through
            time-limited signed links accessible only to the submitting user and authorized Campus
            Administrators.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-campus-600" /> 3. Administrator Review & Owner Verification
          </h2>
          <p>
            Only authorized Campus Administrators can view all Lost and Found submissions, compare
            reports, verify actual ownership before handover, and mark items as Pending, Verified,
            Matched, or Returned.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Database className="w-5 h-5 text-campus-600" /> 4. Backend Database Enforcement
          </h2>
          <p>
            All role isolation and privacy boundaries are enforced at the PostgreSQL database and
            Supabase Storage layers using Row Level Security (RLS) policies and server triggers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-campus-600" /> 5. Contacting the Campus Privacy Desk
          </h2>
          <p>
            For questions regarding records retention or privacy compliance, contact the Campus
            Safety & Information Governance Desk at <code>lostandfound@campus.edu</code>.
          </p>
        </section>
      </div>
    </div>
  );
};
