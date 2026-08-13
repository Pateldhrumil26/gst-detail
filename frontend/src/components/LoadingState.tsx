import React from 'react';

export const LoadingState: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto glass-panel rounded-3xl p-8 space-y-6 animate-pulse">
      <div className="flex justify-between items-center pb-6 border-b border-slate-800">
        <div className="space-y-2">
          <div className="h-3 w-24 bg-slate-800 rounded" />
          <div className="h-8 w-64 bg-slate-700 rounded-lg" />
        </div>
        <div className="h-8 w-32 bg-slate-800 rounded-full" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
        <div className="space-y-4">
          <div className="h-4 w-40 bg-slate-800 rounded" />
          <div className="h-12 bg-slate-800/60 rounded-xl" />
          <div className="h-12 bg-slate-800/60 rounded-xl" />
          <div className="h-12 bg-slate-800/60 rounded-xl" />
        </div>
        <div className="space-y-4">
          <div className="h-4 w-40 bg-slate-800 rounded" />
          <div className="h-12 bg-slate-800/60 rounded-xl" />
          <div className="h-12 bg-slate-800/60 rounded-xl" />
          <div className="h-20 bg-slate-800/60 rounded-xl" />
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800 space-y-3">
        <div className="h-4 w-48 bg-slate-800 rounded" />
        <div className="flex gap-2">
          <div className="h-8 w-28 bg-slate-800/80 rounded-xl" />
          <div className="h-8 w-36 bg-slate-800/80 rounded-xl" />
          <div className="h-8 w-24 bg-slate-800/80 rounded-xl" />
        </div>
      </div>
    </div>
  );
};
