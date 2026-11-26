import React from 'react';
import { ArrowRight } from 'lucide-react';

interface FinalCtaSectionProps {
  onEnterApp: () => void;
  onOpenAuth: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({ onEnterApp, onOpenAuth }) => {
  return (
    <footer 
      id="about" 
      className="pt-24 sm:pt-32 md:pt-40 pb-12 sm:pb-16 px-6 sm:px-10 lg:px-16 border-t border-neutral-200/70 bg-[#F5F3EF]"
    >
      <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
        {/* Eyebrow */}
        <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-neutral-500 font-medium mb-4 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48]" aria-hidden="true" />
          CLINICAL ACCESS · SECURE WORKSPACE
        </p>

        {/* Large Minimal Editorial Headline */}
        <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-normal tracking-[-0.03em] text-[#111111] leading-tight">
          Ready when precision is non-negotiable.
        </h2>

        {/* Small Supporting Text */}
        <p className="mt-5 text-neutral-600 text-sm sm:text-base md:text-lg font-normal max-w-xl mx-auto leading-relaxed">
          Sign in with authorized credentials to access real-time blood inventory, crossmatch queues, and cold-chain logs.
        </p>

        {/* Action CTAs */}
        <div className="mt-9 flex flex-col sm:flex-row items-center gap-3.5">
          <button
            onClick={onOpenAuth}
            className="px-8 sm:px-9 py-3.5 rounded-full bg-[#111111] text-white text-xs sm:text-sm font-medium tracking-wide hover:bg-neutral-800 transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer hover:scale-[1.01] active:scale-[0.99] flex items-center gap-2"
          >
            <span>Get Started / Sign In</span>
            <ArrowRight className="w-3.5 h-3.5 text-neutral-300" />
          </button>

          <button
            onClick={onEnterApp}
            className="px-6 py-3.5 text-neutral-600 hover:text-[#111111] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            Demo Workspace Access
          </button>
        </div>

        {/* Minimal Editorial Footer */}
        <div className="w-full mt-24 sm:mt-32 pt-8 border-t border-neutral-200/70 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-neutral-500">
          <div className="flex items-center gap-2.5">
            <span className="font-display font-medium text-sm text-[#111111] tracking-tight">VitalFlow</span>
            <span className="h-3 w-[1px] bg-neutral-300" aria-hidden="true" />
            <span className="text-[10px] tracking-wider uppercase text-neutral-400">
              BLOOD BANK / INVENTORY MANAGEMENT
            </span>
          </div>

          <div className="text-[11px] text-neutral-400">
            © {new Date().getFullYear()} VitalFlow Technologies. All clinical data protected.
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[10px] tracking-wider uppercase text-neutral-400">
            <span>ISBT-128</span>
            <span>•</span>
            <span>FDA 21 CFR Part 11</span>
            <span>•</span>
            <span>ISO-15189</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
