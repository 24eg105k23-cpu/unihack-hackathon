import React, { useState, useRef } from 'react';
import {
  X,
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { parseCsvString, CsvParseResult } from '../utils/csv';
import { RawProduct } from '../types';
import { DEFAULT_RAW_PRODUCTS } from '../data/sampleDataset';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadDataset: (products: RawProduct[]) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onLoadDataset,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState('');
  const [parseResult, setParseResult] = useState<CsvParseResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileProcess = (file: File) => {
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        const result = parseCsvString(text);
        setParseResult(result);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleImport = () => {
    if (parseResult && parseResult.rows.length > 0) {
      onLoadDataset(parseResult.rows);
      onClose();
    }
  };

  const handleLoadSample = () => {
    onLoadDataset(DEFAULT_RAW_PRODUCTS);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col justify-between max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <FileSpreadsheet className="w-4 h-4 text-blue-400" />
              <span>Import Raw Industrial Catalog Dataset</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Upload raw product catalogs with required columns for enrichment.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Quick Load Sample Catalog Banner */}
          <div className="p-4 bg-blue-950/30 border border-blue-800/40 rounded-xl flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-blue-300">Hackathon Benchmark Sample</span>
              <p className="text-[11px] text-slate-400">
                Load the default raw catalog dataset containing Built-In Dishwashers (PDSH4816AF, FDPH4316AS, FGID2476SF, etc.).
              </p>
            </div>
            <button
              onClick={handleLoadSample}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors shrink-0"
            >
              Load Default Dataset
            </button>
          </div>

          {/* Drag & Drop Area */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              dragActive
                ? 'border-blue-500 bg-blue-950/30'
                : 'border-slate-800 hover:border-slate-700 bg-slate-950/40'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => e.target.files?.[0] && handleFileProcess(e.target.files[0])}
              className="hidden"
            />
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-full bg-blue-950 text-blue-400 flex items-center justify-center mx-auto">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div className="text-xs font-semibold text-slate-200">
                {fileName ? fileName : 'Click to browse or drag & drop raw CSV file'}
              </div>
              <p className="text-[11px] text-slate-500">
                Supported format: CSV with headers (Mfg_Part_Num, Part_Desc, Part_Manuf)
              </p>
            </div>
          </div>

          {/* Column Detection & Validation Checklist */}
          {parseResult && (
            <div className="space-y-4 text-xs">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-bold text-slate-200">
                    File Audit: {parseResult.totalRows} records detected
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                      parseResult.hasRequiredFields
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                        : 'bg-red-950 text-red-300 border border-red-800/60'
                    }`}
                  >
                    {parseResult.hasRequiredFields ? 'Schema Valid' : 'Missing Required Headers'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-400 block mb-1">Required Headers:</span>
                    <ul className="space-y-1">
                      {['Mfg_Part_Num', 'Part_Desc', 'Part_Manuf'].map((rf) => {
                        const exists = parseResult.columns.includes(rf);
                        return (
                          <li key={rf} className="flex items-center space-x-1.5">
                            {exists ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                            )}
                            <span className={exists ? 'text-slate-300 font-mono' : 'text-red-400 font-mono'}>
                              {rf}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div>
                    <span className="text-slate-400 block mb-1">Optional Brand Feeds:</span>
                    <ul className="space-y-1">
                      {['Unilog_Brand', 'E1_Brand', 'DIB_Brand'].map((of) => {
                        const exists = parseResult.columns.includes(of);
                        return (
                          <li key={of} className="flex items-center space-x-1.5">
                            {exists ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                            ) : (
                              <span className="w-3.5 h-3.5 text-slate-600 text-center font-bold">-</span>
                            )}
                            <span className={exists ? 'text-slate-300 font-mono' : 'text-slate-500 font-mono'}>
                              {of}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleImport}
            disabled={!parseResult || !parseResult.hasRequiredFields || parseResult.rows.length === 0}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
          >
            Import Catalog ({parseResult?.totalRows || 0} Products)
          </button>
        </div>
      </div>
    </div>
  );
};
