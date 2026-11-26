import React, { useState, useEffect } from 'react';
import { Menu, X, Search } from 'lucide-react';

interface FloatingNavProps {
  onNavigate: (sectionId: string) => void;
  onEnterApp: () => void;
  onOpenAuth: () => void;
  onOpenPublicSearch?: () => void;
}

export const FloatingNav: React.FC<FloatingNavProps> = ({ 
  onNavigate, 
  onEnterApp: _onEnterApp,
  onOpenAuth,
  onOpenPublicSearch
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigate(sectionId);
  };

  const handleGetStarted = () => {
    setMobileMenuOpen(false);
    onOpenAuth();
  };

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-[#F5F3EF]/90 backdrop-blur-md border-b border-neutral-200/70 py-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)]' 
          : 'bg-transparent py-6 sm:py-7'
      }`}
    >
      <nav 
        className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 flex items-center justify-between"
        aria-label="Main Navigation"
      >
        {/* Left Side: VitalFlow Wordmark + Separator + Descriptor */}
        <div className="flex items-center gap-3 sm:gap-3.5 select-none">
          <button 
            onClick={() => handleLinkClick('hero')}
            className="flex items-center gap-1.5 text-left cursor-pointer group"
          >
            <span className="font-display font-medium text-lg sm:text-xl tracking-tight text-[#111111] group-hover:text-black transition-colors">
              VitalFlow
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48] ml-0.5" aria-hidden="true" />
          </button>

          <span className="h-3.5 w-[1px] bg-neutral-300 mx-1 hidden sm:inline-block" aria-hidden="true" />

          <span className="hidden sm:inline-block font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-neutral-400 uppercase font-medium">
            BLOOD BANK / INVENTORY MANAGEMENT
          </span>
        </div>

        {/* Right Side: Desktop Navigation Links & Black Rounded CTA Button */}
        <div className="hidden md:flex items-center gap-6 text-[13px] font-normal text-neutral-600">
          {onOpenPublicSearch && (
            <button
              onClick={onOpenPublicSearch}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold border border-rose-200/80 transition-all cursor-pointer shadow-2xs hover:shadow-xs"
            >
              <Search className="w-3.5 h-3.5 text-rose-600" />
              <span>Find Blood (Public)</span>
            </button>
          )}

          <button 
            onClick={() => handleLinkClick('platform')} 
            className="hover:text-[#111111] transition-colors cursor-pointer"
          >
            Platform
          </button>
          
          <button 
            onClick={() => handleLinkClick('about')} 
            className="hover:text-[#111111] transition-colors cursor-pointer"
          >
            About
          </button>

          <button 
            onClick={handleGetStarted}
            className="px-5 py-2 rounded-full bg-[#111111] text-white text-[13px] font-medium hover:bg-neutral-800 transition-all duration-200 shadow-xs hover:shadow-sm cursor-pointer"
          >
            Get Started
          </button>
        </div>

        {/* Mobile Menu Hamburger Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-neutral-800 hover:text-black hover:bg-neutral-200/50 transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#F5F3EF]/98 backdrop-blur-xl border-b border-neutral-200 px-6 py-5 shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-4 text-sm font-medium text-neutral-700">
            {onOpenPublicSearch && (
              <button
                onClick={() => { setMobileMenuOpen(false); onOpenPublicSearch(); }}
                className="flex items-center gap-2 py-2 text-rose-600 font-semibold border-b border-neutral-200/50 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>Find Blood Units (Public)</span>
              </button>
            )}
            <button 
              onClick={() => handleLinkClick('platform')} 
              className="text-left py-2 hover:text-black transition-colors cursor-pointer border-b border-neutral-200/50"
            >
              Platform
            </button>
            <button 
              onClick={() => handleLinkClick('about')} 
              className="text-left py-2 hover:text-black transition-colors cursor-pointer border-b border-neutral-200/50"
            >
              About
            </button>
            <div className="pt-2">
              <button 
                onClick={handleGetStarted}
                className="w-full py-3 rounded-full bg-[#111111] text-white text-sm font-medium hover:bg-neutral-800 transition-colors shadow-xs cursor-pointer text-center"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
