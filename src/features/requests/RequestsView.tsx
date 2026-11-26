import React, { useState } from 'react';
import { bloodBankService } from '../../services/bloodBankService';
import { HospitalRequest, RequestPriority, RequestStatus } from '../../types';
import { GitPullRequest, AlertCircle, CheckCircle2, Truck, Clock, ShieldAlert, ArrowRight, X } from 'lucide-react';

export const RequestsView: React.FC = () => {
  const [requests, setRequests] = useState<HospitalRequest[]>(() => bloodBankService.getRequests());
  const [selectedPriority, setSelectedPriority] = useState<RequestPriority | 'ALL'>('ALL');
  const [selectedRequest, setSelectedRequest] = useState<HospitalRequest | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  React.useEffect(() => {
    return bloodBankService.subscribe(() => {
      setRequests([...bloodBankService.getRequests()]);
    });
  }, []);

  const filteredRequests = requests.filter((r) => {
    return selectedPriority === 'ALL' || r.priority === selectedPriority;
  });

  const handleAllocate = (req: HospitalRequest) => {
    const success = bloodBankService.allocateRequest(req.id);
    if (success) {
      setToastMessage(`Cross-match complete: ${req.unitsRequested} units allocated to ${req.hospitalName}`);
      setTimeout(() => setToastMessage(null), 3500);
    }
    setSelectedRequest(null);
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0F1218] text-white px-5 py-3 rounded-2xl shadow-2xl border border-rose-500/40 flex items-center gap-3 animate-fade-in font-mono text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Triage Priority Selector Ribbon */}
      <div className="p-6 rounded-3xl bg-white border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-base text-[#111318]">Hospital Demand Triage</h3>
          <p className="text-xs text-neutral-500">Live order streams linked to regional trauma centers, surgical ORs, and ICUs</p>
        </div>

        <div className="flex items-center gap-2">
          {(['ALL', 'Emergency', 'Urgent', 'Routine'] as const).map((p) => {
            const isSelected = selectedPriority === p;
            return (
              <button
                key={p}
                onClick={() => setSelectedPriority(p)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  isSelected
                    ? p === 'Emergency'
                      ? 'bg-rose-600 text-white shadow-sm font-semibold'
                      : 'bg-neutral-900 text-white font-semibold'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {p}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Request Queue List & Cards */}
      <div className="rounded-3xl bg-white border border-neutral-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
          <span className="font-mono text-xs font-semibold text-neutral-900">
            {filteredRequests.length} Active Hospital Orders
          </span>
          <span className="text-[11px] font-mono text-neutral-400">Emergency auto-triage enabled</span>
        </div>

        <div className="divide-y divide-neutral-100">
          {filteredRequests.map((req) => {
            const isEmergency = req.priority === 'Emergency';

            return (
              <div 
                key={req.id} 
                className={`p-6 transition-all hover:bg-neutral-50/70 flex flex-col md:flex-row md:items-center justify-between gap-6 ${
                  isEmergency ? 'border-l-4 border-l-rose-600 bg-rose-50/20' : ''
                }`}
              >
                {/* Left: Hospital & Clinical Info */}
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex items-center gap-2.5">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                      isEmergency
                        ? 'bg-rose-600 text-white'
                        : req.priority === 'Urgent'
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-neutral-100 text-neutral-700'
                    }`}>
                      {req.priority}
                    </span>
                    <span className="font-mono text-xs font-semibold text-neutral-900">{req.id}</span>
                    <span className="text-xs text-neutral-400 font-mono">• {req.requestTimestamp}</span>
                  </div>

                  <h4 className="font-display font-bold text-lg text-[#111318]">{req.hospitalName}</h4>
                  
                  <div className="text-xs text-neutral-600 flex flex-wrap items-center gap-3">
                    <span>Department: <strong className="text-neutral-900">{req.department}</strong></span>
                    <span>•</span>
                    <span>Lead: {req.leadPhysician}</span>
                    <span>•</span>
                    <span className="font-mono text-[11px] text-neutral-500">Destination: {req.destinationColdVault}</span>
                  </div>
                </div>

                {/* Right: Quantity, Matching & Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-6 shrink-0">
                  {/* Units info */}
                  <div className="text-right sm:text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <span className="font-mono text-2xl font-bold text-[#111318]">{req.unitsRequested}</span>
                      <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-neutral-900 text-white">
                        {req.bloodGroup}
                      </span>
                    </div>
                    <div className="text-xs text-neutral-500 mt-0.5 font-sans">
                      {req.component}
                    </div>
                  </div>

                  {/* Status & Allocation Action */}
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-mono font-medium ${
                      req.status === 'Cross-Matched'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : req.status === 'Dispatched'
                        ? 'bg-neutral-100 text-neutral-700'
                        : req.status === 'Delivered'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-50 text-rose-700 border border-rose-200 font-semibold'
                    }`}>
                      {req.status}
                    </span>

                    {req.status === 'Pending Allocation' && (
                      <button
                        onClick={() => setSelectedRequest(req)}
                        className="px-4 py-2 rounded-xl bg-neutral-900 text-white font-medium text-xs hover:bg-neutral-800 transition-colors shadow-sm cursor-pointer"
                      >
                        Cross-Match & Allocate
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Allocation Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-neutral-200 max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <h3 className="font-display font-bold text-base text-[#111318]">Match & Allocate Blood Units</h3>
              <button 
                onClick={() => setSelectedRequest(null)} 
                aria-label="Close modal"
                className="text-neutral-400 hover:text-neutral-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 text-xs space-y-1 font-mono">
              <div className="font-bold text-neutral-900">{selectedRequest.hospitalName} ({selectedRequest.id})</div>
              <div className="text-neutral-600">Requirement: {selectedRequest.unitsRequested} Units of {selectedRequest.bloodGroup} {selectedRequest.component}</div>
              <div className="text-rose-600 font-semibold">Priority: {selectedRequest.priority}</div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-mono uppercase text-neutral-500 font-semibold block">
                Compatible Candidate Units Found in Vault Alpha
              </span>
              <div className="space-y-1.5 font-mono text-xs">
                <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between">
                  <span className="font-medium text-emerald-900">VF-RBC-9482-A (O-) • Passed Serology</span>
                  <span className="text-emerald-700 font-semibold">Matched</span>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between">
                  <span className="font-medium text-emerald-900">VF-RBC-9483-B (O-) • 3.8°C Calibrated</span>
                  <span className="text-emerald-700 font-semibold">Matched</span>
                </div>
              </div>
            </div>

            <div className="pt-3 flex items-center justify-end gap-2 border-t border-neutral-100">
              <button
                onClick={() => setSelectedRequest(null)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-neutral-600 hover:bg-neutral-100"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAllocate(selectedRequest)}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-neutral-900 text-white hover:bg-neutral-800 shadow-sm"
              >
                Authorize Cross-Match & Lock Units
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
