import React, { useState, useEffect } from 'react';
import { bloodBankService } from '../../services/bloodBankService';
import { BloodUnit, HospitalRequest, ColdChainTelemetry, AuditLog } from '../../types';
import { ArrowRight, ThermometerSnowflake, ShieldAlert, CheckCircle2, Clock, Activity, AlertTriangle, Database, Cpu, Share2 } from 'lucide-react';
import { DashboardTab } from '../../components/navigation/DashboardSidebar';

interface OverviewViewProps {
  onNavigateTab: (tab: DashboardTab) => void;
  onAllocateRequest: (requestId: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ onNavigateTab, onAllocateRequest }) => {
  const [, setTick] = useState(0);
  const [graphSummary, setGraphSummary] = useState<{ totalNodes: number; totalRelationships: number; donorsCount: number; hospitalsCount: number } | null>(null);
  const [redisInfo, setRedisInfo] = useState<{ source: string } | null>(null);

  useEffect(() => {
    bloodBankService.getGraphSummary().then(res => {
      if (res) setGraphSummary(res);
    });
    bloodBankService.getRedisStock().then(res => {
      if (res) setRedisInfo({ source: res.source });
    });

    return bloodBankService.subscribe(() => {
      setTick(t => t + 1);
    });
  }, []);

  const metrics = bloodBankService.getMetrics();
  const distribution = bloodBankService.getDistribution();
  const requests = bloodBankService.getRequests().slice(0, 4);
  const coldChain = bloodBankService.getColdChain().slice(0, 3);
  const auditLogs = bloodBankService.getAuditLogs().slice(0, 4);

  return (
    <div className="space-y-8">
      {/* BBMS Multi-Database Live Cluster Status Banner */}
      <div className="p-4 rounded-2xl bg-white border border-neutral-200/90 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center shrink-0">
            <Database className="w-4 h-4 text-rose-500" />
          </div>
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider font-semibold text-neutral-900">BBMS Multi-Model Engine</h4>
            <p className="text-[11px] text-neutral-500">MongoDB Document Store (Queried as SQL) • Redis Cache • Neo4j Graph</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* MongoDB as SQL Status */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>MongoDB (SQL Interface): Online</span>
          </div>

          {/* Redis Status */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 text-[11px] font-mono">
            <Cpu className="w-3.5 h-3.5 text-sky-600" />
            <span>Redis Cache: {redisInfo?.source === 'redis' ? 'Hit (TTL 3600s)' : 'Active (Port 6379)'}</span>
          </div>

          {/* Neo4j Status */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800 text-[11px] font-mono">
            <Share2 className="w-3.5 h-3.5 text-indigo-600" />
            <span>Neo4j Graph: {graphSummary ? `${graphSummary.totalNodes} Nodes / ${graphSummary.totalRelationships} Edges` : 'Connected'}</span>
          </div>
        </div>
      </div>

      {/* 1. Primary Metrics Ribbon (Minimal, Large Typography) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-neutral-200/80 shadow-sm">
          <span className="font-mono text-[11px] text-neutral-500 uppercase tracking-wider block">Total Units</span>
          <div className="text-3xl font-display font-bold text-[#111318] mt-1">{metrics.totalUnits}</div>
          <span className="text-[11px] text-neutral-400 mt-1 block">In Network</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-neutral-200/80 shadow-sm">
          <span className="font-mono text-[11px] text-emerald-700 uppercase tracking-wider block font-semibold">Available</span>
          <div className="text-3xl font-display font-bold text-emerald-600 mt-1">{metrics.availableUnits}</div>
          <span className="text-[11px] text-neutral-400 mt-1 block">Ready to Dispatch</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-neutral-200/80 shadow-sm">
          <span className="font-mono text-[11px] text-neutral-500 uppercase tracking-wider block">Reserved</span>
          <div className="text-3xl font-display font-bold text-[#111318] mt-1">{metrics.reservedUnits}</div>
          <span className="text-[11px] text-neutral-400 mt-1 block">Cross-Matched</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-neutral-200/80 shadow-sm">
          <span className="font-mono text-[11px] text-rose-600 uppercase tracking-wider block font-semibold">Expiring ≤ 5d</span>
          <div className="text-3xl font-display font-bold text-rose-600 mt-1">{metrics.criticalExpiring}</div>
          <span className="text-[11px] text-rose-500/80 mt-1 block font-medium">Action Priority</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-neutral-200/80 shadow-sm">
          <span className="font-mono text-[11px] text-neutral-500 uppercase tracking-wider block">Hospital Requests</span>
          <div className="text-3xl font-display font-bold text-[#111318] mt-1">{requests.length}</div>
          <span className="text-[11px] text-rose-600 mt-1 block font-medium">{metrics.emergencyRequests} Emergency</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-neutral-200/80 shadow-sm">
          <span className="font-mono text-[11px] text-neutral-500 uppercase tracking-wider block">Registered Donors</span>
          <div className="text-3xl font-display font-bold text-[#111318] mt-1">{metrics.activeDonors}</div>
          <span className="text-[11px] text-neutral-400 mt-1 block">Active Roster</span>
        </div>
      </div>

      {/* 2. Blood Group Distribution Overview (Editorial Density) */}
      <div className="p-6 rounded-3xl bg-white border border-neutral-200/80 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-neutral-100 gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#111318]">Blood Group Reserve Levels</h3>
            <p className="text-xs text-neutral-500">Live units across regional cold-rooms vs critical target thresholds</p>
          </div>
          <button
            onClick={() => onNavigateTab('inventory')}
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
          >
            <span>View Full Inventory Table</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 pt-5">
          {distribution.map((item) => {
            const pct = Math.min(100, Math.round((item.count / item.optimal) * 100));
            const isLow = item.count < item.optimal * 0.7;

            return (
              <div 
                key={item.group} 
                className={`p-3.5 rounded-2xl border transition-all ${
                  isLow 
                    ? 'bg-rose-50/40 border-rose-200/80 hover:border-rose-400' 
                    : 'bg-neutral-50/50 border-neutral-200/60 hover:border-neutral-300'
                }`}
              >
                <div className="flex items-baseline justify-between mb-2">
                  <span className="font-display text-lg font-bold text-[#111318]">{item.group}</span>
                  <span className="font-mono text-xs font-semibold text-neutral-600">{item.count} <span className="text-[10px] text-neutral-400">units</span></span>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${isLow ? 'bg-rose-600' : 'bg-neutral-800'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-neutral-500">
                  <span>Opt: {item.optimal}</span>
                  {isLow && <span className="text-rose-600 font-semibold uppercase">Low</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Operational Split: Urgent Requests & Cold-Chain Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Urgent Hospital Requests (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white border border-neutral-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping"></span>
                <h3 className="font-display text-base font-bold text-[#111318]">Urgent Hospital Requests</h3>
              </div>
              <button
                onClick={() => onNavigateTab('requests')}
                className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 flex items-center gap-1 cursor-pointer"
              >
                <span>View All ({requests.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-neutral-100 mt-2">
              {requests.map((req) => (
                <div key={req.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${
                        req.priority === 'Emergency' 
                          ? 'bg-rose-100 text-rose-700 border border-rose-200' 
                          : req.priority === 'Urgent'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-neutral-100 text-neutral-700'
                      }`}>
                        {req.priority}
                      </span>
                      <span className="font-mono text-xs text-neutral-400">{req.id}</span>
                      <span className="font-mono text-xs text-neutral-400">• {req.requestTimestamp}</span>
                    </div>

                    <div className="text-sm font-semibold text-neutral-900 mt-1">
                      {req.hospitalName}
                    </div>
                    <div className="text-xs text-neutral-500">
                      {req.department} • <span className="font-mono font-semibold text-neutral-800">{req.unitsRequested} Units ({req.bloodGroup})</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs font-mono px-2.5 py-1 rounded-full ${
                      req.status === 'Cross-Matched' 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium'
                        : req.status === 'Dispatched'
                        ? 'bg-neutral-100 text-neutral-700'
                        : 'bg-rose-50 text-rose-700 border border-rose-200 font-semibold'
                    }`}>
                      {req.status}
                    </span>

                    {req.status === 'Pending Allocation' && (
                      <button
                        onClick={() => onAllocateRequest(req.id)}
                        className="px-3 py-1 bg-neutral-900 text-white rounded-lg text-xs font-medium hover:bg-neutral-800 transition-colors cursor-pointer"
                      >
                        Allocate
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cold-Chain Telemetry & Audit Stream (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Cold-Chain Live Sensor Status */}
          <div className="p-6 rounded-3xl bg-white border border-neutral-200/80 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <ThermometerSnowflake className="w-4 h-4 text-emerald-600" />
                <h3 className="font-display text-sm font-bold text-[#111318]">Cold-Chain Sensors</h3>
              </div>
              <button
                onClick={() => onNavigateTab('coldchain')}
                className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 cursor-pointer"
              >
                Sensors →
              </button>
            </div>

            <div className="divide-y divide-neutral-100 mt-2">
              {coldChain.map((dev) => (
                <div key={dev.deviceId} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-medium text-neutral-900">{dev.vaultName}</div>
                    <div className="font-mono text-[10px] text-neutral-400">{dev.zone}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-neutral-900 text-sm">{dev.currentTemp}°C</div>
                    <div className="text-[10px] text-emerald-600 font-medium flex items-center justify-end gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Optimal
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Real-time Chain of Custody Audit Log */}
          <div className="p-6 rounded-3xl bg-[#0F1218] text-white border border-neutral-800 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-rose-500" />
                <h3 className="font-display text-sm font-bold">Live Audit Stream</h3>
              </div>
              <button
                onClick={() => onNavigateTab('compliance')}
                className="text-[11px] font-mono text-neutral-400 hover:text-white cursor-pointer"
              >
                Log Archive →
              </button>
            </div>

            <div className="space-y-3 mt-3">
              {auditLogs.slice(0, 3).map((log) => (
                <div key={log.id} className="text-xs border-l-2 border-rose-500/40 pl-3 py-0.5">
                  <div className="flex items-center justify-between text-[10px] text-neutral-400 font-mono">
                    <span className="text-neutral-300 font-medium">{log.action}</span>
                    <span>{log.timestamp}</span>
                  </div>
                  <p className="text-neutral-400 text-[11px] mt-0.5 line-clamp-1">{log.notes}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
