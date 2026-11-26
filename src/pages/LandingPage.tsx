import React from 'react';
import { FloatingNav } from '../components/navigation/FloatingNav';
import { HeroSection } from '../sections/landing/HeroSection';
import { EditorialStatementSection } from '../sections/landing/EditorialStatementSection';
import { CapabilitiesSection } from '../sections/landing/CapabilitiesSection';
import { WorkflowSection } from '../sections/landing/WorkflowSection';
import { ProductPreviewSection } from '../sections/landing/ProductPreviewSection';
import { FinalCtaSection } from '../sections/landing/FinalCtaSection';

interface LandingPageProps {
  onEnterApp?: () => void;
  onOpenAuth?: () => void;
  onOpenPublicSearch?: () => void;
  onLogin?: (role: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ 
  onEnterApp, 
  onOpenAuth,
  onOpenPublicSearch,
  onLogin 
}) => {
  // Graceful fallback handlers in case only onLogin was provided
  const handleEnterApp = () => {
    if (onEnterApp) {
      onEnterApp();
    } else if (onLogin) {
      onLogin('Blood Bank Supervisor');
    }
  };

  const handleOpenAuth = () => {
    if (onOpenAuth) {
      onOpenAuth();
    } else if (onLogin) {
      onLogin('Blood Bank Supervisor');
    }
  };

  const handleScrollTo = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F3EF] text-[#111111] selection:bg-[#E11D48] selection:text-white relative font-sans">
      {/* Slim Minimal Top Navigation Bar */}
      <FloatingNav 
        onNavigate={handleScrollTo}
        onEnterApp={handleEnterApp}
        onOpenAuth={handleOpenAuth}
        onOpenPublicSearch={onOpenPublicSearch}
      />

      {/* Main Landing Flow */}
      <main>
        {/* Cast & Render Minimalist Hero Viewport */}
        <HeroSection 
          onEnterApp={handleEnterApp}
          onExplore={() => handleScrollTo('overview')}
          onOpenAuth={handleOpenAuth}
          onOpenPublicSearch={onOpenPublicSearch}
        />

        {/* Platform Overview */}
        <EditorialStatementSection />

        {/* Core Capabilities (6 Modules) */}
        <CapabilitiesSection />

        {/* How VitalFlow Works (4-Stage Pipeline) */}
        <WorkflowSection />

        {/* Operational Console Preview */}
        <ProductPreviewSection 
          onEnterApp={handleEnterApp} 
        />

        {/* Final Call to Action & Minimal Footer */}
        <FinalCtaSection 
          onEnterApp={handleEnterApp}
          onOpenAuth={handleOpenAuth}
        />
      </main>
    </div>
  );
};
