import React from 'react';
import { ShieldCheck, Building2, Server } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="text-center pt-8 pb-6 px-4">
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-sky-400 text-xs font-semibold tracking-wide uppercase mb-4 shadow-sm">
        <Server className="w-3.5 h-3.5" />
        <span>Data retrieved from configured GST API provider</span>
      </div>

      <div className="flex items-center justify-center gap-3 mb-2">
        <div className="p-3 bg-gradient-to-br from-sky-500 to-blue-700 rounded-2xl shadow-lg shadow-sky-500/20 text-white">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          GSTIN Business Lookup
        </h1>
      </div>

      <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto font-medium">
        Verify GST registration and view available taxpayer information.
      </p>

      <div className="flex items-center justify-center gap-6 mt-4 text-xs text-slate-400">
        <span className="flex items-center gap-1.5">
          <Building2 className="w-4 h-4 text-sky-400" /> Real Taxpayer Data
        </span>
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400" /> Structure & API Status Verification
        </span>
      </div>
    </header>
  );
};
