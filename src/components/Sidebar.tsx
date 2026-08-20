import React from 'react';
import {
  LayoutDashboard,
  Boxes,
  Zap,
  CheckSquare,
  ShieldCheck,
  Settings,
  FileSpreadsheet,
} from 'lucide-react';

export type NavigationTab =
  | 'dashboard'
  | 'products'
  | 'enrichment'
  | 'review-queue'
  | 'evaluation'
  | 'settings';

interface SidebarProps {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  productsCount: number;
  enrichedCount: number;
  reviewCount: number;
  onOpenUpload: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  productsCount,
  enrichedCount,
  reviewCount,
  onOpenUpload,
}) => {
  const navItems = [
    {
      id: 'dashboard' as NavigationTab,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'products' as NavigationTab,
      label: 'Products Catalog',
      icon: Boxes,
      badge: productsCount > 0 ? productsCount : null,
    },
    {
      id: 'enrichment' as NavigationTab,
      label: 'Enrichment Pipeline',
      icon: Zap,
      badge: enrichedCount > 0 ? `${enrichedCount} done` : null,
      highlight: true,
    },
    {
      id: 'review-queue' as NavigationTab,
      label: 'Review Queue',
      icon: CheckSquare,
      badge: reviewCount > 0 ? reviewCount : null,
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    },
    {
      id: 'evaluation' as NavigationTab,
      label: 'Ground Truth Eval',
      icon: ShieldCheck,
      badge: 'Benchmark',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    },
    {
      id: 'settings' as NavigationTab,
      label: 'Reference Data',
      icon: Settings,
      badge: null,
    },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 select-none">
      <div className="p-4 space-y-6">
        {/* Navigation Items */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                      item.badgeColor || 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Upload Quick Launcher Card */}
        <div className="p-3.5 bg-slate-950/70 border border-slate-800/80 rounded-xl space-y-2.5">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-300">
            <FileSpreadsheet className="w-4 h-4 text-blue-400" />
            <span>Catalog CSV Ingestion</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Upload custom raw 1,000-row industrial datasets or switch sample catalogs.
          </p>
          <button
            id="btn-sidebar-upload-csv"
            onClick={onOpenUpload}
            className="w-full py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-md transition-colors border border-slate-700 flex items-center justify-center space-x-1.5"
          >
            <span>Import / Upload CSV</span>
          </button>
        </div>
      </div>

      {/* Footer System Specs */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 text-[11px] text-slate-400 space-y-1">
        <div className="flex justify-between items-center">
          <span>Active Pipeline</span>
          <span className="font-mono text-slate-300 font-medium">8-Stage Hybrid AI</span>
        </div>
        <div className="flex justify-between items-center">
          <span>Primary LOV Category</span>
          <span className="text-blue-400 font-medium">Built-In Dishwashers</span>
        </div>
      </div>
    </aside>
  );
};
