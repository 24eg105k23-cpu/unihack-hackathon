import React from 'react';
import { Sparkles, Layers, Play, CheckCircle2, AlertCircle } from 'lucide-react';

interface NavbarProps {
  totalLoaded: number;
  totalEnriched: number;
  needsReviewCount: number;
  onRunBatch: () => void;
  isProcessing: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  totalLoaded,
  totalEnriched,
  needsReviewCount,
  onRunBatch,
  isProcessing,
}) => {
  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center space-x-3">
        <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/20">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-base font-semibold text-slate-100 tracking-tight">Product Intelligence AI</h1>
            <span className="px-2 py-0.5 text-[10px] font-medium bg-blue-950 text-blue-400 border border-blue-800/60 rounded">
              ENTERPRISE B2B
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Turn messy industrial catalog data into validated commerce-ready product intelligence.
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* Status Indicators */}
        <div className="hidden md:flex items-center space-x-3 text-xs">
          <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-slate-800/80 border border-slate-700/60 rounded-md text-slate-300">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <span>Catalog: <strong>{totalLoaded}</strong></span>
          </div>

          <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-emerald-950/40 border border-emerald-800/50 rounded-md text-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Enriched: <strong>{totalEnriched}</strong></span>
          </div>

          {needsReviewCount > 0 && (
            <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-amber-950/40 border border-amber-800/50 rounded-md text-amber-300">
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>Review: <strong>{needsReviewCount}</strong></span>
            </div>
          )}
        </div>

        {/* Global Action Button */}
        <button
          id="btn-nav-run-batch"
          onClick={onRunBatch}
          disabled={isProcessing || totalLoaded === 0}
          className={`flex items-center space-x-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors shadow-sm ${
            isProcessing
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/30'
          }`}
        >
          <Play className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
          <span>{isProcessing ? 'Processing Pipeline...' : 'Enrich All Products'}</span>
        </button>
      </div>
    </header>
  );
};
