import React, { useState } from 'react';
import { bloodBankService } from '../../services/bloodBankService';
import { BloodUnit, BloodGroup, ComponentType, UnitStatus } from '../../types';
import { Search, Filter, ShieldCheck, Thermometer, ArrowUpRight, Check, X, Box, Tag } from 'lucide-react';

export const InventoryView: React.FC = () => {
  const [units, setUnits] = useState<BloodUnit[]>(() => bloodBankService.getUnits());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup | 'ALL'>('ALL');
  const [selectedComponent, setSelectedComponent] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Modal states
  const [selectedUnitForAction, setSelectedUnitForAction] = useState<BloodUnit | null>(null);
  const [actionType, setActionType] = useState<'reserve' | 'dispatch' | null>(null);
  const [reserveHospital, setReserveHospital] = useState('Massachusetts General Hospital');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const bloodGroups: (BloodGroup | 'ALL')[] = ['ALL', 'O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
  const components = ['ALL', 'Packed Red Blood Cells', 'Platelet Concentrate', 'Fresh Frozen Plasma', 'Cryoprecipitate'];
  const statuses = ['ALL', 'Available', 'Reserved', 'Testing'];

  // Subscribe to service updates
  React.useEffect(() => {
    return bloodBankService.subscribe(() => {
      setUnits([...bloodBankService.getUnits()]);
    });
  }, []);

  const filteredUnits = units.filter((unit) => {
    const matchesSearch = 
      unit.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      unit.bagRfid.toLowerCase().includes(searchQuery.toLowerCase()) ||
      unit.storageLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (unit.allocatedHospital && unit.allocatedHospital.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesGroup = selectedGroup === 'ALL' || unit.bloodGroup === selectedGroup;
    const matchesComponent = selectedComponent === 'ALL' || unit.component === selectedComponent;
    const matchesStatus = selectedStatus === 'ALL' || unit.status === selectedStatus;

    return matchesSearch && matchesGroup && matchesComponent && matchesStatus;
  });

  const handleExecuteReserve = () => {
    if (!selectedUnitForAction) return;
    const success = bloodBankService.reserveUnit(selectedUnitForAction.id, reserveHospital);
    if (success) {
      setToastMessage(`Unit ${selectedUnitForAction.bagRfid} reserved for ${reserveHospital}`);
      setTimeout(() => setToastMessage(null), 3500);
    }
    setActionType(null);
    setSelectedUnitForAction(null);
  };

  const handleExecuteDispatch = () => {
    if (!selectedUnitForAction) return;
    const success = bloodBankService.dispatchUnit(selectedUnitForAction.id);
    if (success) {
      setToastMessage(`Unit ${selectedUnitForAction.bagRfid} dispatched to transport courier.`);
      setTimeout(() => setToastMessage(null), 3500);
    }
    setActionType(null);
    setSelectedUnitForAction(null);
  };

  return (
    <div className="space-y-6">
      {/* Toast feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0F1218] text-white px-5 py-3 rounded-2xl shadow-2xl border border-rose-500/40 flex items-center gap-3 animate-fade-in font-mono text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Filter & Search Controls */}
      <div className="p-6 rounded-3xl bg-white border border-neutral-200/80 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by RFID Tag, Unit ID, Vault, Hospital..."
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-neutral-200 bg-neutral-50/50 focus:bg-white focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 transition-all font-mono"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Component & Status Selectors */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedComponent}
              onChange={(e) => setSelectedComponent(e.target.value)}
              aria-label="Filter by Blood Component"
              className="px-3 py-2 text-xs rounded-xl border border-neutral-200 bg-white font-medium text-neutral-700 focus:outline-none focus:border-neutral-900"
            >
              <option value="ALL">All Components</option>
              {components.filter(c => c !== 'ALL').map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              aria-label="Filter by Unit Status"
              className="px-3 py-2 text-xs rounded-xl border border-neutral-200 bg-white font-medium text-neutral-700 focus:outline-none focus:border-neutral-900"
            >
              <option value="ALL">All Statuses</option>
              {statuses.filter(s => s !== 'ALL').map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Blood Group Quick Pill Selector */}
        <div className="pt-2 border-t border-neutral-100 flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider mr-2 shrink-0">
            Blood Group:
          </span>
          {bloodGroups.map((grp) => {
            const isSelected = selectedGroup === grp;
            return (
              <button
                key={grp}
                onClick={() => setSelectedGroup(grp)}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-neutral-900 text-white shadow-sm'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {grp}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Inventory Table */}
      <div className="rounded-3xl bg-white border border-neutral-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-neutral-900">
              Showing {filteredUnits.length} verified units
            </span>
          </div>
          <span className="text-[11px] font-mono text-neutral-400">Continuous ISO-15189 Calibrated</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200/70 bg-neutral-50/60 text-[11px] font-mono text-neutral-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">RFID / Bag ID</th>
                <th className="py-3.5 px-4">Group</th>
                <th className="py-3.5 px-4">Component</th>
                <th className="py-3.5 px-4">Volume</th>
                <th className="py-3.5 px-4">Storage Location</th>
                <th className="py-3.5 px-4">Temp</th>
                <th className="py-3.5 px-4">Shelf-Life</th>
                <th className="py-3.5 px-4">Serology</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs font-sans">
              {filteredUnits.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-neutral-400 font-mono text-xs">
                    No blood units match the active filters.
                  </td>
                </tr>
              ) : (
                filteredUnits.map((unit) => {
                  const isExpiringSoon = unit.daysRemaining <= 5;

                  return (
                    <tr key={unit.id} className="hover:bg-neutral-50/70 transition-colors group">
                      {/* RFID / Bag ID */}
                      <td className="py-3.5 px-5 font-mono">
                        <div className="font-semibold text-neutral-900 flex items-center gap-1.5">
                          <span>{unit.bagRfid}</span>
                        </div>
                        <div className="text-[10px] text-neutral-400">{unit.id} • Donor {unit.donorId}</div>
                      </td>

                      {/* Group */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2.5 py-1 rounded-md font-mono font-bold text-xs ${
                          unit.bloodGroup === 'O-' 
                            ? 'bg-rose-100 text-rose-700 border border-rose-200'
                            : 'bg-neutral-100 text-neutral-800'
                        }`}>
                          {unit.bloodGroup}
                        </span>
                      </td>

                      {/* Component */}
                      <td className="py-3.5 px-4 text-neutral-700 font-medium">
                        {unit.component}
                      </td>

                      {/* Volume */}
                      <td className="py-3.5 px-4 font-mono text-neutral-600">
                        {unit.volumeMl} mL
                      </td>

                      {/* Storage */}
                      <td className="py-3.5 px-4 text-neutral-600 font-mono text-[11px]">
                        {unit.storageLocation}
                      </td>

                      {/* Temp */}
                      <td className="py-3.5 px-4 font-mono text-emerald-600 font-semibold">
                        {unit.storageTemp}°C
                      </td>

                      {/* Expiry */}
                      <td className="py-3.5 px-4 font-mono">
                        <div className={isExpiringSoon ? 'text-rose-600 font-semibold' : 'text-neutral-700'}>
                          {unit.daysRemaining} days
                        </div>
                        <div className="text-[10px] text-neutral-400">{unit.expiryDate}</div>
                      </td>

                      {/* Serology */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-mono ${
                          unit.serologyClearance === 'Passed' 
                            ? 'text-emerald-700 font-medium' 
                            : 'text-amber-700 font-medium'
                        }`}>
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {unit.serologyClearance}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
                          unit.status === 'Available'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : unit.status === 'Reserved'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-neutral-100 text-neutral-600'
                        }`}>
                          {unit.status}
                          {unit.allocatedHospital && ` (${unit.allocatedHospital.split(' ')[0]})`}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {unit.status === 'Available' && (
                            <button
                              onClick={() => {
                                setSelectedUnitForAction(unit);
                                setActionType('reserve');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-neutral-900 text-white text-[11px] font-medium hover:bg-neutral-800 transition-colors cursor-pointer"
                            >
                              Reserve
                            </button>
                          )}
                          {unit.status === 'Reserved' && (
                            <button
                              onClick={() => {
                                setSelectedUnitForAction(unit);
                                setActionType('dispatch');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-medium hover:bg-rose-700 transition-colors cursor-pointer"
                            >
                              Dispatch
                            </button>
                          )}
                          {unit.status === 'Dispatched' && (
                            <span className="text-[11px] font-mono text-neutral-400">In Courier</span>
                          )}
                          {unit.status === 'Testing' && (
                            <span className="text-[11px] font-mono text-amber-600">PCR Lab</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reserve Action Modal */}
      {actionType === 'reserve' && selectedUnitForAction && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-neutral-200 max-w-md w-full p-6 shadow-2xl space-y-5 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <h3 className="font-display font-bold text-base text-[#111318]">Reserve Blood Unit</h3>
              <button 
                onClick={() => setActionType(null)} 
                aria-label="Close modal"
                className="text-neutral-400 hover:text-neutral-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-1 font-mono text-xs">
              <div className="text-neutral-900 font-bold">{selectedUnitForAction.bagRfid}</div>
              <div className="text-neutral-600">{selectedUnitForAction.bloodGroup} • {selectedUnitForAction.component}</div>
              <div className="text-neutral-500">Storage: {selectedUnitForAction.storageLocation}</div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-neutral-500 mb-1.5 font-semibold">
                Destination Hospital / ICU
              </label>
              <select
                value={reserveHospital}
                onChange={(e) => setReserveHospital(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-neutral-200 text-xs font-medium focus:outline-none focus:border-neutral-900"
              >
                <option value="Massachusetts General Hospital">Massachusetts General Hospital (Trauma ICU)</option>
                <option value="Boston Children’s Hospital">Boston Children’s Hospital (Pediatric Surgery)</option>
                <option value="Brigham and Women’s Hospital">Brigham and Women’s Hospital (Oncology)</option>
                <option value="Beth Israel Deaconess Medical Center">Beth Israel Deaconess Medical Center</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setActionType(null)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-neutral-600 hover:bg-neutral-100"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteReserve}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-neutral-900 text-white hover:bg-neutral-800 shadow-sm"
              >
                Confirm Allocation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dispatch Action Modal */}
      {actionType === 'dispatch' && selectedUnitForAction && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-neutral-200 max-w-md w-full p-6 shadow-2xl space-y-5 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <h3 className="font-display font-bold text-base text-[#111318]">Authorize Courier Dispatch</h3>
              <button 
                onClick={() => setActionType(null)} 
                aria-label="Close modal"
                className="text-neutral-400 hover:text-neutral-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-1 font-mono text-xs">
              <div className="text-rose-900 font-bold">{selectedUnitForAction.bagRfid} ({selectedUnitForAction.bloodGroup})</div>
              <div className="text-rose-700">Destination: {selectedUnitForAction.allocatedHospital}</div>
              <div className="text-rose-600">Transit Box: DEV-TRANSIT-T4 (Calibrated 4.1°C)</div>
            </div>

            <p className="text-xs text-neutral-500">
              Confirming dispatch will lock the unit record and activate GPS & temperature telemetry logger.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setActionType(null)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-neutral-600 hover:bg-neutral-100"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteDispatch}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 shadow-sm"
              >
                Dispatch to Courier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
