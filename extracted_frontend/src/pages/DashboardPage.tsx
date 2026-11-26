import React, { useState } from 'react';
import { DashboardSidebar, DashboardTab } from '../components/navigation/DashboardSidebar';
import { DashboardHeader } from '../components/navigation/DashboardHeader';
import { OverviewView } from '../features/overview/OverviewView';
import { InventoryView } from '../features/inventory/InventoryView';
import { DonorsView } from '../features/donors/DonorsView';
import { RequestsView } from '../features/requests/RequestsView';
import { ColdChainView } from '../features/coldchain/ColdChainView';
import { ComplianceView } from '../features/compliance/ComplianceView';
import { bloodBankService } from '../services/bloodBankService';

interface DashboardPageProps {
  userRole: string;
  onExitToLanding: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  userRole,
  onExitToLanding
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');

  const urgentRequestsCount = bloodBankService.getRequests().filter(r => r.priority === 'Emergency' && r.status === 'Pending Allocation').length;
  const expiringUnitsCount = bloodBankService.getUnits().filter(u => u.daysRemaining <= 5).length;

  const handleAllocateFromOverview = (requestId: string) => {
    bloodBankService.allocateRequest(requestId);
    setActiveTab('requests');
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] flex overflow-hidden font-sans">
      {/* Sidebar */}
      <DashboardSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onExitToLanding={onExitToLanding}
        counts={{
          urgentRequests: urgentRequestsCount,
          expiringUnits: expiringUnitsCount
        }}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        <DashboardHeader
          activeTab={activeTab}
          userRole={userRole}
          urgentCount={urgentRequestsCount}
        />

        {/* View Body */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewView 
              onNavigateTab={setActiveTab}
              onAllocateRequest={handleAllocateFromOverview}
            />
          )}

          {activeTab === 'inventory' && <InventoryView />}

          {activeTab === 'requests' && <RequestsView />}

          {activeTab === 'donors' && <DonorsView />}

          {activeTab === 'coldchain' && <ColdChainView />}

          {activeTab === 'compliance' && <ComplianceView />}
        </main>
      </div>
    </div>
  );
};
