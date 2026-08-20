import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Activity,
  Layers,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { EnrichedProduct } from '../types';

interface ProductDetailDrawerProps {
  product: EnrichedProduct | null;
  onClose: () => void;
  onNavigateToReview?: (product: EnrichedProduct) => void;
}

export const ProductDetailDrawer: React.FC<ProductDetailDrawerProps> = ({
  product,
  onClose,
  onNavigateToReview,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'attributes' | 'descriptions' | 'validation' | 'logs'>('overview');

  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-3xl h-full bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col justify-between overflow-hidden">
        {/* Drawer Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="space-y-1">
            <div className="flex items-center space-x-3">
              <span className="font-mono text-lg font-bold text-slate-100">
                {product.raw.Mfg_Part_Num}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-950 text-blue-400 border border-blue-800/60 font-semibold">
                {product.classification.productType}
              </span>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                  product.confidence.level === 'high'
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-800/60'
                    : product.confidence.level === 'medium'
                    ? 'bg-blue-950 text-blue-300 border-blue-800/60'
                    : 'bg-amber-950 text-amber-300 border-amber-800/60'
                }`}
              >
                {product.confidence.overall}% Confidence
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono truncate max-w-xl">
              Raw: "{product.raw.Part_Desc}"
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Navigation Tabs */}
        <div className="flex items-center space-x-1 px-6 pt-3 border-b border-slate-800 bg-slate-950/30 text-xs">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'attributes', label: `Attributes (${Object.keys(product.attributes).length})` },
            { id: 'descriptions', label: 'Commerce Descriptions' },
            { id: 'validation', label: `Validation (${product.validation.status})` },
            { id: 'logs', label: 'Pipeline Logs' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2.5 font-semibold transition-colors border-b-2 ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Drawer Body */}
        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <span className="text-xs text-slate-400 block">Commerce Product Title:</span>
                <h4 className="text-sm font-bold text-slate-100">{product.descriptions.productTitle}</h4>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-400 text-[11px] block">Canonical Brand:</span>
                  <div className="text-blue-400 font-bold text-sm">{product.canonicalBrand.normalized}</div>
                  <span className="text-[10px] text-slate-400">Raw: "{product.canonicalBrand.raw}"</span>
                </div>

                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-400 text-[11px] block">Canonical Manufacturer:</span>
                  <div className="text-slate-200 font-bold text-sm">{product.canonicalManufacturer.normalized}</div>
                  <span className="text-[10px] text-slate-400">Raw: "{product.canonicalManufacturer.raw}"</span>
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
                <span className="text-xs font-bold text-slate-300 block uppercase tracking-wider">Classification Taxonomy</span>
                <div className="grid grid-cols-2 gap-2 text-slate-300">
                  <div>Department: <strong>{product.classification.department}</strong></div>
                  <div>Class: <strong>{product.classification.class}</strong></div>
                  <div>Fine: <strong>{product.classification.fine}</strong></div>
                  <div>Classpath: <strong className="text-blue-400">{product.classification.classpath}</strong></div>
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                <span className="text-xs text-slate-400 block">Short Description:</span>
                <p className="text-slate-300 leading-relaxed">{product.descriptions.shortDescription}</p>
              </div>
            </div>
          )}

          {/* Tab 2: Attributes with Evidence Traceability */}
          {activeTab === 'attributes' && (
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block">
                Extracted Technical Attributes & Traceability
              </span>
              <div className="space-y-2.5">
                {Object.values(product.attributes).map((attr: any) => (
                  <div key={attr.name} className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200">{attr.name}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-mono text-emerald-400 font-semibold">
                          {Math.round(attr.confidence * 100)}% Conf
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${attr.status === 'verified' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60' : 'bg-blue-950 text-blue-300 border border-blue-800/60'}`}>
                          {String(attr.status).toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="font-mono text-blue-300 font-semibold">{attr.normalizedValue}</div>
                    <div className="text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-900 pt-1.5">
                      <span className="truncate max-w-md">Evidence: "{attr.evidence}"</span>
                      <span className="text-slate-400 font-mono text-[10px]">{attr.source}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 3: Descriptions */}
          {activeTab === 'descriptions' && (
            <div className="space-y-4 text-xs">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="flex justify-between items-center text-slate-400">
                  <span>Invoice Description (Strict length rule):</span>
                  <span className="font-mono text-[11px]">{product.descriptions.invoiceDescription.length} chars</span>
                </div>
                <div className="font-mono text-blue-300 p-2.5 bg-slate-900 rounded border border-slate-800">
                  {product.descriptions.invoiceDescription}
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="flex justify-between items-center text-slate-400">
                  <span>Mobile Description (60-80 chars target):</span>
                  <span className="font-mono text-[11px]">{product.descriptions.mobileDescription.length} chars</span>
                </div>
                <div className="text-slate-200 p-2.5 bg-slate-900 rounded border border-slate-800">
                  {product.descriptions.mobileDescription}
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <span className="text-slate-400 block">Product Title:</span>
                <div className="text-emerald-300 font-semibold p-2.5 bg-slate-900 rounded border border-slate-800">
                  {product.descriptions.productTitle}
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <span className="text-slate-400 block">Long Description:</span>
                <div className="text-slate-300 leading-relaxed p-3 bg-slate-900 rounded border border-slate-800">
                  {product.descriptions.longDescription}
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Validation Engine */}
          {activeTab === 'validation' && (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between p-4 bg-slate-950 rounded-xl border border-slate-800">
                <div className="flex items-center space-x-2">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded ${product.validation.status === 'PASS' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60' : 'bg-red-950 text-red-300 border border-red-800/60'}`}>
                    {product.validation.status}
                  </span>
                  <span className="text-slate-300">Deterministic Business Validation</span>
                </div>
                <span className="text-slate-400">
                  {product.validation.errors.length} errors, {product.validation.warnings.length} warnings
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.entries(product.validation.checks).map(([checkKey, isPassed]) => (
                  <div key={checkKey} className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between">
                    <span className="capitalize text-slate-300">{checkKey.replace(/([A-Z])/g, ' $1')}</span>
                    <span className={isPassed ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                      {isPassed ? '✓ PASS' : '⚠ FAIL'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 5: Pipeline Logs */}
          {activeTab === 'logs' && (
            <div className="space-y-3 font-mono text-xs">
              {product.pipelineLogs.map((log) => (
                <div key={log.step} className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-blue-400 font-bold">Step 0{log.step}: {log.name}</span>
                    <span className="text-slate-400 text-[10px]">{log.durationMs} ms</span>
                  </div>
                  <p className="text-slate-300 text-[11px]">{log.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Last enriched: {new Date(product.updatedAt).toLocaleTimeString()}
          </span>
          {product.status === 'needs_review' && onNavigateToReview && (
            <button
              onClick={() => {
                onClose();
                onNavigateToReview(product);
              }}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Open in Review Queue
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
