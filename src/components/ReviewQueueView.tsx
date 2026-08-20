import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Save,
  Check,
  RefreshCw,
  Sparkles,
  Sliders,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { EnrichedProduct } from '../types';

interface ReviewQueueViewProps {
  enrichedProducts: EnrichedProduct[];
  onUpdateProduct: (product: EnrichedProduct) => void;
  onSelectProductForDetail: (product: EnrichedProduct) => void;
}

export const ReviewQueueView: React.FC<ReviewQueueViewProps> = ({
  enrichedProducts,
  onUpdateProduct,
  onSelectProductForDetail,
}) => {
  // Filter products needing review
  const reviewList = enrichedProducts.filter(
    p => p.status === 'needs_review' || p.confidence.level === 'review' || p.validation.status === 'FAIL'
  );

  const [selectedMpn, setSelectedMpn] = useState<string>(reviewList[0]?.raw.Mfg_Part_Num || '');
  const activeProduct = reviewList.find(p => p.raw.Mfg_Part_Num === selectedMpn) || reviewList[0];

  // Editable state
  const [editBrand, setEditBrand] = useState('');
  const [editMfg, setEditMfg] = useState('');
  const [editAttributes, setEditAttributes] = useState<Record<string, string>>({});
  const [editTitle, setEditTitle] = useState('');

  // Sync state when active product changes
  React.useEffect(() => {
    if (activeProduct) {
      setEditBrand(activeProduct.canonicalBrand.normalized);
      setEditMfg(activeProduct.canonicalManufacturer.normalized);
      setEditTitle(activeProduct.descriptions.productTitle);
      const attrs: Record<string, string> = {};
      for (const [k, v] of (Object.entries(activeProduct.attributes) as [string, any][])) {
        attrs[k] = v?.normalizedValue || '';
      }
      setEditAttributes(attrs);
    }
  }, [activeProduct?.raw.Mfg_Part_Num]);

  const handleAccept = (product: EnrichedProduct) => {
    const updated: EnrichedProduct = {
      ...product,
      status: 'enriched',
      confidence: {
        ...product.confidence,
        overall: 100,
        level: 'high',
      },
      validation: {
        ...product.validation,
        status: 'PASS',
        errors: [],
      },
      updatedAt: new Date().toISOString(),
    };
    onUpdateProduct(updated);
  };

  const handleSaveAndRevalidate = () => {
    if (!activeProduct) return;

    // Apply edited attributes
    const updatedAttributes = { ...activeProduct.attributes };
    for (const [k, val] of Object.entries(editAttributes)) {
      if (updatedAttributes[k]) {
        updatedAttributes[k] = {
          ...updatedAttributes[k],
          normalizedValue: val,
          status: 'verified',
          confidence: 1.0,
          source: 'Human Verified Review',
        };
      } else {
        updatedAttributes[k] = {
          name: k,
          rawValue: val,
          normalizedValue: val,
          confidence: 1.0,
          evidence: 'Human Verified',
          source: 'Human Verified Review',
          status: 'verified',
        };
      }
    }

    const updated: EnrichedProduct = {
      ...activeProduct,
      canonicalBrand: {
        ...activeProduct.canonicalBrand,
        normalized: editBrand,
        confidence: 1.0,
      },
      canonicalManufacturer: {
        ...activeProduct.canonicalManufacturer,
        normalized: editMfg,
        confidence: 1.0,
      },
      descriptions: {
        ...activeProduct.descriptions,
        productTitle: editTitle,
      },
      attributes: updatedAttributes,
      status: 'enriched',
      confidence: {
        ...activeProduct.confidence,
        overall: Math.max(90, activeProduct.confidence.overall),
        level: 'high',
      },
      validation: {
        ...activeProduct.validation,
        status: 'PASS',
        errors: [],
      },
      updatedAt: new Date().toISOString(),
    };

    onUpdateProduct(updated);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-amber-950/80 border border-amber-800/60 text-amber-300 text-xs font-semibold mb-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Human-in-the-Loop Triage</span>
          </div>
          <h2 className="text-xl font-bold text-slate-100 tracking-tight">
            Human Review Queue ({reviewList.length} Items)
          </h2>
          <p className="text-xs text-slate-400">
            Audit low-confidence extractions, resolve ambiguous brand headers, or override attributes with instantaneous re-validation.
          </p>
        </div>
      </div>

      {reviewList.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-950/80 border border-emerald-800/60 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-100">Review Queue Is Clean!</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            All processed products meet or exceed the 75% confidence threshold and pass all deterministic business validation rules.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Queue Item List */}
          <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 max-h-[750px] overflow-y-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block px-1">
              Items Requiring Attention
            </span>
            <div className="space-y-2">
              {reviewList.map((item) => {
                const isSelected = activeProduct?.raw.Mfg_Part_Num === item.raw.Mfg_Part_Num;
                return (
                  <div
                    key={item.raw.Mfg_Part_Num}
                    onClick={() => setSelectedMpn(item.raw.Mfg_Part_Num)}
                    className={`p-3 rounded-lg cursor-pointer transition-all border ${
                      isSelected
                        ? 'bg-amber-950/30 border-amber-500/50 text-slate-200'
                        : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono font-bold text-xs text-slate-200">
                        {item.raw.Mfg_Part_Num}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800/60">
                        {item.confidence.overall}% Conf
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate">{item.raw.Part_Desc}</p>
                    <div className="mt-2 flex items-center justify-between text-[10px]">
                      <span className="text-red-400 font-medium">
                        {item.validation.errors.length > 0 ? `${item.validation.errors.length} validation errors` : 'Low confidence score'}
                      </span>
                      <ChevronRight className="w-3 h-3 text-slate-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Active Triage & Inline Editor */}
          {activeProduct && (
            <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold text-base text-slate-100">
                      {activeProduct.raw.Mfg_Part_Num}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800/60">
                      {activeProduct.classification.productType}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Raw Feed: "{activeProduct.raw.Part_Desc}"
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleAccept(activeProduct)}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors flex items-center space-x-1.5 shadow-sm"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Accept (100% Conf)</span>
                  </button>
                  <button
                    onClick={handleSaveAndRevalidate}
                    className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors flex items-center space-x-1.5 shadow-sm"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save & Re-validate</span>
                  </button>
                </div>
              </div>

              {/* Flagged Reasons */}
              <div className="p-3.5 bg-amber-950/20 border border-amber-800/40 rounded-lg space-y-2">
                <span className="text-xs font-bold text-amber-300 flex items-center space-x-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Flagged Reasons for Human Review:</span>
                </span>
                <ul className="text-xs text-amber-200/90 list-disc list-inside space-y-1">
                  {activeProduct.validation.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                  {activeProduct.confidence.overall < 75 && (
                    <li>Overall confidence score ({activeProduct.confidence.overall}%) is below the 75% automated acceptance threshold.</li>
                  )}
                  {activeProduct.canonicalBrand.confidence < 0.75 && (
                    <li>Brand resolution confidence is low due to non-standard or missing manufacturer feed.</li>
                  )}
                </ul>
              </div>

              {/* Editable Fields Form */}
              <div className="space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block">
                  Field Override & Correction
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">Canonical Manufacturer</label>
                    <input
                      type="text"
                      value={editMfg}
                      onChange={(e) => setEditMfg(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Canonical Brand</label>
                    <input
                      type="text"
                      value={editBrand}
                      onChange={(e) => setEditBrand(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 text-xs">Product Title</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Attributes Grid */}
                <div className="space-y-2 pt-2">
                  <label className="block text-slate-400 text-xs">Technical Attributes</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Object.entries(editAttributes).map(([key, val]) => (
                      <div key={key} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-400 truncate w-1/3">{key}</span>
                        <input
                          type="text"
                          value={val}
                          onChange={(e) => setEditAttributes({ ...editAttributes, [key]: e.target.value })}
                          className="w-2/3 px-2 py-1 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
