import React from 'react';

interface WorkflowStep {
  step: string;
  phase: string;
  title: string;
  description: string;
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: '01',
    phase: 'COLLECTION',
    title: 'Donor Intake & Phlebotomy',
    description: 'Verify donor medical eligibility, record vitals and hemoglobin levels, complete collection, and assign primary barcode identifiers.'
  },
  {
    step: '02',
    phase: 'PROCESSING',
    title: 'Testing & ISBT-128 Labeling',
    description: 'Perform ABO/Rh typing and viral clearance, fractionate whole blood into specialized components, and print standard ISBT-128 unit tags.'
  },
  {
    step: '03',
    phase: 'STORAGE',
    title: 'Cold-Chain Inventory Vault',
    description: 'Units enter precision temperature storage with continuous 2°C–6°C logging, expiration countdowns, and active status tracking.'
  },
  {
    step: '04',
    phase: 'DISPATCH',
    title: 'Hospital Requisition & Triage',
    description: 'Clinicians submit urgent requests; the system crossmatches compatibility, allocates units, and logs secure transfer to the surgical suite.'
  }
];

export const WorkflowSection: React.FC = () => {
  return (
    <section 
      id="workflow" 
      className="py-24 sm:py-32 md:py-40 px-6 sm:px-10 lg:px-16 border-t border-neutral-200/70 bg-[#F5F3EF]"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="max-w-2xl mb-16 sm:mb-20">
          <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-neutral-500 font-medium mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48]" aria-hidden="true" />
            OPERATIONAL PIPELINE · HOW IT WORKS
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-normal tracking-[-0.03em] text-[#111111] leading-tight">
            From donor registration to hospital bedside.
          </h2>
          <p className="mt-4 text-neutral-600 text-base font-normal leading-relaxed">
            A verified 4-stage pipeline that guarantees safety, biological integrity, and zero misplacement.
          </p>
        </div>

        {/* 4 Steps in Editorial Sequential Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 pt-4">
          {WORKFLOW_STEPS.map((item, index) => (
            <div 
              key={item.step} 
              className="relative flex flex-col justify-between p-6 sm:p-7 rounded-2xl bg-white/70 border border-neutral-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.02)]"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="font-mono text-sm font-semibold text-[#111111]">
                    {item.step}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400 font-medium">
                    {item.phase}
                  </span>
                </div>

                <h3 className="font-display text-base sm:text-lg font-medium text-[#111111] tracking-tight mb-2.5">
                  {item.title}
                </h3>

                <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>

              {index < WORKFLOW_STEPS.length - 1 && (
                <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10">
                  <span className="w-6 h-6 rounded-full bg-[#F5F3EF] border border-neutral-300 flex items-center justify-center text-[11px] text-neutral-400">
                    →
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
