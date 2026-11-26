import React, { useState } from 'react';
import { ArrowRight, ShieldCheck, Thermometer, Activity } from 'lucide-react';

interface ProductPreviewSectionProps {
  onEnterApp: () => void;
}

export const ProductPreviewSection: React.FC<ProductPreviewSectionProps> = ({ onEnterApp }) => {
  const [activeTab, setActiveTab] = useState<'inventory' | 'triage' | 'coldchain'>('inventory');

  return (
    <section 
      id="preview" 
      className="py-24 sm:py-32 md:py-40 px-6 sm:px-10 lg:px-16 border-t border-neutral-200/70 bg-[#F5F3EF]"
    >
      <div className="max-w-6xl mx-auto">
        {/* Editorial Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-neutral-500 font-medium mb-4 flex items-center justify-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48]" aria-hidden="true" />
            OPERATIONAL PREVIEW · VERIFIED CONSOLE
          </p>

          <h2 className="font-display text-3xl sm:text-5xl font-normal tracking-[-0.03em] text-[#111111] leading-tight">
            Designed for decisions that cannot wait.
          </h2>

          <p className="mt-4 text-neutral-600 text-base sm:text-lg font-normal leading-relaxed max-w-2xl mx-auto">
            A real-time overview of current inventory reserves, urgent trauma requests, and cold-vault sensors.
          </p>
        </div>

        {/* Refined Application Preview Frame */}
        <div className="relative rounded-2xl md:rounded-3xl bg-[#111318] border border-neutral-800 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] overflow-hidden">
          {/* Top Window Bar */}
          <div className="px-6 py-4 bg-[#161922] border-b border-neutral-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48]/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-neutral-700" />
              <span className="w-2.5 h-2.5 rounded-full bg-neutral-700" />
              <span className="ml-3 font-mono text-[11px] text-neutral-400">vitalflow.internal // console-telemetry</span>
            </div>

            {/* Interactive Preview View Switcher */}
            <div className="flex items-center gap-1 bg-black/40 p-1 rounded-lg border border-white/5">
              <button
                onClick={() => setActiveTab('inventory')}
                className={`px-3 py-1 rounded text-xs font-medium transition-all cursor-pointer ${
                  activeTab === 'inventory' ? 'bg-[#E11D48] text-white shadow-xs' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Inventory
              </button>
              <button
                onClick={() => setActiveTab('triage')}
                className={`px-3 py-1 rounded text-xs font-medium transition-all cursor-pointer ${
                  activeTab === 'triage' ? 'bg-[#E11D48] text-white shadow-xs' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Emergency Triage
              </button>
              <button
                onClick={() => setActiveTab('coldchain')}
                className={`px-3 py-1 rounded text-xs font-medium transition-all cursor-pointer ${
                  activeTab === 'coldchain' ? 'bg-[#E11D48] text-white shadow-xs' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Cold-Chain
              </button>
            </div>
          </div>

          {/* Interactive Console Content */}
          <div className="p-6 md:p-8 text-white min-h-[360px] flex flex-col justify-between">
            {activeTab === 'inventory' && (
              <div className="space-y-6">
                {/* Metric Summary Ribbon */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                    <span className="font-mono text-[10px] text-neutral-400 uppercase tracking-wider">Total Units</span>
                    <div className="text-2xl font-display font-medium mt-1 text-white">102 <span className="text-xs font-normal text-neutral-500">Units</span></div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                    <span className="font-mono text-[10px] text-neutral-400 uppercase tracking-wider">Universal O-</span>
                    <div className="text-2xl font-display font-medium mt-1 text-rose-400">8 <span className="text-xs font-normal text-rose-300/70">Reserve</span></div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                    <span className="font-mono text-[10px] text-neutral-400 uppercase tracking-wider">Active Allocations</span>
                    <div className="text-2xl font-display font-medium mt-1 text-emerald-400">14 <span className="text-xs font-normal text-emerald-300/70">Live</span></div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                    <span className="font-mono text-[10px] text-neutral-400 uppercase tracking-wider">Integrity Status</span>
                    <div className="text-2xl font-display font-medium mt-1 text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" /> 100%
                    </div>
                  </div>
                </div>

                {/* Live Inventory Matrix Table */}
                <div className="rounded-xl border border-white/10 overflow-x-auto bg-white/[0.01]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-white/[0.04] text-neutral-400 font-mono border-b border-white/10">
                      <tr>
                        <th className="p-3">RFID BAG ID</th>
                        <th className="p-3">GROUP</th>
                        <th className="p-3">COMPONENT</th>
                        <th className="p-3">STORAGE TEMP</th>
                        <th className="p-3">EXPIRY</th>
                        <th className="p-3 text-right">STATUS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-mono text-neutral-300">
                      <tr className="hover:bg-white/[0.02]">
                        <td className="p-3 font-medium text-white">VF-RBC-9482-A</td>
                        <td className="p-3"><span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">O-</span></td>
                        <td className="p-3 font-sans text-neutral-300">Packed Red Blood Cells</td>
                        <td className="p-3 text-emerald-400">3.6°C</td>
                        <td className="p-3">35 days remaining</td>
                        <td className="p-3 text-right"><span className="text-emerald-400">● Available</span></td>
                      </tr>
                      <tr className="hover:bg-white/[0.02]">
                        <td className="p-3 font-medium text-white">VF-PLT-9484-C</td>
                        <td className="p-3"><span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">O-</span></td>
                        <td className="p-3 font-sans text-neutral-300">Platelet Concentrate</td>
                        <td className="p-3 text-emerald-400">22.1°C</td>
                        <td className="p-3 text-amber-400">3 days remaining</td>
                        <td className="p-3 text-right"><span className="text-emerald-400">● Available</span></td>
                      </tr>
                      <tr className="hover:bg-white/[0.02]">
                        <td className="p-3 font-medium text-white">VF-RBC-9483-B</td>
                        <td className="p-3"><span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">O-</span></td>
                        <td className="p-3 font-sans text-neutral-300">Packed Red Blood Cells</td>
                        <td className="p-3 text-emerald-400">3.8°C</td>
                        <td className="p-3">38 days remaining</td>
                        <td className="p-3 text-right"><span className="text-rose-400">● Reserved (St. Jude)</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'triage' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-600/30 flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-[#E11D48] text-white font-mono text-[10px] font-bold uppercase tracking-wider">
                        CRITICAL EMERGENCY
                      </span>
                      <span className="text-neutral-400 text-xs">REQ-7821 • 10m ago</span>
                    </div>
                    <h4 className="text-base sm:text-lg font-medium text-white mt-1">Massachusetts General Hospital — Level 1 Trauma ICU</h4>
                    <p className="text-neutral-400 text-xs mt-1">Lead: Dr. Katherine Bell • Requesting 4 Units O- Negative PRBC</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-xs text-rose-400 font-semibold block">3 / 4 MATCHED</span>
                    <span className="text-[11px] text-neutral-400">Courier Pre-Alerted</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-amber-600/30 text-amber-300 font-mono text-[10px] font-bold uppercase tracking-wider">
                        HIGH PRIORITY
                      </span>
                      <span className="text-neutral-400 text-xs">REQ-7820 • 32m ago</span>
                    </div>
                    <h4 className="text-base font-medium text-white mt-1">Boston Children’s Hospital — Pediatric Cardiac</h4>
                    <p className="text-neutral-400 text-xs mt-1">Lead: Dr. Aris Thorne • 2 Units Platelets Matched</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-xs text-emerald-400 font-semibold block">Cross-Matched</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'coldchain' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                  <div className="flex items-center justify-between text-neutral-400 mb-2">
                    <span className="text-xs font-mono">DEV-VAULT-A1</span>
                    <Thermometer className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-bold font-mono text-white">3.7°C</div>
                  <div className="text-xs text-neutral-400 mt-1">Alpha Vault (RBC Storage)</div>
                  <div className="mt-3 text-[11px] text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Range 2.0°C – 6.0°C
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                  <div className="flex items-center justify-between text-neutral-400 mb-2">
                    <span className="text-xs font-mono">DEV-AGITATOR-P1</span>
                    <Activity className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-bold font-mono text-white">22.0°C</div>
                  <div className="text-xs text-neutral-400 mt-1">Platelet Agitator Station</div>
                  <div className="mt-3 text-[11px] text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Range 20.0°C – 24.0°C
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                  <div className="flex items-center justify-between text-neutral-400 mb-2">
                    <span className="text-xs font-mono">DEV-FREEZE-F1</span>
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-bold font-mono text-white">-27.4°C</div>
                  <div className="text-xs text-neutral-400 mt-1">Ultra-Low Plasma Freezer</div>
                  <div className="mt-3 text-[11px] text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Range -30°C – -18°C
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Preview Action Bar */}
            <div className="mt-8 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-neutral-400 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>NIST-calibrated sensor network active</span>
              </div>

              <button
                onClick={onEnterApp}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-[#111111] font-medium text-xs hover:bg-neutral-100 transition-all cursor-pointer shadow-xs"
              >
                <span>Enter VitalFlow Console</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#111111]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
