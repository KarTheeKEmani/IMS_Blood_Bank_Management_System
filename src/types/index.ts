export type BloodGroup = 'O-' | 'O+' | 'A-' | 'A+' | 'B-' | 'B+' | 'AB-' | 'AB+';

export type ComponentType = 
  | 'Packed Red Blood Cells' 
  | 'Platelet Concentrate' 
  | 'Fresh Frozen Plasma' 
  | 'Cryoprecipitate' 
  | 'Whole Blood';

export type UnitStatus = 'Available' | 'Reserved' | 'Dispatched' | 'Quarantined' | 'Testing';

export type RequestPriority = 'Emergency' | 'Urgent' | 'Routine';

export type RequestStatus = 
  | 'Pending Allocation' 
  | 'Cross-Matched' 
  | 'Dispatched' 
  | 'Delivered' 
  | 'Cancelled'
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Completed';

export type DonorEligibility = 'Eligible' | 'Deferred (Temporary)' | 'In Quarantine' | 'Cooldown Period';

export interface BloodUnit {
  id: string;
  bagRfid: string;
  bloodGroup: BloodGroup;
  component: ComponentType;
  volumeMl: number;
  collectionDate: string;
  expiryDate: string;
  daysRemaining: number;
  storageLocation: string; // e.g. "Cold Room 02 • Shelf 4B"
  storageTemp: number; // e.g. 3.8 °C
  serologyClearance: 'Passed' | 'Pending PCR' | 'In Screening';
  status: UnitStatus;
  allocatedHospital?: string;
  donorId: string;
}

export interface Donor {
  id: string;
  fullName: string;
  bloodGroup: BloodGroup;
  lastDonationDate: string;
  nextEligibleDate: string;
  eligibility: DonorEligibility;
  totalDonations: number;
  contactEmail: string;
  contactPhone: string;
  hemoglobinLevel: number; // g/dL e.g. 14.2
  city: string;
}

export interface HospitalRequest {
  id: string;
  hospitalName: string;
  department: string; // e.g., "Trauma ICU", "Cardiothoracic Surgery"
  bloodGroup: BloodGroup;
  component: ComponentType;
  unitsRequested: number;
  unitsAllocated: number;
  priority: RequestPriority;
  requestTimestamp: string;
  status: RequestStatus;
  leadPhysician: string;
  destinationColdVault: string;
}

export interface ColdChainTelemetry {
  deviceId: string;
  vaultName: string;
  zone: string;
  currentTemp: number;
  targetTempRange: string;
  status: 'Optimal' | 'Warning' | 'Critical';
  batteryPct: number;
  lastUpdated: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  actorRole: string;
  unitId?: string;
  notes: string;
}

export interface UserRole {
  name: string;
  role: 'Chief Medical Officer' | 'Blood Bank Supervisor' | 'Hospital Triage Director' | 'Clinical Logistician';
  facility: string;
}
