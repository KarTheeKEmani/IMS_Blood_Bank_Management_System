import React, { useState } from 'react';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { bloodBankService } from './services/bloodBankService';

export type AppView = 'landing' | 'auth' | 'dashboard';

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [userRole, setUserRole] = useState<string>('Blood Bank Supervisor');

  const handleEnterApp = () => {
    setCurrentView('dashboard');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleOpenAuth = () => {
    setCurrentView('auth');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleOpenPublicSearch = () => {
    bloodBankService.logout();
    setUserRole('Public Citizen');
    setCurrentView('dashboard');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleAuthSuccess = (role: string) => {
    setUserRole(role);
    setCurrentView('dashboard');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleExitToLanding = () => {
    setCurrentView('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F5F3EF] text-[#111111]">
      {currentView === 'landing' && (
        <LandingPage 
          onEnterApp={handleEnterApp}
          onOpenAuth={handleOpenAuth}
          onOpenPublicSearch={handleOpenPublicSearch}
        />
      )}

      {currentView === 'auth' && (
        <AuthPage 
          onSuccess={handleAuthSuccess}
          onBackToLanding={handleExitToLanding}
        />
      )}

      {currentView === 'dashboard' && (
        <DashboardPage 
          userRole={userRole}
          onExitToLanding={handleExitToLanding}
          onOpenAuth={handleOpenAuth}
        />
      )}
    </div>
  );
};

export default App;
