import React from 'react';
import { Logo } from '../common/Logo';
import { 
  LayoutDashboard, 
  Layers, 
  Users, 
  GitPullRequest, 
  ThermometerSnowflake, 
  ShieldCheck, 
  ArrowLeft,
  ChevronRight
} from 'lucide-react';

export type DashboardTab = 'overview' | 'inventory' | 'donors' | 'requests' | 'coldchain' | 'compliance';

interface DashboardSidebarProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  onExitToLanding: () => void;
  counts: {
    urgentRequests: number;
    expiringUnits: number;
  };
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  activeTab,
  onTabChange,
  onExitToLanding,
  counts
}) => {
  const navItems: { id: DashboardTab; label: string; icon: React.FC<{ className?: string }>; badge?: number; badgeColor?: string }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventory', icon: Layers, badge: counts.expiringUnits > 0 ? counts.expiringUnits : undefined, badgeColor: 'bg-rose-500 text-white' },
    { id: 'requests', label: 'Hospital Requests', icon: GitPullRequest, badge: counts.urgentRequests > 0 ? counts.urgentRequests : undefined, badgeColor: 'bg-rose-600 text-white' },
    { id: 'donors', label: 'Donor Registry', icon: Users },
    { id: 'coldchain', label: 'Cold-Chain Telemetry', icon: ThermometerSnowflake },
    { id: 'compliance', label: 'Audit & Compliance', icon: ShieldCheck }
  ];

  return (
    <aside className="w-64 bg-[#0F1218] border-r border-neutral-800/80 text-neutral-300 flex flex-col justify-between shrink-0 select-none min-h-screen">
      {/* Top Brand & Navigation Header */}
      <div>
        <div className="p-5 border-b border-neutral-800/80 flex items-center justify-between">
          <Logo size="sm" variant="light" onClick={onExitToLanding} />
          <span className="font-mono text-[10px] text-neutral-500 px-2 py-0.5 rounded bg-neutral-800">
            v2.4 OPS
          </span>
        </div>

        {/* Section Label */}
        <div className="px-5 pt-6 pb-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500 font-semibold">
            Operations Console
          </span>
        </div>

        {/* Main Nav Items */}
        <nav className="px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 cursor-pointer ${
                  isActive 
                    ? 'bg-white/10 text-white font-semibold shadow-sm' 
                    : 'text-neutral-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-rose-500' : 'text-neutral-500'}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge ? (
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${item.badgeColor || 'bg-neutral-700 text-neutral-200'}`}>
                    {item.badge}
                  </span>
                ) : isActive ? (
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-500" />
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Footer: System Telemetry & Exit */}
      <div className="p-4 border-t border-neutral-800/80 space-y-3">
        {/* Real-time System Sync Status */}
        <div className="px-3 py-2.5 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <div className="text-[11px]">
              <div className="text-white font-medium">Vault Mesh Online</div>
              <div className="text-neutral-500 text-[10px] font-mono">Latency 14ms</div>
            </div>
          </div>
        </div>

        {/* Return to Public Website */}
        <button
          onClick={onExitToLanding}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-neutral-400 hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit to Public Portal</span>
        </button>
      </div>
    </aside>
  );
};
