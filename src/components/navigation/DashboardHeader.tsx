import React from 'react';
import { Eye, ShieldCheck } from 'lucide-react';
import { DashboardTab } from './DashboardSidebar';

interface DashboardHeaderProps {
  activeTab: DashboardTab;
  userRole: string;
  onSearchClick?: () => void;
  urgentCount: number;
  isPublicUser?: boolean;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  activeTab,
  userRole,
  urgentCount,
  isPublicUser = false
}) => {
  const titles: Record<DashboardTab, { title: string; subtitle: string }> = {
    overview: { title: 'Operational Command', subtitle: 'Live supply chain status across regional blood vaults and trauma networks' },
    inventory: { title: 'Blood Unit Inventory', subtitle: 'RFID-tracked units, cold-storage allocations, and testing verification' },
    requests: { title: 'Hospital Request Queue', subtitle: 'Priority triage, cross-matching status, and urgent dispatch management' },
    donors: { title: 'Donor Registry', subtitle: 'Eligibility tracking, donation history, and recruitment records' },
    coldchain: { title: 'Cold-Chain Telemetry', subtitle: 'Continuous temperature sensor monitoring and sub-zero vault integrity' },
    compliance: { title: 'Audit & Compliance', subtitle: 'Tamper-evident chain of custody and AABB regulatory compliance logs' },
    'public-search': { title: 'Public Blood Search Portal', subtitle: 'Search live database for blood unit reserves, compatibility, and regional hospitals' }
  };

  const current = titles[activeTab];

  return (
    <header className="h-16 border-b border-neutral-200/80 bg-white/90 backdrop-blur-md px-6 flex items-center justify-between shrink-0 sticky top-0 z-20">
      <div>
        <h1 className="font-display text-lg font-bold text-[#111318] tracking-tight flex items-center gap-2.5">
          <span>{current.title}</span>
          {!isPublicUser && urgentCount > 0 && activeTab === 'requests' && (
            <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white font-mono text-[10px] uppercase font-bold tracking-wider animate-pulse">
              {urgentCount} Emergency Pending
            </span>
          )}
          {isPublicUser && (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-[10px] uppercase font-semibold tracking-wider">
              Read-Only
            </span>
          )}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Live Facility / Access Mode Badge */}
        {isPublicUser ? (
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-xs font-mono text-emerald-800">
            <Eye className="w-3.5 h-3.5 text-emerald-600" />
            <span>Public Portal • View-Only Lookup</span>
          </div>
        ) : (
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-100 border border-neutral-200/80 text-xs font-mono text-neutral-600">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Regional Hub • Boston Central Vault</span>
          </div>
        )}

        {/* User Role Badge */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-neutral-200">
          <div className={`w-8 h-8 rounded-full text-white flex items-center justify-center font-display font-semibold text-xs border ${isPublicUser ? 'bg-emerald-700 border-emerald-800' : 'bg-neutral-900 border-neutral-800'}`}>
            {userRole.slice(0, 2).toUpperCase()}
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-semibold text-neutral-900 leading-tight">{userRole}</div>
            <div className="text-[10px] text-neutral-500 font-mono">
              {isPublicUser ? 'Public Access • Read-Only' : 'Clinical Access Level 4'}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
