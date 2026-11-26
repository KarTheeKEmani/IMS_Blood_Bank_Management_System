import React, { useState } from 'react';
import { bloodBankService } from '../../services/bloodBankService';
import { ColdChainTelemetry } from '../../types';
import { ThermometerSnowflake, Activity, ShieldCheck, BatteryCharging, Radio, RefreshCw, AlertTriangle } from 'lucide-react';

export const ColdChainView: React.FC = () => {
  const [telemetry, setTelemetry] = useState<ColdChainTelemetry[]>(() => bloodBankService.getColdChain());
  const [isCalibrating, setIsCalibrating] = useState(false);

  const handleRefreshSensors = () => {
    setIsCalibrating(true);
    setTimeout(() => {
      setIsCalibrating(false);
      setTelemetry([...bloodBankService.getColdChain()]);
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="p-6 rounded-3xl bg-white border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ThermometerSnowflake className="w-4 h-4 text-emerald-600" />
            <h3 className="font-display font-bold text-base text-[#111318]">Cold-Chain Fleet Telemetry</h3>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">Continuous IoT sensor telemetry with tamper-proof thermal logging</p>
        </div>

        <button
          onClick={handleRefreshSensors}
          disabled={isCalibrating}
          className="px-4 py-2 rounded-xl bg-neutral-100 text-neutral-700 hover:bg-neutral-200 text-xs font-medium transition-colors flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isCalibrating ? 'animate-spin' : ''}`} />
          <span>Sync Sensors</span>
        </button>
      </div>

      {/* Grid of Cold-Chain Vault Units */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {telemetry.map((dev) => (
          <div 
            key={dev.deviceId}
            className="p-6 rounded-3xl bg-white border border-neutral-200/80 shadow-sm flex flex-col justify-between space-y-6 hover:border-neutral-300 transition-all"
          >
            {/* Top Bar */}
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-xs text-neutral-400 font-semibold">{dev.deviceId}</span>
                <h4 className="font-display font-bold text-lg text-[#111318] mt-0.5">{dev.vaultName}</h4>
                <div className="text-xs text-neutral-500 font-mono mt-0.5">{dev.zone}</div>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-mono font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>{dev.status}</span>
              </div>
            </div>

            {/* Middle Temperature Display & Thermal Gauge */}
            <div className="p-5 rounded-2xl bg-neutral-900 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">Current Core Temp</span>
                <div className="text-4xl font-display font-bold text-white tracking-tight mt-1 flex items-baseline gap-1">
                  <span>{dev.currentTemp}</span>
                  <span className="text-lg font-normal text-rose-400">°C</span>
                </div>
              </div>

              <div className="text-right font-mono text-xs text-neutral-400 space-y-1">
                <div>Target Range: <span className="text-white font-semibold">{dev.targetTempRange}</span></div>
                <div>Sensor Drift: <span className="text-emerald-400">± 0.04°C</span></div>
                <div className="text-[10px] text-neutral-500">Updated {dev.lastUpdated}</div>
              </div>
            </div>

            {/* Bottom Device Health & Battery */}
            <div className="pt-4 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500 font-mono">
              <div className="flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-emerald-600" />
                <span>900MHz Telemetry Stream</span>
              </div>
              <div className="flex items-center gap-1.5">
                <BatteryCharging className="w-3.5 h-3.5 text-neutral-700" />
                <span>{dev.batteryPct}% Battery</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Compliance Notice Banner */}
      <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200/80 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
          <p className="text-neutral-700">
            All refrigerated and sub-zero storage chambers undergo continuous 24/7 automated calibration adhering to standard AABB/FDA cold-chain standards.
          </p>
        </div>
      </div>
    </div>
  );
};
