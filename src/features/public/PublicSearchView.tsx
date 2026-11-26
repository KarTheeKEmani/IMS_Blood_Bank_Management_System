import React, { useState, useEffect } from 'react';
import { bloodBankService } from '../../services/bloodBankService';
import { Search, MapPin, Phone, Heart, AlertCircle, Building2, Mail, Eye } from 'lucide-react';

const BLOOD_GROUPS = ['ALL', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
const INDIVIDUAL_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
const COMPONENTS = ['All Components', 'Packed Red Blood Cells', 'Platelet Concentrate', 'Fresh Frozen Plasma', 'Whole Blood'];

interface PublicUnitResult {
  id: string;
  bloodGroup: string;
  component: string;
  status: string;
  expiryDate: string;
  facility: string;
  address: string;
  contact: string;
  location: string;
}

interface PublicFacility {
  id: number | string;
  name: string;
  address: string;
  phone: string;
  email: string;
}

export const PublicSearchView: React.FC = () => {
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [selectedComponent, setSelectedComponent] = useState<string>('All Components');
  const [searchCity, setSearchCity] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchResults, setSearchResults] = useState<PublicUnitResult[]>([]);
  const [compatibleGroups, setCompatibleGroups] = useState<string[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [allGroupCounts, setAllGroupCounts] = useState<Record<string, number>>({});
  const [facilities, setFacilities] = useState<PublicFacility[]>([]);

  const performSearch = async () => {
    setIsLoading(true);
    try {
      const data = await bloodBankService.searchPublicBlood({
        bloodGroup: selectedGroup,
        component: selectedComponent,
        city: searchCity
      });

      if (data && data.success) {
        setSearchResults(data.units || []);
        setCompatibleGroups(data.query?.compatibleGroups || []);
        setTotalCount(data.totalAvailableUnits || 0);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Load global read-only availability snapshot and hospital directory once
    bloodBankService.searchPublicBlood({ bloodGroup: 'ALL' }).then((data) => {
      if (data && data.success && data.countsByGroup) {
        setAllGroupCounts(data.countsByGroup);
      }
    });
    bloodBankService.getPublicFacilities().then((list) => {
      setFacilities(list);
    });
  }, []);

  useEffect(() => {
    performSearch();
  }, [selectedGroup, selectedComponent]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch();
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-[#0F1218] to-[#1A1F2C] text-white shadow-sm border border-neutral-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-rose-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono mb-4">
            <Eye className="w-3.5 h-3.5" />
            <span>Public Citizen Portal • Read-Only Database Lookup</span>
          </div>
          <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight">
            Search Regional Blood & Component Reserves
          </h2>
          <p className="text-neutral-400 text-sm mt-2 leading-relaxed">
            View live blood availability across regional hospitals and accredited cold-chain vaults. This portal is read-only for citizens and patients.
          </p>
        </div>
      </div>

      {/* Live Read-Only Regional Blood Stock Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {INDIVIDUAL_GROUPS.map((bg) => {
          const count = allGroupCounts[bg] || 0;
          const isSelected = selectedGroup === bg;
          return (
            <button
              key={bg}
              type="button"
              onClick={() => setSelectedGroup(bg)}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-600/20'
                  : 'bg-white border-neutral-200/90 hover:border-rose-300 text-neutral-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold">{bg}</span>
                <span className={`w-2 h-2 rounded-full ${count > 0 ? (isSelected ? 'bg-white' : 'bg-emerald-500') : 'bg-neutral-300'}`} />
              </div>
              <div className={`mt-1.5 text-lg font-display font-bold leading-none ${isSelected ? 'text-white' : 'text-neutral-900'}`}>
                {count}
              </div>
              <div className={`text-[10px] font-mono mt-0.5 ${isSelected ? 'text-rose-100' : 'text-neutral-400'}`}>
                {count === 1 ? 'unit ready' : 'units ready'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Search Filters Card */}
      <div className="p-6 rounded-3xl bg-white border border-neutral-200/90 shadow-sm space-y-6">
        <div>
          <label className="block text-xs font-mono uppercase text-neutral-500 font-semibold mb-3">
            Select Required Blood Group
          </label>
          <div className="flex flex-wrap gap-2">
            {BLOOD_GROUPS.map((bg) => (
              <button
                key={bg}
                type="button"
                onClick={() => setSelectedGroup(bg)}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                  selectedGroup === bg
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20 scale-105'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {bg}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2">
          {/* Component Type Dropdown */}
          <div className="md:col-span-5">
            <label className="block text-xs font-mono uppercase text-neutral-500 font-semibold mb-1.5">
              Blood Component
            </label>
            <select
              value={selectedComponent}
              onChange={(e) => setSelectedComponent(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm bg-white focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 font-sans"
            >
              {COMPONENTS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Hospital / City Input */}
          <div className="md:col-span-5">
            <label className="block text-xs font-mono uppercase text-neutral-500 font-semibold mb-1.5">
              Filter by Hospital or City
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="e.g. Boston, Mass General, Cambridge..."
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"
              />
            </div>
          </div>

          {/* Search Button */}
          <div className="md:col-span-2 flex items-end">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 rounded-xl bg-[#111318] text-white text-sm font-medium hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-75"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
          </div>
        </form>

        {/* Compatibility Info Alert */}
        {selectedGroup !== 'ALL' && compatibleGroups.length > 0 && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-start gap-3 text-xs text-rose-900">
            <Heart className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Transfusion Compatibility Guide: </span>
              Patients with blood group <span className="font-mono font-bold text-rose-700">{selectedGroup}</span> can safely receive red blood cells from:
              <span className="ml-1.5 font-mono font-bold text-rose-800">
                {compatibleGroups.join(', ')}
              </span>. Matching donor units below include all safe compatible reserves.
            </div>
          </div>
        )}
      </div>

      {/* Search Results Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div>
            <h3 className="font-display text-base font-bold text-[#111318]">Available Reserve Units</h3>
            <p className="text-xs text-neutral-500">Live verified blood units ready for emergency allocation</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono text-xs font-semibold">
            {totalCount} Units Available
          </span>
        </div>

        {isLoading ? (
          <div className="py-16 text-center">
            <div className="w-8 h-8 border-3 border-neutral-300 border-t-rose-600 rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-xs text-neutral-500 font-mono">Querying database reserves...</p>
          </div>
        ) : searchResults.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-white border border-neutral-200/90 shadow-sm">
            <AlertCircle className="w-10 h-10 text-neutral-400 mx-auto mb-3" />
            <h4 className="font-display text-base font-semibold text-neutral-900">No matching units found</h4>
            <p className="text-xs text-neutral-500 mt-1 max-w-md mx-auto">
              No available blood units currently match your specific filters. Try expanding your search to all components or compatible blood groups.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {searchResults.map((unit) => (
              <div
                key={unit.id}
                className="p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-10 h-10 rounded-xl bg-rose-600 text-white font-mono font-bold text-base flex items-center justify-center shadow-sm">
                        {unit.bloodGroup}
                      </span>
                      <div>
                        <div className="text-xs font-semibold text-neutral-900">{unit.component}</div>
                        <span className="font-mono text-[10px] text-neutral-400">{unit.id}</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-100 text-emerald-800">
                      Verified
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-neutral-100 space-y-1.5 text-xs text-neutral-600">
                    <div className="flex items-center gap-1.5 font-medium text-neutral-900">
                      <Building2 className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{unit.facility}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-neutral-500 text-[11px]">
                      <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                      <span className="truncate">{unit.address}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 pt-1">
                      <span>Vault: {unit.location}</span>
                      <span>Expires: {unit.expiryDate}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                  <a
                    href={`tel:${unit.contact}`}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-neutral-900 text-white text-[11px] font-medium hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3 h-3 text-emerald-400" />
                    <span>Call Facility ({unit.contact})</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Regional Facilities Directory (Read-Only) */}
      {facilities.length > 0 && (
        <div className="space-y-4">
          <div className="px-1">
            <h3 className="font-display text-base font-bold text-[#111318]">Accredited Hospitals & Blood Banks</h3>
            <p className="text-xs text-neutral-500">Verified regional facilities connected to the public lookup network</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {facilities.map((facility) => (
              <div
                key={facility.id}
                className="p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-sm space-y-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-neutral-100 text-neutral-700 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-neutral-900 truncate">{facility.name}</div>
                    <div className="text-[11px] text-neutral-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 shrink-0 text-neutral-400" />
                      <span className="truncate">{facility.address}</span>
                    </div>
                  </div>
                </div>
                <div className="pt-2 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-600">
                  {facility.phone && (
                    <a href={`tel:${facility.phone}`} className="inline-flex items-center gap-1 hover:text-rose-600 font-mono">
                      <Phone className="w-3 h-3 text-emerald-600" />
                      <span>{facility.phone}</span>
                    </a>
                  )}
                  {facility.email && (
                    <span className="inline-flex items-center gap-1 text-neutral-400 truncate">
                      <Mail className="w-3 h-3 shrink-0" />
                      <span className="truncate">{facility.email}</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Emergency Contact & Triage Callout */}
      <div className="p-6 rounded-3xl bg-neutral-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-display text-base font-bold">Need Immediate Trauma or Emergency Blood Supply?</h4>
          <p className="text-xs text-neutral-400 mt-0.5">
            Regional Trauma Dispatch operates 24/7 priority courier dispatches for critical patient care.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="tel:+16175550155"
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Emergency Hotline: (617) 555-0155</span>
          </a>
        </div>
      </div>
    </div>
  );
};
