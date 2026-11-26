import React from 'react';

export const EditorialStatementSection: React.FC = () => {
  return (
    <section 
      id="overview" 
      className="py-24 sm:py-32 md:py-40 px-6 sm:px-10 lg:px-16 border-t border-neutral-200/70 bg-[#F5F3EF]"
    >
      <div className="max-w-6xl mx-auto">
        {/* Editorial Eyebrow & Headline Block */}
        <div className="max-w-3xl">
          <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-neutral-500 font-medium mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48]" aria-hidden="true" />
            PLATFORM OVERVIEW · CONNECTED WORKFLOWS
          </p>

          <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-normal tracking-[-0.03em] text-[#111111] leading-[1.12]">
            A unified digital standard for life-critical blood supply.
          </h2>

          <p className="mt-8 text-neutral-600 text-base sm:text-lg font-normal leading-relaxed">
            VitalFlow bridges collection centers, testing laboratories, cold-storage vaults, and hospital transfusion services into one synchronized workflow. By linking donor registration directly to unit barcode labeling, immunohematology crossmatching, and cold-chain temperature records, teams operate with complete certainty.
          </p>
        </div>

        {/* Minimalist Editorial 3-Column Highlights with Hairline Dividers */}
        <div className="mt-20 pt-12 border-t border-neutral-200/70 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
          <div>
            <span className="font-mono text-xs text-neutral-400 font-medium block mb-2">01</span>
            <h3 className="font-display text-lg font-medium text-[#111111] tracking-tight mb-2">
              Traceable Custody
            </h3>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Closed-loop barcode labeling and ISBT-128 compliance verify every unit from donor phlebotomy to hospital allocation.
            </p>
          </div>

          <div>
            <span className="font-mono text-xs text-neutral-400 font-medium block mb-2">02</span>
            <h3 className="font-display text-lg font-medium text-[#111111] tracking-tight mb-2">
              Thermal Assurance
            </h3>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Continuous 2.0°C–6.0°C cold vault logging with immediate alerts for temperature excursions before inventory integrity is compromised.
            </p>
          </div>

          <div>
            <span className="font-mono text-xs text-neutral-400 font-medium block mb-2">03</span>
            <h3 className="font-display text-lg font-medium text-[#111111] tracking-tight mb-2">
              Rapid Allocation
            </h3>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Prioritized clinical request queues route compatible red blood cells, platelets, and plasma to trauma surgery without paperwork delays.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
