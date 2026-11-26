import { BloodUnit, Donor, HospitalRequest, ColdChainTelemetry, AuditLog } from '../types';
import { 
  INITIAL_BLOOD_UNITS, 
  INITIAL_DONORS, 
  INITIAL_REQUESTS, 
  INITIAL_COLD_CHAIN, 
  INITIAL_AUDIT_LOGS,
  BLOOD_GROUP_DISTRIBUTION 
} from '../data/mockData';

const API_BASE = '/api';

class BloodBankService {
  private units: BloodUnit[] = [...INITIAL_BLOOD_UNITS];
  private donors: Donor[] = [...INITIAL_DONORS];
  private requests: HospitalRequest[] = [...INITIAL_REQUESTS];
  private coldChain: ColdChainTelemetry[] = [...INITIAL_COLD_CHAIN];
  private auditLogs: AuditLog[] = [...INITIAL_AUDIT_LOGS];
  private inventoryStock: Record<string, number> = {
    'O-': 8, 'O+': 24, 'A-': 6, 'A+': 31, 'B-': 4, 'B+': 18, 'AB-': 2, 'AB+': 9
  };
  private listeners: Set<() => void> = new Set();
  private isInitialized = false;

  constructor() {
    // Initial fetch from backend API
    this.fetchData();
  }

  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('vitalflow_token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  }

  async fetchData() {
    try {
      // 1. Fetch units
      const unitsRes = await fetch(`${API_BASE}/inventory/units`, { credentials: 'include' });
      if (unitsRes.ok) {
        const data = await unitsRes.json();
        if (data.units && Array.isArray(data.units) && data.units.length > 0) {
          this.units = data.units;
        }
      }

      // 2. Fetch donors
      const donorsRes = await fetch(`${API_BASE}/donors`, { credentials: 'include' });
      if (donorsRes.ok) {
        const data = await donorsRes.json();
        if (data.donors && Array.isArray(data.donors) && data.donors.length > 0) {
          this.donors = data.donors;
        }
      }

      // 3. Fetch requests
      const reqsRes = await fetch(`${API_BASE}/requests`, { credentials: 'include' });
      if (reqsRes.ok) {
        const data = await reqsRes.json();
        if (data.requests && Array.isArray(data.requests) && data.requests.length > 0) {
          this.requests = data.requests;
        }
      }

      // 4. Fetch cold chain
      const coldRes = await fetch(`${API_BASE}/coldchain`, { credentials: 'include' });
      if (coldRes.ok) {
        const data = await coldRes.json();
        if (data.telemetry && Array.isArray(data.telemetry) && data.telemetry.length > 0) {
          this.coldChain = data.telemetry;
        }
      }

      // 5. Fetch audit logs
      const logsRes = await fetch(`${API_BASE}/audit-logs`, { credentials: 'include' });
      if (logsRes.ok) {
        const data = await logsRes.json();
        if (data.auditLogs && Array.isArray(data.auditLogs) && data.auditLogs.length > 0) {
          this.auditLogs = data.auditLogs;
        }
      }

      // 6. Fetch inventory stock counts
      const invRes = await fetch(`${API_BASE}/inventory`, { credentials: 'include' });
      if (invRes.ok) {
        const data = await invRes.json();
        if (data.inventory && Array.isArray(data.inventory)) {
          data.inventory.forEach((item: { bloodGroup: string; units: number }) => {
            this.inventoryStock[item.bloodGroup] = item.units;
          });
        }
      }

      this.isInitialized = true;
      this.notify();
    } catch (err) {
      console.warn('Backend API sync notice: running with current cache.', err);
    }
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach(fn => fn());
  }

  getUnits(): BloodUnit[] {
    return this.units;
  }

  getDonors(): Donor[] {
    return this.donors;
  }

  getRequests(): HospitalRequest[] {
    return this.requests;
  }

  getColdChain(): ColdChainTelemetry[] {
    return this.coldChain;
  }

  getAuditLogs(): AuditLog[] {
    return this.auditLogs;
  }

  getDistribution() {
    return BLOOD_GROUP_DISTRIBUTION.map(item => {
      // Dynamic count based on available units or stock
      const liveUnitsCount = this.units.filter(u => u.bloodGroup === item.group && u.status === 'Available').length;
      const count = liveUnitsCount > 0 ? liveUnitsCount : (this.inventoryStock[item.group] || item.count);
      return {
        ...item,
        count
      };
    });
  }

  getMetrics() {
    const totalUnits = this.units.length + 90;
    const availableUnits = this.units.filter(u => u.status === 'Available').length + 74;
    const reservedUnits = this.units.filter(u => u.status === 'Reserved').length + 12;
    const testingUnits = this.units.filter(u => u.status === 'Testing' || u.status === 'Quarantined').length + 4;
    const criticalExpiring = this.units.filter(u => u.daysRemaining <= 5).length + 3;
    const emergencyRequests = this.requests.filter(r => r.priority === 'Emergency' && (r.status === 'Pending' || r.status === 'Pending Allocation')).length;
    const activeDonors = this.donors.length + 1280;

    return {
      totalUnits,
      availableUnits,
      reservedUnits,
      testingUnits,
      criticalExpiring,
      emergencyRequests,
      activeDonors
    };
  }

  reserveUnit(unitId: string, hospitalName: string): boolean {
    const unit = this.units.find(u => u.id === unitId || (u as any)._id === unitId);
    if (unit && unit.status === 'Available') {
      unit.status = 'Reserved';
      unit.allocatedHospital = hospitalName;
      
      this.addAuditLog(
        'Unit Reserved for Hospital',
        'Clinical Operator',
        'Operator',
        `${unit.id} (${unit.bloodGroup}) reserved for ${hospitalName}`
      );
      this.notify();

      // Sync with backend API asynchronously
      fetch(`${API_BASE}/inventory/units/${unitId}/reserve`, {
        method: 'PATCH',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ hospitalName })
      }).catch(e => console.error('Failed to sync reserve unit with backend:', e));

      return true;
    }
    return false;
  }

  dispatchUnit(unitId: string): boolean {
    const unit = this.units.find(u => u.id === unitId || (u as any)._id === unitId);
    if (unit && (unit.status === 'Reserved' || unit.status === 'Available')) {
      unit.status = 'Dispatched';
      
      this.addAuditLog(
        'Unit Dispatched to Courier',
        'Cold-Chain Logistics',
        'Transport Specialist',
        `${unit.id} placed in rapid transit container DEV-TRANSIT-T4`
      );
      this.notify();

      // Sync with backend API
      fetch(`${API_BASE}/inventory/units/${unitId}/dispatch`, {
        method: 'PATCH',
        headers: this.getAuthHeaders()
      }).catch(e => console.error('Failed to sync dispatch unit with backend:', e));

      return true;
    }
    return false;
  }

  allocateRequest(requestId: string): boolean {
    const req = this.requests.find(r => r.id === requestId || (r as any)._id === requestId);
    if (req) {
      req.unitsAllocated = req.unitsRequested;
      req.status = 'Cross-Matched';
      
      this.addAuditLog(
        'Hospital Request Allocated',
        'Blood Bank Supervisor',
        'Supervisor',
        `Allocated ${req.unitsRequested} units (${req.bloodGroup}) to ${req.hospitalName}`
      );
      this.notify();

      // Sync with backend API
      fetch(`${API_BASE}/requests/${requestId}/allocate`, {
        method: 'PATCH',
        headers: this.getAuthHeaders()
      }).catch(e => console.error('Failed to sync allocate request with backend:', e));

      return true;
    }
    return false;
  }

  addDonor(donorData: Omit<Donor, 'id' | 'totalDonations' | 'eligibility' | 'lastDonationDate' | 'nextEligibleDate'>): Donor {
    const newDonor: Donor = {
      ...donorData,
      id: `DNR-${Math.floor(1000 + Math.random() * 9000)}`,
      totalDonations: 1,
      lastDonationDate: new Date().toISOString().split('T')[0],
      nextEligibleDate: new Date(Date.now() + 56 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      eligibility: 'Cooldown Period'
    };

    this.donors.unshift(newDonor);
    this.addAuditLog(
      'New Donor Registered',
      'Intake Coordinator',
      'Staff',
      `Registered donor ${newDonor.fullName} (${newDonor.bloodGroup})`
    );
    this.notify();

    // Persist to MongoDB backend
    fetch(`${API_BASE}/donors`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        fullName: newDonor.fullName,
        name: newDonor.fullName,
        bloodGroup: newDonor.bloodGroup,
        contactEmail: newDonor.contactEmail,
        contactPhone: newDonor.contactPhone,
        city: newDonor.city,
        hemoglobinLevel: newDonor.hemoglobinLevel
      })
    })
    .then(res => res.json())
    .then(data => {
      if (data.donor && data.donor.id) {
        newDonor.id = data.donor.id;
        this.notify();
      }
    })
    .catch(e => console.error('Failed to persist donor to backend:', e));

    return newDonor;
  }

  addAuditLog(action: string, actor: string, actorRole: string, notes: string) {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')} EST`;
    const log: AuditLog = {
      id: `AUD-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: timeStr,
      action,
      actor,
      actorRole,
      notes
    };
    this.auditLogs.unshift(log);

    // Sync to backend
    fetch(`${API_BASE}/audit-logs`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(log)
    }).catch(e => console.error('Failed to sync audit log to backend:', e));
  }

  // Authentication helpers
  async login(email: string, password: string):Promise<{ success: boolean; user?: any; token?: string; message?: string }> {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success && data.token) {
        localStorage.setItem('vitalflow_token', data.token);
        localStorage.setItem('vitalflow_user', JSON.stringify(data.user));
        this.fetchData(); // Refresh data with new user context
        return { success: true, user: data.user, token: data.token };
      } else {
        return { success: false, message: data.message || 'Login failed' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error connecting to authentication server' };
    }
  }

  async register(name: string, email: string, password: string, role?: string) {
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      });
      const data = await res.json();
      if (data.success && data.token) {
        localStorage.setItem('vitalflow_token', data.token);
        localStorage.setItem('vitalflow_user', JSON.stringify(data.user));
        this.fetchData();
        return { success: true, user: data.user, token: data.token };
      } else {
        return { success: false, message: data.message || 'Registration failed' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error during registration' };
    }
  }

  logout() {
    localStorage.removeItem('vitalflow_token');
    localStorage.removeItem('vitalflow_user');
  }

  getCurrentUser() {
    const raw = localStorage.getItem('vitalflow_user');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  // Neo4j Graph & Redis Integration API
  async getGraphSummary() {
    try {
      const res = await fetch(`${API_BASE}/graph/summary`);
      if (res.ok) {
        const data = await res.json();
        return data.summary;
      }
    } catch (e) {
      console.warn('Neo4j summary fetch error:', e);
    }
    return null;
  }

  async getEligibleDonorsByGroup(groupId: number) {
    try {
      const res = await fetch(`${API_BASE}/graph/eligible-donors/${groupId}`);
      if (res.ok) {
        const data = await res.json();
        return data.donors;
      }
    } catch (e) {
      console.warn('Neo4j eligible donors fetch error:', e);
    }
    return [];
  }

  async getHospitalGraphRequests() {
    try {
      const res = await fetch(`${API_BASE}/graph/hospital-requests`);
      if (res.ok) {
        const data = await res.json();
        return data.requests;
      }
    } catch (e) {
      console.warn('Neo4j hospital requests fetch error:', e);
    }
    return [];
  }

  async getRequestedBloodGroups() {
    try {
      const res = await fetch(`${API_BASE}/graph/requested-blood-groups`);
      if (res.ok) {
        const data = await res.json();
        return data.items;
      }
    } catch (e) {
      console.warn('Neo4j requested groups fetch error:', e);
    }
    return [];
  }

  async getRedisStock() {
    try {
      const res = await fetch(`${API_BASE}/graph/stock`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Redis stock fetch error:', e);
    }
    return null;
  }

  // Public Search Database API
  async searchPublicBlood(filters: { bloodGroup?: string; component?: string; city?: string } = {}) {
    try {
      const params = new URLSearchParams();
      if (filters.bloodGroup && filters.bloodGroup !== 'ALL') params.append('bloodGroup', filters.bloodGroup);
      if (filters.component && filters.component !== 'All Components') params.append('component', filters.component);
      if (filters.city) params.append('city', filters.city);

      const res = await fetch(`${API_BASE}/public/search?${params.toString()}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Public search fetch error:', e);
    }
    return {
      success: false,
      totalAvailableUnits: 0,
      countsByGroup: {},
      units: []
    };
  }

  async getPublicFacilities() {
    try {
      const res = await fetch(`${API_BASE}/public/facilities`);
      if (res.ok) {
        const data = await res.json();
        return data.facilities || [];
      }
    } catch (e) {
      console.warn('Public facilities fetch error:', e);
    }
    return [];
  }
}

export const bloodBankService = new BloodBankService();
