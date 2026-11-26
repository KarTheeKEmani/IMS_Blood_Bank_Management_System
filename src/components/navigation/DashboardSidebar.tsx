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
  ChevronRight,
  Search,
  Eye,
  LogIn
} from 'lucide-react';

export type DashboardTab = 'overview' | 'inventory' | 'donors' | 'requests' | 'coldchain' | 'compliance' | 'public-search';

interface DashboardSidebarProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  onExitToLanding: () => void;
  onSwitchToStaffLogin?: () => void;
  isPublicUser?: boolean;
  counts: {
    urgentRequests: number;
    expiringUnits: number;
  };
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  activeTab,
  onTabChange,
  onExitToLanding,
  onSwitchToStaffLogin,
  isPublicUser = false,
  counts
}) => {
  type NavItem = { id: DashboardTab; label: string; icon: React.FC<{ className?: string }>; badge?: number; badgeColor?: string };

  const allNavItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventory', icon: Layers, badge: counts.expiringUnits > 0 ? counts.expiringUnits : undefined, badgeColor: 'bg-rose-500 text-white' },
    { id: 'requests', label: 'Hospital Requests', icon: GitPullRequest, badge: counts.urgentRequests > 0 ? counts.urgentRequests : undefined, badgeColor: 'bg-rose-600 text-white' },
    { id: 'donors', label: 'Donor Registry', icon: Users },
    { id: 'public-search', label: 'Public Blood Search', icon: Search },
    { id: 'coldchain', label: 'Cold-Chain Telemetry', icon: ThermometerSnowflake },
    { id: 'compliance', label: 'Audit & Compliance', icon: ShieldCheck }
  ];

  // Public users only see read-only public search — never operations/management tabs
  const navItems: NavItem[] = isPublicUser
    ? [{ id: 'public-search', label: 'Public Blood Search', icon: Search }]
    : allNavItems;

  return (
    <aside className="w-64 bg-[#0F1218] border-r border-neutral-800/80 text-neutral-300 flex flex-col justify-between shrink-0 select-none min-h-screen">
      {/* Top Brand & Navigation Header */}
      <div>
        <div className="p-5 border-b border-neutral-800/80 flex items-center justify-between">
          <Logo size="sm" variant="light" onClick={onExitToLanding} />
          <span className={`font-mono text-[10px] px-2 py-0.5 rounded ${isPublicUser ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'text-neutral-500 bg-neutral-800'}`}>
            {isPublicUser ? 'PUBLIC' : 'v2.4 OPS'}
          </span>
        </div>

        {/* Section Label */}
        <div className="px-5 pt-6 pb-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500 font-semibold">
            {isPublicUser ? 'Public Portal • View Only' : 'Operations Console'}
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

        {isPublicUser && (
          <div className="mx-3 mt-6 p-3.5 rounded-xl bg-white/[0.03] border border-neutral-800/90 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 text-[11px] font-semibold">
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>Read-Only Access</span>
            </div>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              Public accounts can search live blood availability, view compatibility, and contact hospitals. Dashboard management is restricted to authorized clinical staff.
            </p>
          </div>
        )}
      </div>

      {/* Bottom Footer: System Telemetry & Exit */}
      <div className="p-4 border-t border-neutral-800/80 space-y-2.5">
        {!isPublicUser ? (
          <div className="px-3 py-2.5 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <div className="text-[11px]">
                <div className="text-white font-medium">Vault Mesh Online</div>
                <div className="text-neutral-500 text-[10px] font-mono">Latency 14ms</div>
              </div>
            </div>
          </div>
        ) : (
          onSwitchToStaffLogin && (
            <button
              onClick={onSwitchToStaffLogin}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-rose-400" />
              <span>Staff / Clinical Sign In</span>
            </button>
          )
        )}

        {/* Return to Public Website */}
        <button
          onClick={onExitToLanding}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-neutral-400 hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isPublicUser ? 'Return to Home' : 'Exit to Public Portal'}</span>
        </button>
      </div>
    </aside>
  );
};
