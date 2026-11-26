import React from 'react';

interface CapabilityItem {
  number: string;
  category: string;
  headline: string;
  description: string;
}

const CORE_CAPABILITIES: CapabilityItem[] = [
  {
    number: '01',
    category: 'INVENTORY MANAGEMENT',
    headline: 'Real-time blood stock, ISBT-128 labeling, and shelf-life tracking.',
    description: 'Monitor units across Whole Blood, Red Cells, Platelets, and Plasma. Automated expiration alerts eliminate waste while ensuring rapid stock availability.'
  },
  {
    number: '02',
    category: 'DONOR RECORDS',
    headline: 'Complete donor registration, eligibility intervals, and unit lineage.',
    description: 'Track donor donation cycles, medical eligibility, hemoglobin screening, and preserve a permanent genealogical chain to every transfused unit.'
  },
  {
    number: '03',
    category: 'BLOOD REQUESTS',
    headline: 'Hospital order dispatch, urgent trauma triage, and allocation.',
    description: 'Manage hospital requisition queues with immediate prioritization for Emergency ORs, surgical reserves, and Massive Transfusion Protocols.'
  },
  {
    number: '04',
    category: 'COMPATIBILITY & CROSSMATCH',
    headline: 'Immunohematology validation and ABO/Rh compatibility matching.',
    description: 'Digital crossmatch safeguards enforce strict donor-recipient ABO/Rh factor compatibility rules to prevent adverse hemolytic transfusion events.'
  },
  {
    number: '05',
    category: 'COLD-CHAIN MONITORING',
    headline: 'Continuous 2.0°C – 6.0°C thermal telemetry and excursion alarms.',
    description: 'Sub-minute temperature logging across refrigerated storage vaults and transport coolers with automated threshold deviation alerts.'
  },
  {
    number: '06',
    category: 'REGULATORY COMPLIANCE',
    headline: 'Auditable integrity aligning with FDA 21 CFR Part 11 and ISO-15189.',
    description: 'Immutable electronic audit trails, automated inspection reporting, and standard operating compliance designed for clinical governance.'
  }
];

export const CapabilitiesSection: React.FC = () => {
  return (
    <section 
      id="platform" 
      className="py-24 sm:py-32 md:py-40 px-6 sm:px-10 lg:px-16 border-t border-neutral-200/70 bg-[#F5F3EF]"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 sm:mb-20 gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-neutral-500 font-medium mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48]" aria-hidden="true" />
              SYSTEM CAPABILITIES · CORE PILLARS
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-normal tracking-[-0.03em] text-[#111111] leading-tight">
              Engineered for clinical certainty.
            </h2>
          </div>
          <p className="text-neutral-500 text-sm max-w-xs font-normal leading-relaxed">
            Six interconnected operational modules powering blood bank inventory from collection to transfusion.
          </p>
        </div>

        {/* 6 Capabilities in an Editorial Grid with Hairline Dividers */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10 pt-6">
          {CORE_CAPABILITIES.map((cap) => (
            <div 
              key={cap.number}
              className="p-7 sm:p-8 rounded-2xl bg-white/70 border border-neutral-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.02)] flex flex-col justify-between transition-all duration-200 hover:bg-white hover:border-neutral-300"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="font-mono text-xs font-semibold text-neutral-400">
                    {cap.number}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400 font-medium">
                    {cap.category}
                  </span>
                </div>

                <h3 className="font-display text-lg sm:text-xl font-medium tracking-tight text-[#111111] leading-snug mb-3">
                  {cap.headline}
                </h3>
              </div>

              <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed mt-4 pt-4 border-t border-neutral-100">
                {cap.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
