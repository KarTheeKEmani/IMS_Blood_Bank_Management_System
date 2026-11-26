import React from 'react';
import { Search } from 'lucide-react';
import { SculpturalBackground } from '../../components/visuals/SculpturalBackground';

interface HeroSectionProps {
  onEnterApp: () => void;
  onExplore: () => void;
  onOpenAuth: () => void;
  onOpenPublicSearch?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ 
  onEnterApp: _onEnterApp, 
  onExplore,
  onOpenAuth,
  onOpenPublicSearch
}) => {
  return (
    <section 
      id="hero" 
      className="relative min-h-screen lg:h-screen w-full flex flex-col justify-between items-center pt-28 sm:pt-32 pb-6 sm:pb-8 px-6 sm:px-10 text-center overflow-hidden"
    >
      {/* Soft Sculptural Ivory Background inspired by Cast & Render reference */}
      <SculpturalBackground />

      {/* Main Centered Composition */}
      <div className="my-auto max-w-4xl mx-auto flex flex-col items-center z-10 pt-4 sm:pt-6">
        {/* Upper-Middle Muted Eyebrow Label */}
        <p className="font-mono text-[10px] sm:text-[11px] md:text-xs tracking-[0.22em] text-neutral-500 uppercase font-medium mb-4 sm:mb-6 select-none">
          BLOOD BANK OPERATIONS · INTELLIGENT INVENTORY
        </p>

        {/* Main Headline split across two lines */}
        <h1 className="font-display font-medium text-4xl sm:text-6xl md:text-7xl lg:text-[80px] xl:text-[88px] tracking-[-0.035em] text-[#111111] leading-[1.05] sm:leading-[1.02] max-w-4xl mx-auto select-none">
          Every unit matters.
          <br />
          Every life counts.
        </h1>

        {/* Supporting Copy Constrained to a Comfortable Width */}
        <p className="mt-5 sm:mt-6 text-sm sm:text-base md:text-[17px] text-neutral-600 max-w-xl mx-auto font-normal leading-relaxed text-balance">
          Connect blood inventory, donor records, hospital requests, compatibility checks, and cold-chain monitoring in one reliable system.
        </p>

        {/* Primary Call-to-Action Pill Buttons & Secondary Link */}
        <div className="mt-8 sm:mt-9 flex flex-col items-center gap-3.5 z-10">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button 
              onClick={onExplore}
              className="px-8 sm:px-9 py-3.5 rounded-full bg-[#111111] text-white text-xs sm:text-sm font-medium tracking-wide hover:bg-neutral-800 transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
            >
              Explore VitalFlow
            </button>

            {onOpenPublicSearch && (
              <button 
                onClick={onOpenPublicSearch}
                className="px-7 py-3.5 rounded-full bg-white text-rose-600 text-xs sm:text-sm font-semibold tracking-wide hover:bg-rose-50 border border-rose-200 hover:border-rose-300 transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer flex items-center gap-2 hover:scale-[1.01] active:scale-[0.99]"
              >
                <Search className="w-4 h-4 text-rose-600" />
                <span>Search Blood Database</span>
              </button>
            )}
          </div>

          <button 
            onClick={onOpenAuth}
            className="text-xs sm:text-[13px] text-neutral-500 hover:text-[#111111] font-normal transition-colors cursor-pointer group inline-flex items-center gap-1 pt-1"
          >
            <span>Access your workspace</span>
            <span className="group-hover:translate-x-0.5 transition-transform duration-150">→</span>
          </button>
        </div>
      </div>

      {/* Bottom Viewport Microcopy */}
      <div className="w-full text-center z-10 pb-2 sm:pb-3">
        <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-neutral-400 uppercase font-medium">
          INVENTORY · TRACEABILITY · COMPATIBILITY · COLD CHAIN
        </p>
      </div>
    </section>
  );
};
