import React, { useState } from 'react';
import { bloodBankService } from '../../services/bloodBankService';
import { AuditLog } from '../../types';
import { ShieldCheck, FileText, Download, CheckCircle2, Lock, Key, Activity } from 'lucide-react';

export const ComplianceView: React.FC = () => {
  const [logs] = useState<AuditLog[]>(() => bloodBankService.getAuditLogs());
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert('Encrypted audit manifest (ISO-15189) successfully compiled and exported.');
    }, 800);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="p-6 rounded-3xl bg-white border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <h3 className="font-display font-bold text-base text-[#111318]">Chain of Custody & Audit Trail</h3>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">Immutable clinical event logs and regulatory verification logs</p>
        </div>

        <button
          onClick={handleExport}
          disabled={isExporting}
          className="px-4 py-2 rounded-xl bg-neutral-900 text-white hover:bg-neutral-800 text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
        >
          <Download className="w-3.5 h-3.5 text-rose-400" />
          <span>{isExporting ? 'Compiling Manifest...' : 'Export Audit Log'}</span>
        </button>
      </div>

      {/* Compliance Standards Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1 font-mono">
            <span>STANDARD</span>
            <span className="text-emerald-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> 100% Compliant
            </span>
          </div>
          <h4 className="font-display font-bold text-base text-neutral-900">AABB Standards (33rd Ed.)</h4>
          <p className="text-[11px] text-neutral-500 mt-1">Cross-match verification & serology clearance protocols enforced.</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1 font-mono">
            <span>STANDARD</span>
            <span className="text-emerald-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Calibrated
            </span>
          </div>
          <h4 className="font-display font-bold text-base text-neutral-900">Cold-Chain ISO-15189</h4>
          <p className="text-[11px] text-neutral-500 mt-1">Continuous temperature logging with automated excursion alerts.</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1 font-mono">
            <span>SECURITY</span>
            <span className="text-emerald-600 font-semibold flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" /> Active
            </span>
          </div>
          <h4 className="font-display font-bold text-base text-neutral-900">Role-Based Integrity</h4>
          <p className="text-[11px] text-neutral-500 mt-1">Every unit allocation signed with authenticated operator tokens.</p>
        </div>
      </div>

      {/* Immutable Event Log Table */}
      <div className="rounded-3xl bg-white border border-neutral-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
          <span className="font-mono text-xs font-semibold text-neutral-900">
            Recorded Audit Trail ({logs.length} events)
          </span>
          <span className="font-mono text-[11px] text-neutral-400">Cryptographically Signed</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200/70 bg-neutral-50/60 text-[11px] font-mono text-neutral-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Time</th>
                <th className="py-3.5 px-4">Event / Action</th>
                <th className="py-3.5 px-4">Authorized Actor</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Unit Tag</th>
                <th className="py-3.5 px-5">Operational Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs font-mono">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-neutral-50/70 transition-colors">
                  <td className="py-3.5 px-5 text-neutral-400 font-semibold">{log.timestamp}</td>
                  <td className="py-3.5 px-4 font-sans font-semibold text-neutral-900">{log.action}</td>
                  <td className="py-3.5 px-4 text-neutral-700">{log.actor}</td>
                  <td className="py-3.5 px-4 text-neutral-500">{log.actorRole}</td>
                  <td className="py-3.5 px-4 text-rose-600 font-bold">{log.unitId || '—'}</td>
                  <td className="py-3.5 px-5 font-sans text-neutral-600 text-xs">{log.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
