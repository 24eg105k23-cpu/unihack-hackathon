import React from 'react';
import {
  Boxes,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  Zap,
  Activity,
  Layers,
  Search,
} from 'lucide-react';
import { EnrichedProduct, RawProduct } from '../types';
import { NavigationTab } from './Sidebar';

interface DashboardViewProps {
  rawProducts: RawProduct[];
  enrichedProducts: EnrichedProduct[];
  onNavigate: (tab: NavigationTab) => void;
  onOpenUpload: () => void;
  onRunBatch: () => void;
  isProcessing: boolean;
  onSelectProductForDetail: (product: EnrichedProduct) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  rawProducts,
  enrichedProducts,
  onNavigate,
  onOpenUpload,
  onRunBatch,
  isProcessing,
  onSelectProductForDetail,
}) => {
  const totalLoaded = rawProducts.length;
  const totalProcessed = enrichedProducts.length;

  const highConfidenceCount = enrichedProducts.filter(p => p.confidence.level === 'high').length;
  const mediumConfidenceCount = enrichedProducts.filter(p => p.confidence.level === 'medium').length;
  const needsReviewCount = enrichedProducts.filter(p => p.status === 'needs_review' || p.confidence.level === 'review').length;

  const passValidationCount = enrichedProducts.filter(p => p.validation.status === 'PASS').length;
  const validationPassRate = totalProcessed > 0 ? Math.round((passValidationCount / totalProcessed) * 100) : 0;

  const avgConfidence = totalProcessed > 0
    ? Math.round(enrichedProducts.reduce((acc, p) => acc + p.confidence.overall, 0) / totalProcessed)
    : 0;

  // Primary demo product (PDSH4816AF)
  const heroProduct = enrichedProducts.find(p => p.raw.Mfg_Part_Num === 'PDSH4816AF') || enrichedProducts[0];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-blue-950/80 border border-blue-800/60 text-blue-400 text-xs font-semibold">
              <Zap className="w-3.5 h-3.5" />
              <span>Industrial Product Catalog Intelligence</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-100 tracking-tight">
              Transform Incomplete Catalog Feeds into Commerce-Ready Intelligence
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Standardize manufacturer aliases, resolve brand trademarks, parse complex technical abbreviations, normalize units & fractional dimensions, and generate compliant B2B ecommerce specifications with zero hallucinations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              id="btn-dash-upload-csv"
              onClick={onOpenUpload}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-lg transition-colors flex items-center space-x-2"
            >
              <Layers className="w-4 h-4 text-slate-400" />
              <span>Import Dataset</span>
            </button>
            <button
              id="btn-dash-enrich-all"
              onClick={onRunBatch}
              disabled={isProcessing || totalLoaded === 0}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm flex items-center space-x-2"
            >
              <Zap className="w-4 h-4" />
              <span>{isProcessing ? 'Enriching...' : 'Run Pipeline'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 6 Core KPI Cards (Real Application Data) */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Products Loaded */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Products Loaded</span>
            <Boxes className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100 tracking-tight">{totalLoaded.toLocaleString()}</div>
          <div className="text-[11px] text-slate-400">Total in catalog buffer</div>
        </div>

        {/* Products Processed */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Processed</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100 tracking-tight">{totalProcessed.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-400 font-medium">
            {totalLoaded > 0 ? `${Math.round((totalProcessed / totalLoaded) * 100)}% complete` : '0%'}
          </div>
        </div>

        {/* High Confidence */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>High Conf. (≥90%)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 tracking-tight">{highConfidenceCount.toLocaleString()}</div>
          <div className="text-[11px] text-slate-400">Verified extraction</div>
        </div>

        {/* Needs Review */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Needs Review</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400 tracking-tight">{needsReviewCount.toLocaleString()}</div>
          <div className="text-[11px] text-slate-400">Low conf. / flagged</div>
        </div>

        {/* Validation Pass Rate */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Pass Rate</span>
            <ShieldCheck className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-blue-400 tracking-tight">{validationPassRate}%</div>
          <div className="text-[11px] text-slate-400">Rules & UOM passed</div>
        </div>

        {/* Average Confidence */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Avg Confidence</span>
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-indigo-300 tracking-tight">{avgConfidence}%</div>
          <div className="text-[11px] text-slate-400">Field-weighted score</div>
        </div>
      </div>

      {/* Primary Vertical Slice Showcase (PDSH4816AF or Active Demo Product) */}
      {heroProduct && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold px-2 py-0.5 bg-blue-950 text-blue-400 border border-blue-800/60 rounded">
                  DEMO CATEGORY BENCHMARK
                </span>
                <span className="text-xs text-slate-400">Built-In Dishwasher Vertical Slice</span>
              </div>
              <h3 className="text-lg font-bold text-slate-100">
                Live Before & After Product Intelligence
              </h3>
            </div>
            <button
              onClick={() => onSelectProductForDetail(heroProduct)}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center space-x-1.5 transition-colors"
            >
              <span>Inspect Full Field Audit</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Raw Input Card */}
            <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <span className="text-xs font-mono uppercase text-slate-400 tracking-wider">Raw Input Record</span>
                  <span className="text-[11px] font-mono bg-slate-900 text-slate-400 px-2 py-0.5 rounded border border-slate-800">
                    MPN: {heroProduct.raw.Mfg_Part_Num}
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Raw Description:</span>
                    <p className="font-mono text-slate-200 bg-slate-900/90 p-2.5 rounded border border-slate-800">
                      "{heroProduct.raw.Part_Desc}"
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="bg-slate-900/60 p-2 rounded border border-slate-800/60">
                      <span className="text-slate-400 block">Manufacturer Feed:</span>
                      <span className="text-slate-300 font-mono">{heroProduct.raw.Part_Manuf || '—'}</span>
                    </div>
                    <div className="bg-slate-900/60 p-2 rounded border border-slate-800/60">
                      <span className="text-slate-400 block">Unilog Brand Feed:</span>
                      <span className="text-amber-400/90 font-mono">{heroProduct.raw.Unilog_Brand || '—'}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-2 text-[11px] text-slate-400 flex items-center space-x-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>Messy, unbranded, unparsed abbreviations without commerce descriptions.</span>
              </div>
            </div>

            {/* Enriched Intelligence Card */}
            <div className="bg-blue-950/20 border border-blue-500/30 rounded-xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-blue-900/40 pb-2.5">
                  <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">AI Enriched Intelligence</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-[11px] font-semibold bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800/60">
                      {heroProduct.confidence.overall}% Confidence
                    </span>
                    <span className="text-[11px] font-semibold bg-blue-900/60 text-blue-300 px-2 py-0.5 rounded border border-blue-700/60">
                      {heroProduct.validation.status}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-100">
                    {heroProduct.descriptions.productTitle}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[11px] px-2 py-0.5 bg-slate-900 border border-slate-700 text-slate-300 rounded">
                      Brand: <strong className="text-blue-300">{heroProduct.canonicalBrand.normalized}</strong>
                    </span>
                    {heroProduct.attributes['Series'] && (
                      <span className="text-[11px] px-2 py-0.5 bg-slate-900 border border-slate-700 text-slate-300 rounded">
                        Series: <strong className="text-slate-200">{heroProduct.attributes['Series'].normalizedValue}</strong>
                      </span>
                    )}
                    {heroProduct.attributes['Number of Wash Cycles'] && (
                      <span className="text-[11px] px-2 py-0.5 bg-slate-900 border border-slate-700 text-slate-300 rounded">
                        Cycles: <strong className="text-slate-200">{heroProduct.attributes['Number of Wash Cycles'].normalizedValue}</strong>
                      </span>
                    )}
                    {heroProduct.attributes['Sound Level'] && (
                      <span className="text-[11px] px-2 py-0.5 bg-slate-900 border border-slate-700 text-slate-300 rounded">
                        Sound: <strong className="text-slate-200">{heroProduct.attributes['Sound Level'].normalizedValue}</strong>
                      </span>
                    )}
                    {heroProduct.attributes['Material'] && (
                      <span className="text-[11px] px-2 py-0.5 bg-slate-900 border border-slate-700 text-slate-300 rounded">
                        Material: <strong className="text-slate-200">{heroProduct.attributes['Material'].normalizedValue}</strong>
                      </span>
                    )}
                    {heroProduct.attributes['Voltage Rating'] && (
                      <span className="text-[11px] px-2 py-0.5 bg-slate-900 border border-slate-700 text-slate-300 rounded">
                        Voltage: <strong className="text-slate-200">{heroProduct.attributes['Voltage Rating'].normalizedValue}</strong>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed pt-1">
                    {heroProduct.descriptions.shortDescription}
                  </p>
                </div>
              </div>

              <div className="pt-2 text-[11px] text-emerald-400 flex items-center space-x-1.5 border-t border-blue-900/30">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Validated against Controlled Vocabulary LOV with full traceability.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Access Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          onClick={() => onNavigate('products')}
          className="bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 rounded-xl p-5 cursor-pointer transition-all space-y-2 group"
        >
          <div className="w-8 h-8 rounded-lg bg-blue-950 text-blue-400 flex items-center justify-center">
            <Search className="w-4 h-4" />
          </div>
          <h4 className="text-sm font-semibold text-slate-200 group-hover:text-blue-400 transition-colors">
            Natural Language Catalog Search
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Execute queries like "Show stainless steel dishwashers with 120 V" translated into deterministic multi-attribute filters.
          </p>
        </div>

        <div
          onClick={() => onNavigate('review-queue')}
          className="bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 rounded-xl p-5 cursor-pointer transition-all space-y-2 group"
        >
          <div className="w-8 h-8 rounded-lg bg-amber-950 text-amber-400 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <h4 className="text-sm font-semibold text-slate-200 group-hover:text-amber-400 transition-colors">
            Human Review Queue ({needsReviewCount})
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Triage low confidence predictions, accept suggestions, or edit attributes with immediate deterministic re-validation.
          </p>
        </div>

        <div
          onClick={() => onNavigate('evaluation')}
          className="bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 rounded-xl p-5 cursor-pointer transition-all space-y-2 group"
        >
          <div className="w-8 h-8 rounded-lg bg-emerald-950 text-emerald-400 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h4 className="text-sm font-semibold text-slate-200 group-hover:text-emerald-400 transition-colors">
            Ground Truth Evaluation
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Benchmark AI extraction accuracy directly against expected delivery format CSV specifications.
          </p>
        </div>
      </div>
    </div>
  );
};
