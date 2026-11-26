import { BloodUnit, Donor, HospitalRequest, ColdChainTelemetry, AuditLog } from '../types';
import { 
  INITIAL_BLOOD_UNITS, 
  INITIAL_DONORS, 
  INITIAL_REQUESTS, 
  INITIAL_COLD_CHAIN, 
  INITIAL_AUDIT_LOGS,
  BLOOD_GROUP_DISTRIBUTION 
} from '../data/mockData';

// State management layer with reactive listeners
class BloodBankService {
  private units: BloodUnit[] = [...INITIAL_BLOOD_UNITS];
  private donors: Donor[] = [...INITIAL_DONORS];
  private requests: HospitalRequest[] = [...INITIAL_REQUESTS];
  private coldChain: ColdChainTelemetry[] = [...INITIAL_COLD_CHAIN];
  private auditLogs: AuditLog[] = [...INITIAL_AUDIT_LOGS];
  private listeners: Set<() => void> = new Set();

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
    return BLOOD_GROUP_DISTRIBUTION;
  }

  getMetrics() {
    const totalUnits = this.units.length + 90; // aggregate with central vault count
    const availableUnits = this.units.filter(u => u.status === 'Available').length + 74;
    const reservedUnits = this.units.filter(u => u.status === 'Reserved').length + 12;
    const testingUnits = this.units.filter(u => u.status === 'Testing' || u.status === 'Quarantined').length + 4;
    const criticalExpiring = this.units.filter(u => u.daysRemaining <= 5).length + 3;
    const emergencyRequests = this.requests.filter(r => r.priority === 'Emergency').length;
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
    const unit = this.units.find(u => u.id === unitId);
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
      return true;
    }
    return false;
  }

  dispatchUnit(unitId: string): boolean {
    const unit = this.units.find(u => u.id === unitId);
    if (unit && (unit.status === 'Reserved' || unit.status === 'Available')) {
      unit.status = 'Dispatched';
      
      this.addAuditLog(
        'Unit Dispatched to Courier',
        'Cold-Chain Logistics',
        'Transport Specialist',
        `${unit.id} placed in rapid transit container DEV-TRANSIT-T4`
      );
      this.notify();
      return true;
    }
    return false;
  }

  allocateRequest(requestId: string): boolean {
    const req = this.requests.find(r => r.id === requestId);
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
    return newDonor;
  }

  private addAuditLog(action: string, actor: string, actorRole: string, notes: string) {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    this.auditLogs.unshift({
      id: `AUD-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: timeStr,
      action,
      actor,
      actorRole,
      notes
    });
  }
}

export const bloodBankService = new BloodBankService();
