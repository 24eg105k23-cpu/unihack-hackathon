import React, { useState, useMemo } from 'react';
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  Download,
  Eye,
  RefreshCw,
  Sparkles,
  Check,
} from 'lucide-react';
import { EnrichedProduct, RawProduct } from '../types';
import { exportEnrichedProductsToCsv, downloadCsvFile } from '../utils/csv';

interface ProductsViewProps {
  rawProducts: RawProduct[];
  enrichedProducts: EnrichedProduct[];
  onOpenUpload: () => void;
  onEnrichSingle: (raw: RawProduct) => Promise<void>;
  onEnrichSelected: (rawList: RawProduct[]) => void;
  onSelectProductForDetail: (product: EnrichedProduct) => void;
  onNavigateToReview: (product: EnrichedProduct) => void;
  isProcessing: boolean;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  rawProducts,
  enrichedProducts,
  onOpenUpload,
  onEnrichSingle,
  onEnrichSelected,
  onSelectProductForDetail,
  onNavigateToReview,
  isProcessing,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'high' | 'medium' | 'review' | 'validation_fail'>('all');
  const [selectedMpns, setSelectedMpns] = useState<Set<string>>(new Set());
  const [enrichingMpn, setEnrichingMpn] = useState<string | null>(null);

  // Map enriched products by MPN
  const enrichedMap = useMemo(() => {
    const map = new Map<string, EnrichedProduct>();
    for (const p of enrichedProducts) {
      map.set(p.raw.Mfg_Part_Num.trim().toUpperCase(), p);
    }
    return map;
  }, [enrichedProducts]);

  // Combined product records (raw + enriched if available)
  const combinedList = useMemo(() => {
    return rawProducts.map(raw => {
      const enriched = enrichedMap.get((raw.Mfg_Part_Num || '').trim().toUpperCase());
      return {
        raw,
        enriched,
        mpn: raw.Mfg_Part_Num,
        isEnriched: !!enriched,
      };
    });
  }, [rawProducts, enrichedMap]);

  // Natural Language & Attribute Search Filter
  const filteredProducts = useMemo(() => {
    return combinedList.filter(item => {
      // Status Tab filter
      if (statusFilter === 'high') {
        if (!item.enriched || item.enriched.confidence.level !== 'high') return false;
      } else if (statusFilter === 'medium') {
        if (!item.enriched || item.enriched.confidence.level !== 'medium') return false;
      } else if (statusFilter === 'review') {
        if (!item.enriched || item.enriched.status !== 'needs_review') return false;
      } else if (statusFilter === 'validation_fail') {
        if (!item.enriched || item.enriched.validation.status !== 'FAIL') return false;
      }

      // Query filter
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();

      // Check MPN & description
      if (item.raw.Mfg_Part_Num?.toLowerCase().includes(q)) return true;
      if (item.raw.Part_Desc?.toLowerCase().includes(q)) return true;
      if (item.raw.Part_Manuf?.toLowerCase().includes(q)) return true;

      // Check enriched fields
      if (item.enriched) {
        if (item.enriched.canonicalManufacturer.normalized.toLowerCase().includes(q)) return true;
        if (item.enriched.canonicalBrand.normalized.toLowerCase().includes(q)) return true;
        if (item.enriched.classification.productType.toLowerCase().includes(q)) return true;
        if (item.enriched.descriptions.productTitle.toLowerCase().includes(q)) return true;
        for (const attr of (Object.values(item.enriched.attributes) as any[])) {
          if (attr?.normalizedValue?.toLowerCase().includes(q)) return true;
        }
      }

      return false;
    });
  }, [combinedList, statusFilter, searchQuery]);

  const handleSelectAll = () => {
    if (selectedMpns.size === filteredProducts.length) {
      setSelectedMpns(new Set());
    } else {
      setSelectedMpns(new Set(filteredProducts.map(p => p.mpn)));
    }
  };

  const handleToggleSelect = (mpn: string) => {
    const next = new Set(selectedMpns);
    if (next.has(mpn)) next.delete(mpn);
    else next.add(mpn);
    setSelectedMpns(next);
  };

  const handleEnrichSingleClick = async (raw: RawProduct) => {
    setEnrichingMpn(raw.Mfg_Part_Num);
    try {
      await onEnrichSingle(raw);
    } finally {
      setEnrichingMpn(null);
    }
  };

  const handleExportCsv = () => {
    const listToExport = enrichedProducts.filter(p =>
      selectedMpns.size === 0 || selectedMpns.has(p.raw.Mfg_Part_Num)
    );
    if (listToExport.length === 0) {
      alert('No enriched products available to export.');
      return;
    }
    const csvContent = exportEnrichedProductsToCsv(listToExport);
    downloadCsvFile(csvContent, `product_intelligence_export_${Date.now()}.csv`);
  };

  const quickSearchQueries = [
    'Show stainless steel dishwashers',
    'Show products with 120 V',
    'Find FRIGIDAIRE® products',
    'Show 5-wash cycles',
    'Needs review',
  ];

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 tracking-tight">Products Catalog</h2>
          <p className="text-xs text-slate-400">
            Search, filter, inspect, and run high-precision AI enrichment across industrial catalog records.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={onOpenUpload}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-lg transition-colors flex items-center space-x-2"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-blue-400" />
            <span>Import CSV</span>
          </button>

          <button
            onClick={handleExportCsv}
            disabled={enrichedProducts.length === 0}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export Enriched CSV</span>
          </button>
        </div>
      </div>

      {/* Natural Language Search Box & Quick Filter Chips */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="input-product-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder='Ask natural language queries: e.g. "Show stainless steel dishwashers" or "Find FRIGIDAIRE® products"...'
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-200"
            >
              Clear
            </button>
          )}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 text-[11px] font-medium shrink-0 flex items-center space-x-1">
            <Sparkles className="w-3 h-3 text-blue-400" />
            <span>Try:</span>
          </span>
          {quickSearchQueries.map((q) => (
            <button
              key={q}
              onClick={() => setSearchQuery(q)}
              className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-full transition-colors shrink-0 text-[11px]"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Status Filter Tabs & Bulk Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-1">
          {[
            { id: 'all', label: `All (${combinedList.length})` },
            { id: 'high', label: 'High Conf (≥90%)' },
            { id: 'medium', label: 'Medium Conf' },
            { id: 'review', label: 'Needs Review' },
            { id: 'validation_fail', label: 'Validation Fail' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id as any)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                statusFilter === tab.id
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Selected Counter & Bulk Actions */}
        {selectedMpns.size > 0 && (
          <div className="flex items-center space-x-3 text-xs bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
            <span className="text-slate-300 font-medium">{selectedMpns.size} selected</span>
            <button
              onClick={() => {
                const selectedRaw = rawProducts.filter(r => selectedMpns.has(r.Mfg_Part_Num));
                onEnrichSelected(selectedRaw);
              }}
              disabled={isProcessing}
              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded font-medium transition-colors"
            >
              Process Selected
            </button>
          </div>
        )}
      </div>

      {/* Product Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={selectedMpns.size > 0 && selectedMpns.size === filteredProducts.length}
                    onChange={handleSelectAll}
                    className="rounded bg-slate-800 border-slate-700 text-blue-600 focus:ring-0"
                  />
                </th>
                <th className="py-3 px-4">MPN & Raw Desc</th>
                <th className="py-3 px-4">Canonical Brand / Mfg</th>
                <th className="py-3 px-4">Classification</th>
                <th className="py-3 px-4">Confidence</th>
                <th className="py-3 px-4">Validation</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No matching products found. Try changing filters or search terms.
                  </td>
                </tr>
              ) : (
                filteredProducts.map(({ raw, enriched, mpn, isEnriched }) => {
                  const isSelected = selectedMpns.has(mpn);
                  const isCurrentlyEnriching = enrichingMpn === mpn;

                  return (
                    <tr
                      key={mpn}
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isSelected ? 'bg-blue-950/20' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-3 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(mpn)}
                          className="rounded bg-slate-800 border-slate-700 text-blue-600 focus:ring-0"
                        />
                      </td>

                      {/* MPN & Raw Description */}
                      <td className="py-3 px-4 max-w-xs">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-mono font-bold text-slate-100">{mpn}</span>
                            {enriched?.attributes['Additional Information'] && (
                              <span className="text-[10px] px-1.5 py-0.2 bg-amber-950 text-amber-300 border border-amber-800/50 rounded">
                                {enriched.attributes['Additional Information'].normalizedValue}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 truncate" title={raw.Part_Desc}>
                            {raw.Part_Desc}
                          </p>
                        </div>
                      </td>

                      {/* Canonical Brand / Mfg */}
                      <td className="py-3 px-4">
                        {enriched ? (
                          <div className="space-y-0.5">
                            <div className="font-semibold text-slate-200">
                              {enriched.canonicalBrand.normalized}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {enriched.canonicalManufacturer.normalized}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400 font-mono text-[11px]">
                            {raw.Part_Manuf || raw.Unilog_Brand || '—'}
                          </span>
                        )}
                      </td>

                      {/* Classification */}
                      <td className="py-3 px-4">
                        {enriched ? (
                          <div className="space-y-0.5">
                            <span className="inline-block text-[11px] font-medium text-blue-400 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-800/40">
                              {enriched.classification.productType}
                            </span>
                            <div className="text-[10px] text-slate-400 truncate max-w-[160px]">
                              {enriched.classification.fine}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Pending AI Pass</span>
                        )}
                      </td>

                      {/* Confidence */}
                      <td className="py-3 px-4">
                        {enriched ? (
                          <div className="flex items-center space-x-2">
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                                enriched.confidence.level === 'high'
                                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60'
                                  : enriched.confidence.level === 'medium'
                                  ? 'bg-blue-950/80 text-blue-300 border-blue-800/60'
                                  : 'bg-amber-950/80 text-amber-300 border-amber-800/60'
                              }`}
                            >
                              {enriched.confidence.overall}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">—</span>
                        )}
                      </td>

                      {/* Validation */}
                      <td className="py-3 px-4">
                        {enriched ? (
                          enriched.validation.status === 'PASS' ? (
                            <span className="inline-flex items-center space-x-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/50 border border-emerald-800/50 px-2 py-0.5 rounded">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              <span>PASS</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center space-x-1 text-[11px] font-semibold text-red-400 bg-red-950/50 border border-red-800/50 px-2 py-0.5 rounded">
                              <AlertTriangle className="w-3 h-3 text-red-400" />
                              <span>FAIL</span>
                            </span>
                          )
                        ) : (
                          <span className="text-slate-400 text-[11px]">—</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          {enriched ? (
                            <>
                              <button
                                onClick={() => onSelectProductForDetail(enriched)}
                                className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors"
                                title="View Full Inspection Drawer"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              {enriched.status === 'needs_review' && (
                                <button
                                  onClick={() => onNavigateToReview(enriched)}
                                  className="px-2 py-1 text-[11px] font-semibold bg-amber-950 text-amber-300 hover:bg-amber-900 border border-amber-800/60 rounded transition-colors"
                                >
                                  Review
                                </button>
                              )}
                            </>
                          ) : (
                            <button
                              onClick={() => handleEnrichSingleClick(raw)}
                              disabled={isCurrentlyEnriching}
                              className="px-2.5 py-1 text-[11px] font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded transition-colors flex items-center space-x-1"
                            >
                              <RefreshCw className={`w-3 h-3 ${isCurrentlyEnriching ? 'animate-spin' : ''}`} />
                              <span>{isCurrentlyEnriching ? 'Enriching...' : 'Enrich'}</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
