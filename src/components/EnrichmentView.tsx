import React, { useState } from 'react';
import {
  Zap,
  Play,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  Check,
  Activity,
  Maximize2,
} from 'lucide-react';
import { EnrichedProduct, RawProduct } from '../types';

interface EnrichmentViewProps {
  rawProducts: RawProduct[];
  enrichedProducts: EnrichedProduct[];
  onRunBatch: () => void;
  onSelectProductForDetail: (product: EnrichedProduct) => void;
  isProcessing: boolean;
  batchProgress: {
    processed: number;
    total: number;
    currentMpn: string;
  };
}

export const EnrichmentView: React.FC<EnrichmentViewProps> = ({
  rawProducts,
  enrichedProducts,
  onRunBatch,
  onSelectProductForDetail,
  isProcessing,
  batchProgress,
}) => {
  const [selectedProductMpn, setSelectedProductMpn] = useState<string>('PDSH4816AF');
  const [activeStepTab, setActiveStepTab] = useState<number>(1);

  // Active inspected product
  const activeProduct = enrichedProducts.find(p => p.raw.Mfg_Part_Num === selectedProductMpn) || enrichedProducts[0];

  const progressPercent = batchProgress.total > 0
    ? Math.round((batchProgress.processed / batchProgress.total) * 100)
    : enrichedProducts.length > 0 && rawProducts.length > 0
    ? Math.round((enrichedProducts.length / rawProducts.length) * 100)
    : 0;

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-blue-950/80 border border-blue-800/60 text-blue-400 text-xs font-semibold mb-1">
            <Zap className="w-3.5 h-3.5" />
            <span>Hybrid Pipeline Engine</span>
          </div>
          <h2 className="text-xl font-bold text-slate-100 tracking-tight">
            AI Enrichment & Transformation Pipeline
          </h2>
          <p className="text-xs text-slate-400">
            Real-time multi-stage pipeline: deterministic normalization, controlled vocabulary resolution, and zero-hallucination semantic extraction.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            id="btn-enrichment-run-batch"
            onClick={onRunBatch}
            disabled={isProcessing || rawProducts.length === 0}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm flex items-center space-x-2 disabled:opacity-50"
          >
            <Play className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
            <span>{isProcessing ? 'Enriching Pipeline...' : 'Process All Products'}</span>
          </button>
        </div>
      </div>

      {/* Batch Processing Progress Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 shadow-sm">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <Activity className={`w-4 h-4 ${isProcessing ? 'text-blue-400 animate-pulse' : 'text-slate-400'}`} />
            <span className="font-semibold text-slate-200">
              {isProcessing ? 'Batch Processing in Progress...' : 'Pipeline Ready'}
            </span>
            {isProcessing && (
              <span className="text-[11px] font-mono text-blue-400 bg-blue-950 px-2 py-0.5 rounded border border-blue-800/60">
                Current: {batchProgress.currentMpn}
              </span>
            )}
          </div>
          <div className="font-mono text-slate-300 font-semibold">
            {batchProgress.processed || enrichedProducts.length} / {batchProgress.total || rawProducts.length} products ({progressPercent}%)
          </div>
        </div>

        <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-blue-600 h-full rounded-full transition-all duration-300 relative"
            style={{ width: `${progressPercent}%` }}
          >
            {isProcessing && (
              <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full" />
            )}
          </div>
        </div>
      </div>

      {/* 1. BEFORE / AFTER VISUALIZATION (Main Hackathon Showcase) */}
      {activeProduct && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400 block">
                Transformation Showcase
              </span>
              <h3 className="text-lg font-bold text-slate-100">
                Raw Catalog Feed vs Enriched Product Intelligence
              </h3>
            </div>

            {/* Product Selector Dropdown */}
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-slate-400">Select Example:</span>
              <select
                value={activeProduct.raw.Mfg_Part_Num}
                onChange={(e) => setSelectedProductMpn(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 font-mono text-xs focus:outline-none focus:border-blue-500"
              >
                {enrichedProducts.map(p => (
                  <option key={p.raw.Mfg_Part_Num} value={p.raw.Mfg_Part_Num}>
                    {p.raw.Mfg_Part_Num} — {p.classification.productType}
                  </option>
                ))}
              </select>
              <button
                onClick={() => onSelectProductForDetail(activeProduct)}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700"
                title="Open Complete Audit Modal"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch relative">
            {/* Raw Messy Product Card */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Raw Messy Input Feed
                    </span>
                  </div>
                  <span className="text-[11px] font-mono bg-slate-900 text-slate-400 px-2 py-0.5 rounded border border-slate-800">
                    Input Format
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[11px] mb-1">Part Description:</span>
                    <div className="font-mono text-slate-200 bg-slate-900 p-3 rounded-lg border border-slate-800/80 text-sm">
                      {activeProduct.raw.Part_Desc}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800/80">
                      <span className="text-slate-400 block text-[11px]">MPN:</span>
                      <span className="font-mono font-bold text-slate-200 text-sm">{activeProduct.raw.Mfg_Part_Num}</span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800/80">
                      <span className="text-slate-400 block text-[11px]">Part Manufacturer:</span>
                      <span className="font-mono text-slate-300">{activeProduct.raw.Part_Manuf || '—'}</span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800/80">
                      <span className="text-slate-400 block text-[11px]">Unilog Brand Feed:</span>
                      <span className="font-mono text-amber-400/90">{activeProduct.raw.Unilog_Brand || '—'}</span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800/80">
                      <span className="text-slate-400 block text-[11px]">DIB Brand Feed:</span>
                      <span className="font-mono text-slate-300">{activeProduct.raw.DIB_Brand || '—'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 text-[11px] text-amber-400 flex items-center space-x-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Issues: Missing structured attributes, no commerce copy, placeholder brand headers.</span>
              </div>
            </div>

            {/* AI Enriched Structured Product Card */}
            <div className="bg-gradient-to-br from-slate-950 to-blue-950/40 border border-blue-500/40 rounded-xl p-6 space-y-5 flex flex-col justify-between shadow-lg shadow-blue-950/20">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-blue-900/40">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
                      Commerce-Ready Product Record
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold bg-emerald-950 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-800/60">
                      {activeProduct.confidence.overall}% Confidence
                    </span>
                    <span className="text-xs font-bold bg-blue-900 text-blue-300 px-2.5 py-0.5 rounded-full border border-blue-700/60">
                      {activeProduct.validation.status}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="text-slate-400 block text-[11px] mb-1">Standardized Product Title:</span>
                    <h4 className="text-sm font-bold text-slate-100 leading-snug">
                      {activeProduct.descriptions.productTitle}
                    </h4>
                  </div>

                  {/* Key Extracted Specifications Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Brand</span>
                      <strong className="text-blue-300 font-semibold">{activeProduct.canonicalBrand.normalized}</strong>
                    </div>
                    {activeProduct.attributes['Series'] && (
                      <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Series</span>
                        <strong className="text-slate-200 font-semibold">{activeProduct.attributes['Series'].normalizedValue}</strong>
                      </div>
                    )}
                    <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Product Type</span>
                      <strong className="text-slate-200 font-semibold">{activeProduct.classification.productType}</strong>
                    </div>
                    {activeProduct.attributes['Number of Wash Cycles'] && (
                      <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Wash Cycles</span>
                        <strong className="text-slate-200 font-semibold">{activeProduct.attributes['Number of Wash Cycles'].normalizedValue}</strong>
                      </div>
                    )}
                    {activeProduct.attributes['Voltage Rating'] && (
                      <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Voltage</span>
                        <strong className="text-slate-200 font-semibold">{activeProduct.attributes['Voltage Rating'].normalizedValue}</strong>
                      </div>
                    )}
                    {activeProduct.attributes['Sound Level'] && (
                      <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Sound Level</span>
                        <strong className="text-slate-200 font-semibold">{activeProduct.attributes['Sound Level'].normalizedValue}</strong>
                      </div>
                    )}
                    {activeProduct.attributes['Material'] && (
                      <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Material</span>
                        <strong className="text-slate-200 font-semibold">{activeProduct.attributes['Material'].normalizedValue}</strong>
                      </div>
                    )}
                    {activeProduct.attributes['Width'] && (
                      <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Width (Norm UOM)</span>
                        <strong className="text-slate-200 font-semibold">{activeProduct.attributes['Width'].normalizedValue}</strong>
                      </div>
                    )}
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px] mb-1">Commerce Short Description:</span>
                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                      {activeProduct.descriptions.shortDescription}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-blue-900/40 text-[11px] text-emerald-400 flex items-center justify-between">
                <span className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Deterministic UOM & LOV Verified</span>
                </span>
                <span className="font-mono text-slate-400">
                  {Object.keys(activeProduct.attributes).length} attributes verified
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. EIGHT-STAGE INTERACTIVE PIPELINE AUDIT */}
      {activeProduct && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-sm">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400 block">
              Execution Traceability
            </span>
            <h3 className="text-lg font-bold text-slate-100">
              8-Stage Pipeline Execution Audit
            </h3>
            <p className="text-xs text-slate-400">
              Inspect step-by-step transformations, intermediate data representations, and execution timing.
            </p>
          </div>

          {/* Step Selector Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {activeProduct.pipelineLogs.map((log) => {
              const isActive = activeStepTab === log.step;
              return (
                <button
                  key={log.step}
                  onClick={() => setActiveStepTab(log.step)}
                  className={`p-2.5 rounded-lg text-left transition-all border ${
                    isActive
                      ? 'bg-blue-600/20 border-blue-500 text-blue-300 shadow-sm'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold">STEP 0{log.step}</span>
                    <span className={`w-2 h-2 rounded-full ${log.status === 'success' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                  </div>
                  <div className="text-xs font-semibold text-slate-200 truncate">{log.name}</div>
                  <div className="text-[10px] font-mono text-slate-400 mt-1">{log.durationMs} ms</div>
                </button>
              );
            })}
          </div>

          {/* Active Step Details Panel */}
          {activeProduct.pipelineLogs[activeStepTab - 1] && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-950 text-blue-400 flex items-center justify-center font-bold text-xs">
                    0{activeStepTab}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-100">
                      {activeProduct.pipelineLogs[activeStepTab - 1].name}
                    </h4>
                    <p className="text-xs text-slate-400">
                      {activeProduct.pipelineLogs[activeStepTab - 1].summary}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  Execution Time: {activeProduct.pipelineLogs[activeStepTab - 1].durationMs} ms
                </span>
              </div>

              {/* Step Specific Details */}
              <div className="text-xs space-y-3 font-mono">
                {activeStepTab === 1 && (
                  <div className="space-y-2 text-slate-300">
                    <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block text-[11px]">Extracted Model Number:</span>
                      <strong>{activeProduct.raw.Mfg_Part_Num}</strong>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block text-[11px]">Input Description:</span>
                      <span>{activeProduct.raw.Part_Desc}</span>
                    </div>
                  </div>
                )}

                {activeStepTab === 2 && (
                  <div className="grid grid-cols-2 gap-4 text-slate-300">
                    <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                      <span className="text-slate-400 text-[11px]">Manufacturer Resolution:</span>
                      <div className="text-slate-400 text-[11px]">Raw: "{activeProduct.canonicalManufacturer.raw}"</div>
                      <div className="text-blue-400 font-bold">Canonical: {activeProduct.canonicalManufacturer.normalized}</div>
                      <div className="text-emerald-400 text-[11px]">Confidence: {Math.round(activeProduct.canonicalManufacturer.confidence * 100)}%</div>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                      <span className="text-slate-400 text-[11px]">Brand Resolution:</span>
                      <div className="text-slate-400 text-[11px]">Raw: "{activeProduct.canonicalBrand.raw}"</div>
                      <div className="text-blue-400 font-bold">Canonical: {activeProduct.canonicalBrand.normalized}</div>
                      <div className="text-emerald-400 text-[11px]">Confidence: {Math.round(activeProduct.canonicalBrand.confidence * 100)}%</div>
                    </div>
                  </div>
                )}

                {activeStepTab === 3 && (
                  <div className="p-4 bg-slate-900 rounded-lg border border-slate-800 space-y-2 text-slate-300">
                    <div>Department: <strong className="text-slate-100">{activeProduct.classification.department}</strong></div>
                    <div>Class: <strong className="text-slate-100">{activeProduct.classification.class}</strong></div>
                    <div>Fine: <strong className="text-slate-100">{activeProduct.classification.fine}</strong></div>
                    <div>Classpath: <strong className="text-blue-400">{activeProduct.classification.classpath}</strong></div>
                    <div>Product Type: <strong className="text-emerald-400">{activeProduct.classification.productType}</strong></div>
                  </div>
                )}

                {activeStepTab === 4 && (
                  <div className="space-y-2">
                    <div className="text-slate-400 text-[11px] mb-1">Extracted Attributes with Verified Evidence:</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {Object.values(activeProduct.attributes).map((attr: any) => (
                        <div key={attr.name} className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-slate-200">{attr.name}</span>
                            <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${attr.status === 'verified' ? 'bg-emerald-950 text-emerald-300' : 'bg-blue-950 text-blue-300'}`}>
                              {String(attr.status).toUpperCase()}
                            </span>
                          </div>
                          <div className="text-blue-300">{attr.normalizedValue}</div>
                          <div className="text-[10px] text-slate-400 truncate">Evidence: "{attr.evidence}"</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeStepTab === 5 && (
                  <div className="p-4 bg-slate-900 rounded-lg border border-slate-800 space-y-2 text-slate-300">
                    <p className="text-xs text-slate-400">Deterministic UOM and fraction rules applied:</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 bg-slate-950 rounded border border-slate-800">
                        <span className="text-slate-400 text-[10px] block">Unit Spacing Rule:</span>
                        <span>Strict single space enforced (e.g. 24 in, 120 V, 47 dBA)</span>
                      </div>
                      <div className="p-2 bg-slate-950 rounded border border-slate-800">
                        <span className="text-slate-400 text-[10px] block">Fraction Normalizer:</span>
                        <span>0.5 → 1/2, 0.25 → 1/4, 50.25 → 50-1/4</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeStepTab === 6 && (
                  <div className="p-4 bg-slate-900 rounded-lg border border-slate-800 space-y-3 text-slate-300">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Invoice Description (Strict length limit):</span>
                      <span className="text-blue-300 font-mono">{activeProduct.descriptions.invoiceDescription}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Mobile Description (60-80 chars):</span>
                      <span className="text-slate-200">{activeProduct.descriptions.mobileDescription}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Commerce Title Formula:</span>
                      <span className="text-emerald-300">{activeProduct.descriptions.productTitle}</span>
                    </div>
                  </div>
                )}

                {activeStepTab === 7 && (
                  <div className="p-4 bg-slate-900 rounded-lg border border-slate-800 space-y-3 text-slate-300">
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${activeProduct.validation.status === 'PASS' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60' : 'bg-red-950 text-red-300'}`}>
                        STATUS: {activeProduct.validation.status}
                      </span>
                      <span className="text-xs text-slate-400">
                        {activeProduct.validation.errors.length} errors, {activeProduct.validation.warnings.length} warnings
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {Object.entries(activeProduct.validation.checks).map(([chk, val]) => (
                        <div key={chk} className="flex items-center justify-between p-2 bg-slate-950 rounded border border-slate-800">
                          <span className="capitalize text-slate-300">{chk.replace(/([A-Z])/g, ' $1')}</span>
                          <span className={val ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                            {val ? '✓ PASS' : '⚠ FAIL'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeStepTab === 8 && (
                  <div className="p-4 bg-slate-900 rounded-lg border border-slate-800 space-y-3 text-slate-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-slate-400 block text-[11px]">Weighted Confidence Score:</span>
                        <div className="text-2xl font-bold text-emerald-400">{activeProduct.confidence.overall}%</div>
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider bg-blue-950 text-blue-300 px-3 py-1 rounded-full border border-blue-800/60">
                        {activeProduct.confidence.level.toUpperCase()} CONFIDENCE
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      {Object.entries(activeProduct.confidence.fieldScores).map(([field, score]) => (
                        <div key={field} className="p-2 bg-slate-950 rounded border border-slate-800">
                          <span className="text-slate-400 text-[10px] block truncate">{field}</span>
                          <strong className={(score as number) >= 90 ? 'text-emerald-400' : (score as number) >= 75 ? 'text-blue-400' : 'text-amber-400'}>
                            {score}%
                          </strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
