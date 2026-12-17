import React from 'react';
import { ShieldAlert, CheckCircle, Scale, Building } from 'lucide-react';

export const TermsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-5">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-campus-700 bg-campus-50 px-2.5 py-0.5 rounded mb-2">
          University Code of Conduct
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Terms and Conditions</h1>
        <p className="text-xs text-slate-500 mt-1">
          Campus Possession Recovery & Custody Policy
        </p>
      </div>

      <div className="prose prose-slate max-w-none text-sm text-slate-700 leading-relaxed space-y-6">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Scale className="w-5 h-5 text-campus-600" /> 1. Accuracy of Submissions
          </h2>
          <p>
            Users must submit authentic, truthful reports regarding lost and found belongings. Submitting
            fictitious reports or filing claims for possessions that do not belong to you constitutes a
            violation of the University Code of Student Conduct and may result in disciplinary action.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-campus-600" /> 2. Prohibition of Fraudulent Claims
          </h2>
          <p>
            An item description or photograph is <strong>not proof of ownership</strong>. Claimants must
            demonstrate verified private knowledge or credentials. Falsifying serial numbers or claiming
            unowned electronics will result in referral to the Dean of Students.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Building className="w-5 h-5 text-campus-600" /> 3. Authorized Safe Custody & Handover
          </h2>
          <p>
            All physical exchanges of verified items must take place at official university safety desks
            (e.g., Central Security Desk, Library Circulation Desk). Never agree to meet unverified
            individuals in private or off-campus locations.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-campus-600" /> 4. Unclaimed Property Protocol
          </h2>
          <p>
            Items held in campus safe custody for greater than 90 calendar days without a pending claim
            will be handled in accordance with state and university property disposition statutes.
          </p>
        </section>
      </div>
    </div>
  );
};
