import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Mail, Phone, MapPin, Lock } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-14 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Col 1: Brand & Purpose */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-campus-500 flex items-center justify-center text-white">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="font-bold text-white text-lg tracking-tight">
                Campus Lost & Found
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Official university portal for confidentially reporting lost and found items,
              verified ownership matching, and secure campus handover management.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Private reports protected by database Row Level Security</span>
            </div>
          </div>

          {/* Col 2: Portal Access */}
          <div>
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">
              Portal Access
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Student & Staff Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Create Campus Account
                </Link>
              </li>
              <li>
                <Link to="/report/lost" className="hover:text-white transition-colors">
                  Report Lost Item
                </Link>
              </li>
              <li>
                <Link to="/report/found" className="hover:text-white transition-colors">
                  Report Found Item
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-white transition-colors">
                  Administrator Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Privacy & Verification */}
          <div>
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">
              Privacy & Handover Policy
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="font-bold text-campus-400">•</span>
                <span>Individual reports are private and visible only to the submitter and Campus Admin.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-campus-400">•</span>
                <span>Mandatory item photos assist administration in accurately comparing lost and found reports.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-campus-400">•</span>
                <span>Admin verifies actual ownership before authorizing physical item handover.</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Campus Safety Office Contact */}
          <div>
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">
              Campus Safety Desk
            </h4>
            <div className="space-y-3 text-xs text-slate-400">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-campus-400 shrink-0" />
                <span>Central Security Desk, Main Campus Admin Hall</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-campus-400 shrink-0" />
                <span>Security Helpline: (555) 019-2834</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-campus-400 shrink-0" />
                <span>lostandfound@campus.edu</span>
              </div>
              <div className="pt-2 text-[11px] text-slate-500">
                Operating Hours: Mon–Fri 08:00–18:00 | Sat 09:00–14:00
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Central University Campus Services. All rights reserved.</p>
          <div className="flex items-center space-x-6">
            <Link to="/privacy" className="hover:text-slate-200 transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-slate-200 transition-colors">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
