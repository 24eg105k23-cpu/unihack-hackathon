import React, { useState } from 'react';
import {
  Database,
  BookOpen,
  FileCode,
} from 'lucide-react';
import { getReferenceDataStats } from '../referenceData';
import { DISHWASHER_LOV } from '../referenceData/lov';
import { MANUFACTURERS_DB } from '../referenceData/manufacturers';
import { BRANDS_DB } from '../referenceData/brands';
import { UOM_RULES, FRACTION_MAP } from '../referenceData/uom';

export const SettingsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'architecture' | 'manufacturers' | 'brands' | 'lov' | 'uom'>('architecture');
  const stats = getReferenceDataStats();

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-blue-950/80 border border-blue-800/60 text-blue-400 text-xs font-semibold mb-1">
          <Database className="w-3.5 h-3.5" />
          <span>Reference Data & Extensibility</span>
        </div>
        <h2 className="text-xl font-bold text-slate-100 tracking-tight">
          Reference Data Architecture & Controlled Vocabularies
        </h2>
        <p className="text-xs text-slate-400">
          Inspect active taxonomy tables, LOVs, brand trademarks, and review the modular JSON adapter architecture designed for future enterprise catalog integration.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        {[
          { id: 'architecture', label: 'Architecture & Scalability' },
          { id: 'lov', label: `Dishwasher LOV (${stats.lovAttributesCount})` },
          { id: 'manufacturers', label: `Manufacturers (${stats.manufacturersCount})` },
          { id: 'brands', label: `Brands (${stats.brandsCount})` },
          { id: 'uom', label: `UOM Rules (${stats.uomRulesCount})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      {activeTab === 'architecture' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <BookOpen className="w-4 h-4 text-blue-400" />
              <span>Reference-Data Abstraction for Future Domain Catalogs</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              To support enterprise catalogs across thousands of categories (Built-In Dishwashers, Commercial Faucets, PVC Fittings, Valves, Motors, etc.), the pipeline decouples business logic from reference data. All dictionary lookups, unit normalization formulas, and taxonomy mappings execute via pluggable adapters.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-blue-400 block font-mono">1. JSON Data Files</span>
                <p className="text-[11px] text-slate-400">
                  External files like <code className="text-slate-300">manufacturers.json</code>, <code className="text-slate-300">brands.json</code>, and <code className="text-slate-300">lov.json</code> load into in-memory O(1) hash maps with fuzzy alias matching.
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-emerald-400 block font-mono">2. Category Plug-ins</span>
                <p className="text-[11px] text-slate-400">
                  Adding new product categories (e.g. <code className="text-slate-300">faucets_rules.json</code>) requires only defining category-specific LOVs and regex token patterns without changing core pipeline code.
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-purple-400 block font-mono">3. Deterministic Validation</span>
                <p className="text-[11px] text-slate-400">
                  The validation engine verifies every AI output against controlled vocabulary rules, enforcing strict unit spacing, character limits, and trademark symbols.
                </p>
              </div>
            </div>
          </div>

          {/* Reference Files Architecture Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <h4 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <FileCode className="w-4 h-4 text-emerald-400" />
              <span>Plug-and-Play File Ingestion Structure</span>
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-mono">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 px-3">File / Adapter</th>
                    <th className="py-2.5 px-3">Purpose</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  <tr>
                    <td className="py-2.5 px-3 text-blue-400 font-bold">src/referenceData/manufacturers.ts</td>
                    <td className="py-2.5 px-3">Canonical manufacturer resolution with alias normalization</td>
                    <td className="py-2.5 px-3 text-emerald-400 font-bold">Active ({MANUFACTURERS_DB.length} entries)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 text-blue-400 font-bold">src/referenceData/brands.ts</td>
                    <td className="py-2.5 px-3">Trademark enforcement (®, ™) and cross-feed brand resolution</td>
                    <td className="py-2.5 px-3 text-emerald-400 font-bold">Active ({BRANDS_DB.length} entries)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 text-blue-400 font-bold">src/referenceData/lov.ts</td>
                    <td className="py-2.5 px-3">Controlled vocabulary list of values for Built-In Dishwashers</td>
                    <td className="py-2.5 px-3 text-emerald-400 font-bold">Active ({Object.keys(DISHWASHER_LOV).length} attributes)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 text-blue-400 font-bold">src/referenceData/uom.ts</td>
                    <td className="py-2.5 px-3">Deterministic UOM spacing and decimal-to-fraction converter</td>
                    <td className="py-2.5 px-3 text-emerald-400 font-bold">Active ({UOM_RULES.length} unit rules)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 text-blue-400 font-bold">src/referenceData/categories.ts</td>
                    <td className="py-2.5 px-3">Taxonomy mapping: Department &gt; Class &gt; Fine &gt; Classpath</td>
                    <td className="py-2.5 px-3 text-emerald-400 font-bold">Active</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'lov' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-100">
            Controlled Vocabulary (LOV) for Built-In Dishwashers
          </h3>
          <div className="space-y-4">
            {Object.values(DISHWASHER_LOV).map((attr) => (
              <div key={attr.attributeName} className="p-3.5 bg-slate-950 rounded-lg border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-200 text-xs">{attr.attributeName}</span>
                  </div>
                  {attr.defaultUOM && (
                    <span className="text-[11px] font-mono text-blue-400 bg-blue-950 px-2 py-0.5 rounded border border-blue-800/60">
                      Standard Unit: {attr.defaultUOM}
                    </span>
                  )}
                </div>
                {attr.allowedValues && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {attr.allowedValues.map((val) => (
                      <span key={val} className="text-[10px] font-mono bg-slate-900 text-slate-300 px-2 py-0.5 rounded border border-slate-800">
                        {val}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'manufacturers' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-100">
            Manufacturer Database & Aliases
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
            {MANUFACTURERS_DB.map((mfg) => (
              <div key={mfg.canonicalName} className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
                <div className="text-blue-400 font-bold">{mfg.canonicalName}</div>
                <div className="text-slate-400 text-[11px]">
                  Aliases: {mfg.aliases.join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'brands' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-100">
            Brand Trademarks & Mappings
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
            {BRANDS_DB.map((b) => (
              <div key={b.canonicalBrand} className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
                <div className="text-emerald-400 font-bold">{b.canonicalBrand}</div>
                <div className="text-slate-400 text-[11px]">
                  Aliases: {b.aliases.join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'uom' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-100">
            Deterministic Unit of Measure (UOM) Spacing Rules
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
            {UOM_RULES.map((rule) => (
              <div key={rule.targetUnit} className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-blue-400 font-bold">Standard Unit: "{rule.targetUnit}"</span>
                  <span className="text-slate-400 text-[11px]">{rule.description}</span>
                </div>
                <div className="text-slate-400 text-[11px]">
                  Aliases: {rule.aliases.join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
