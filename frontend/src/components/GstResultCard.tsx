import React from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  HelpCircle,
  Building,
  Calendar,
  FileText,
  MapPin,
  Tag,
  ShieldCheck,
  Briefcase,
  Layers,
  Clock,
  Database,
  FlaskConical,
} from 'lucide-react';
import { GstSearchResult } from '../types/gst';

interface GstResultCardProps {
  result: GstSearchResult;
}

export const GstResultCard: React.FC<GstResultCardProps> = ({ result }) => {
  const { data, source, mode, timestamp } = result;

  const getStatusBadge = (status: string) => {
    const s = (status || '').toLowerCase();

    if (s.includes('active')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider shadow-sm">
          <CheckCircle2 className="w-4 h-4" />
          <span>Active Taxpayer</span>
        </span>
      );
    }

    if (s.includes('cancel')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold uppercase tracking-wider shadow-sm">
          <XCircle className="w-4 h-4" />
          <span>Cancelled</span>
        </span>
      );
    }

    if (s.includes('suspend')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider shadow-sm">
          <AlertTriangle className="w-4 h-4" />
          <span>Suspended</span>
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-500/10 border border-slate-500/30 text-slate-400 text-xs font-bold uppercase tracking-wider shadow-sm">
        <HelpCircle className="w-4 h-4" />
        <span>{status || 'Not available'}</span>
      </span>
    );
  };

  const formattedTime = timestamp
    ? new Date(timestamp).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : 'Not available';

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Sandbox vs Production Mode Banner */}
      {mode === 'sandbox' ? (
        <div className="flex items-start gap-3 p-4 bg-amber-950/50 border border-amber-800/60 rounded-2xl text-xs text-amber-200 shadow-md">
          <FlaskConical className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-amber-300 font-bold block mb-0.5 uppercase tracking-wide">
              Sandbox / Test Environment
            </strong>
            Data returned from sandbox environment — Data is not live GST taxpayer data.
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 p-4 bg-sky-950/60 border border-sky-800/60 rounded-2xl text-xs text-sky-200 shadow-md">
          <ShieldCheck className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-sky-300 font-bold block mb-0.5 uppercase tracking-wide">
              GSTIN details retrieved from GST API
            </strong>
            Real business information received directly from the authenticated GST data provider.
          </div>
        </div>
      )}

      {/* Main Result Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-800 relative overflow-hidden">
        {/* Card Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
          <div>
            <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">GSTIN RECORD</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-wide mt-0.5">
              {data.gstin}
            </h2>
          </div>
          <div>{getStatusBadge(data.status)}</div>
        </div>

        {/* Source & Timestamp Metadata Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3 px-4 my-6 bg-slate-950/60 rounded-2xl border border-slate-800/80 text-xs text-slate-400 font-mono">
          <div className="flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-sky-400" />
            <span>Source:</span>
            <strong className="text-slate-200 font-sans">{source}</strong>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            <span>Last checked:</span>
            <strong className="text-slate-200 font-sans">{formattedTime}</strong>
          </div>
        </div>

        {/* Grid Sections: Two Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-6">
          {/* Column 1: GST Registration Details */}
          <div className="space-y-5">
            <h3 className="text-sm uppercase tracking-wider font-bold text-sky-400 flex items-center gap-2 pb-2 border-b border-slate-800/60">
              <FileText className="w-4 h-4" />
              GST REGISTRATION DETAILS
            </h3>

            <div className="space-y-4">
              <div>
                <span className="text-xs text-slate-400 block mb-1">Registration Date</span>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>{data.registrationDate || 'Not available'}</span>
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 block mb-1">Taxpayer Type</span>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                  <Tag className="w-4 h-4 text-slate-400" />
                  <span>{data.taxpayerType || 'Not available'}</span>
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 block mb-1">Constitution of Business</span>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                  <Briefcase className="w-4 h-4 text-slate-400" />
                  <span>{data.constitution || 'Not available'}</span>
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 block mb-1">Registered Jurisdiction State</span>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>{data.state || 'Not available'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Taxpayer Business Entity */}
          <div className="space-y-5">
            <h3 className="text-sm uppercase tracking-wider font-bold text-sky-400 flex items-center gap-2 pb-2 border-b border-slate-800/60">
              <Building className="w-4 h-4" />
              TAXPAYER BUSINESS ENTITY
            </h3>

            <div className="space-y-4">
              <div>
                <span className="text-xs text-slate-400 block mb-1">Legal Name of Business</span>
                <div className="text-base font-bold text-white tracking-wide">
                  {data.legalName || 'Not available'}
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 block mb-1">Trade Name</span>
                <div className="text-sm font-semibold text-slate-200">
                  {data.tradeName || 'Not available'}
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 block mb-1">Principal Place of Business</span>
                <div className="text-xs sm:text-sm text-slate-300 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80 leading-relaxed font-mono">
                  {data.principalAddress || 'Not available'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Business Activities Section */}
        <div className="pt-6 border-t border-slate-800/80">
          <h3 className="text-sm uppercase tracking-wider font-bold text-sky-400 flex items-center gap-2 mb-3">
            <Layers className="w-4 h-4" />
            NATURE / TYPE OF BUSINESS ACTIVITIES
          </h3>

          {data.natureOfBusiness && data.natureOfBusiness.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {data.natureOfBusiness.map((activity, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/60 text-slate-200 text-xs font-medium"
                >
                  {activity}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-xs text-slate-400 italic">Not available</span>
          )}
        </div>
      </div>
    </div>
  );
};
