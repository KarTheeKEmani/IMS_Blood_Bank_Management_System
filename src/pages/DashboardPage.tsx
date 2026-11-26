import React, { useState, useEffect } from 'react';
import { DashboardSidebar, DashboardTab } from '../components/navigation/DashboardSidebar';
import { DashboardHeader } from '../components/navigation/DashboardHeader';
import { OverviewView } from '../features/overview/OverviewView';
import { InventoryView } from '../features/inventory/InventoryView';
import { DonorsView } from '../features/donors/DonorsView';
import { RequestsView } from '../features/requests/RequestsView';
import { ColdChainView } from '../features/coldchain/ColdChainView';
import { ComplianceView } from '../features/compliance/ComplianceView';
import { PublicSearchView } from '../features/public/PublicSearchView';
import { bloodBankService } from '../services/bloodBankService';

interface DashboardPageProps {
  userRole: string;
  onExitToLanding: () => void;
  onOpenAuth?: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  userRole,
  onExitToLanding,
  onOpenAuth
}) => {
  const isPublicUser =
    userRole.toLowerCase().includes('public') ||
    userRole.toLowerCase().includes('citizen') ||
    userRole.toLowerCase() === 'donor';

  const [activeTab, setActiveTab] = useState<DashboardTab>(
    isPublicUser ? 'public-search' : 'overview'
  );
  const [, setTick] = useState(0);

  // Enforce public users stay strictly on the read-only public search view
  useEffect(() => {
    if (isPublicUser && activeTab !== 'public-search') {
      setActiveTab('public-search');
    }
  }, [isPublicUser, activeTab]);

  useEffect(() => {
    return bloodBankService.subscribe(() => {
      setTick(t => t + 1);
    });
  }, []);

  const handleTabChange = (tab: DashboardTab) => {
    if (isPublicUser) {
      setActiveTab('public-search');
      return;
    }
    setActiveTab(tab);
  };

  const urgentRequestsCount = bloodBankService.getRequests().filter(r => r.priority === 'Emergency' && (r.status === 'Pending' || r.status === 'Pending Allocation')).length;
  const expiringUnitsCount = bloodBankService.getUnits().filter(u => u.daysRemaining <= 5 && u.status === 'Available').length;

  const handleAllocateFromOverview = (requestId: string) => {
    if (isPublicUser) return;
    bloodBankService.allocateRequest(requestId);
    setActiveTab('requests');
  };

  const handleLogout = () => {
    bloodBankService.logout();
    onExitToLanding();
  };

  const handleSwitchToStaffLogin = () => {
    bloodBankService.logout();
    if (onOpenAuth) {
      onOpenAuth();
    } else {
      onExitToLanding();
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] flex overflow-hidden font-sans">
      {/* Sidebar */}
      <DashboardSidebar
        activeTab={isPublicUser ? 'public-search' : activeTab}
        onTabChange={handleTabChange}
        onExitToLanding={handleLogout}
        onSwitchToStaffLogin={handleSwitchToStaffLogin}
        isPublicUser={isPublicUser}
        counts={{
          urgentRequests: isPublicUser ? 0 : urgentRequestsCount,
          expiringUnits: isPublicUser ? 0 : expiringUnitsCount
        }}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        <DashboardHeader
          activeTab={isPublicUser ? 'public-search' : activeTab}
          userRole={userRole}
          urgentCount={isPublicUser ? 0 : urgentRequestsCount}
          isPublicUser={isPublicUser}
        />

        {/* View Body */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          {isPublicUser ? (
            <PublicSearchView />
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewView
                  onNavigateTab={handleTabChange}
                  onAllocateRequest={handleAllocateFromOverview}
                />
              )}

              {activeTab === 'inventory' && <InventoryView />}

              {activeTab === 'requests' && <RequestsView />}

              {activeTab === 'donors' && <DonorsView />}

              {activeTab === 'coldchain' && <ColdChainView />}

              {activeTab === 'compliance' && <ComplianceView />}

              {activeTab === 'public-search' && <PublicSearchView />}
            </>
          )}
        </main>
      </div>
    </div>
  );
};
