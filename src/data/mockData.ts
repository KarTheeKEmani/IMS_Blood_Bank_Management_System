import { BloodUnit, Donor, HospitalRequest, ColdChainTelemetry, AuditLog } from '../types';

export const INITIAL_BLOOD_UNITS: BloodUnit[] = [
  {
    id: 'UNT-9482',
    bagRfid: 'VF-RBC-9482-A',
    bloodGroup: 'O-',
    component: 'Packed Red Blood Cells',
    volumeMl: 450,
    collectionDate: '2026-09-28',
    expiryDate: '2026-11-09',
    daysRemaining: 35,
    storageLocation: 'Vault Alpha • Shelf 1A',
    storageTemp: 3.6,
    serologyClearance: 'Passed',
    status: 'Available',
    donorId: 'DNR-1049'
  },
  {
    id: 'UNT-9483',
    bagRfid: 'VF-RBC-9483-B',
    bloodGroup: 'O-',
    component: 'Packed Red Blood Cells',
    volumeMl: 450,
    collectionDate: '2026-10-01',
    expiryDate: '2026-11-12',
    daysRemaining: 38,
    storageLocation: 'Vault Alpha • Shelf 1A',
    storageTemp: 3.8,
    serologyClearance: 'Passed',
    status: 'Reserved',
    allocatedHospital: 'St. Jude Trauma Center',
    donorId: 'DNR-1052'
  },
  {
    id: 'UNT-9484',
    bagRfid: 'VF-PLT-9484-C',
    bloodGroup: 'O-',
    component: 'Platelet Concentrate',
    volumeMl: 300,
    collectionDate: '2026-10-03',
    expiryDate: '2026-10-08',
    daysRemaining: 3,
    storageLocation: 'Agitator Unit 01 • Bay 3',
    storageTemp: 22.1,
    serologyClearance: 'Passed',
    status: 'Available',
    donorId: 'DNR-1058'
  },
  {
    id: 'UNT-9485',
    bagRfid: 'VF-FFP-9485-D',
    bloodGroup: 'O+',
    component: 'Fresh Frozen Plasma',
    volumeMl: 250,
    collectionDate: '2026-09-15',
    expiryDate: '2027-09-15',
    daysRemaining: 345,
    storageLocation: 'Deep Freeze -30C • Rack 2',
    storageTemp: -26.4,
    serologyClearance: 'Passed',
    status: 'Available',
    donorId: 'DNR-1011'
  },
  {
    id: 'UNT-9486',
    bagRfid: 'VF-RBC-9486-E',
    bloodGroup: 'O+',
    component: 'Packed Red Blood Cells',
    volumeMl: 450,
    collectionDate: '2026-09-30',
    expiryDate: '2026-11-11',
    daysRemaining: 37,
    storageLocation: 'Vault Alpha • Shelf 2B',
    storageTemp: 3.5,
    serologyClearance: 'Passed',
    status: 'Available',
    donorId: 'DNR-1015'
  },
  {
    id: 'UNT-9487',
    bagRfid: 'VF-RBC-9487-F',
    bloodGroup: 'A+',
    component: 'Packed Red Blood Cells',
    volumeMl: 450,
    collectionDate: '2026-10-02',
    expiryDate: '2026-11-13',
    daysRemaining: 39,
    storageLocation: 'Vault Alpha • Shelf 3A',
    storageTemp: 3.7,
    serologyClearance: 'Passed',
    status: 'Available',
    donorId: 'DNR-1022'
  },
  {
    id: 'UNT-9488',
    bagRfid: 'VF-PLT-9488-G',
    bloodGroup: 'A-',
    component: 'Platelet Concentrate',
    volumeMl: 280,
    collectionDate: '2026-10-04',
    expiryDate: '2026-10-09',
    daysRemaining: 4,
    storageLocation: 'Agitator Unit 01 • Bay 1',
    storageTemp: 21.9,
    serologyClearance: 'Passed',
    status: 'Available',
    donorId: 'DNR-1033'
  },
  {
    id: 'UNT-9489',
    bagRfid: 'VF-CRYO-9489-H',
    bloodGroup: 'B+',
    component: 'Cryoprecipitate',
    volumeMl: 150,
    collectionDate: '2026-08-20',
    expiryDate: '2027-08-20',
    daysRemaining: 319,
    storageLocation: 'Deep Freeze -30C • Rack 1',
    storageTemp: -28.1,
    serologyClearance: 'Passed',
    status: 'Available',
    donorId: 'DNR-1040'
  },
  {
    id: 'UNT-9490',
    bagRfid: 'VF-RBC-9490-I',
    bloodGroup: 'B-',
    component: 'Packed Red Blood Cells',
    volumeMl: 450,
    collectionDate: '2026-09-22',
    expiryDate: '2026-11-03',
    daysRemaining: 29,
    storageLocation: 'Vault Beta • Shelf 1A',
    storageTemp: 3.9,
    serologyClearance: 'Passed',
    status: 'Reserved',
    allocatedHospital: 'Metropolitan General Hospital',
    donorId: 'DNR-1065'
  },
  {
    id: 'UNT-9491',
    bagRfid: 'VF-RBC-9491-J',
    bloodGroup: 'AB-',
    component: 'Packed Red Blood Cells',
    volumeMl: 450,
    collectionDate: '2026-09-18',
    expiryDate: '2026-10-30',
    daysRemaining: 25,
    storageLocation: 'Vault Beta • Shelf 4C',
    storageTemp: 3.6,
    serologyClearance: 'Passed',
    status: 'Available',
    donorId: 'DNR-1071'
  },
  {
    id: 'UNT-9492',
    bagRfid: 'VF-FFP-9492-K',
    bloodGroup: 'AB+',
    component: 'Fresh Frozen Plasma',
    volumeMl: 300,
    collectionDate: '2026-09-10',
    expiryDate: '2027-09-10',
    daysRemaining: 340,
    storageLocation: 'Deep Freeze -30C • Rack 3',
    storageTemp: -27.0,
    serologyClearance: 'Passed',
    status: 'Available',
    donorId: 'DNR-1080'
  },
  {
    id: 'UNT-9493',
    bagRfid: 'VF-RBC-9493-L',
    bloodGroup: 'A+',
    component: 'Packed Red Blood Cells',
    volumeMl: 450,
    collectionDate: '2026-10-04',
    expiryDate: '2026-11-15',
    daysRemaining: 41,
    storageLocation: 'Vault Alpha • Shelf 3C',
    storageTemp: 3.4,
    serologyClearance: 'Pending PCR',
    status: 'Testing',
    donorId: 'DNR-1092'
  }
];

export const INITIAL_DONORS: Donor[] = [
  {
    id: 'DNR-1049',
    fullName: 'Elena Rostova',
    bloodGroup: 'O-',
    lastDonationDate: '2026-09-28',
    nextEligibleDate: '2026-11-23',
    eligibility: 'Cooldown Period',
    totalDonations: 14,
    contactEmail: 'e.rostova@biocore.org',
    contactPhone: '+1 (555) 392-1084',
    hemoglobinLevel: 14.6,
    city: 'Boston, MA'
  },
  {
    id: 'DNR-1052',
    fullName: 'Marcus Vance',
    bloodGroup: 'O-',
    lastDonationDate: '2026-10-01',
    nextEligibleDate: '2026-11-26',
    eligibility: 'Cooldown Period',
    totalDonations: 8,
    contactEmail: 'marcus.vance@zenith.io',
    contactPhone: '+1 (555) 481-9021',
    hemoglobinLevel: 15.2,
    city: 'Cambridge, MA'
  },
  {
    id: 'DNR-1015',
    fullName: 'Dr. Sarah Chen',
    bloodGroup: 'O+',
    lastDonationDate: '2026-06-12',
    nextEligibleDate: '2026-08-07',
    eligibility: 'Eligible',
    totalDonations: 22,
    contactEmail: 'sarah.chen@mgh.harvard.edu',
    contactPhone: '+1 (555) 772-3341',
    hemoglobinLevel: 13.8,
    city: 'Boston, MA'
  },
  {
    id: 'DNR-1022',
    fullName: 'Julian Thorne',
    bloodGroup: 'A+',
    lastDonationDate: '2026-05-18',
    nextEligibleDate: '2026-07-13',
    eligibility: 'Eligible',
    totalDonations: 11,
    contactEmail: 'j.thorne@apexbiotech.com',
    contactPhone: '+1 (555) 902-7712',
    hemoglobinLevel: 14.9,
    city: 'Brookline, MA'
  },
  {
    id: 'DNR-1033',
    fullName: 'Aria Montgomery',
    bloodGroup: 'A-',
    lastDonationDate: '2026-10-04',
    nextEligibleDate: '2026-11-29',
    eligibility: 'Cooldown Period',
    totalDonations: 6,
    contactEmail: 'aria.m@synthex.med',
    contactPhone: '+1 (555) 612-4099',
    hemoglobinLevel: 13.4,
    city: 'Newton, MA'
  },
  {
    id: 'DNR-1065',
    fullName: 'David K. O’Connor',
    bloodGroup: 'B-',
    lastDonationDate: '2026-07-02',
    nextEligibleDate: '2026-08-27',
    eligibility: 'Eligible',
    totalDonations: 19,
    contactEmail: 'david.oc@medlink.org',
    contactPhone: '+1 (555) 831-2940',
    hemoglobinLevel: 15.8,
    city: 'Somerville, MA'
  },
  {
    id: 'DNR-1071',
    fullName: 'Kavita Patel',
    bloodGroup: 'AB-',
    lastDonationDate: '2026-04-10',
    nextEligibleDate: '2026-06-05',
    eligibility: 'Eligible',
    totalDonations: 9,
    contactEmail: 'kavita.patel@genomex.com',
    contactPhone: '+1 (555) 304-9912',
    hemoglobinLevel: 14.1,
    city: 'Boston, MA'
  }
];

export const INITIAL_REQUESTS: HospitalRequest[] = [
  {
    id: 'REQ-7821',
    hospitalName: 'Massachusetts General Hospital',
    department: 'Level 1 Trauma ICU',
    bloodGroup: 'O-',
    component: 'Packed Red Blood Cells',
    unitsRequested: 4,
    unitsAllocated: 3,
    priority: 'Emergency',
    requestTimestamp: '10 mins ago',
    status: 'Pending Allocation',
    leadPhysician: 'Dr. Katherine Bell',
    destinationColdVault: 'Trauma Bay 04 Refrigerator'
  },
  {
    id: 'REQ-7820',
    hospitalName: 'Boston Children’s Hospital',
    department: 'Pediatric Cardiac Surgery',
    bloodGroup: 'O-',
    component: 'Platelet Concentrate',
    unitsRequested: 2,
    unitsAllocated: 2,
    priority: 'Emergency',
    requestTimestamp: '32 mins ago',
    status: 'Cross-Matched',
    leadPhysician: 'Dr. Aris Thorne',
    destinationColdVault: 'OR Suite 6 Cold Box'
  },
  {
    id: 'REQ-7819',
    hospitalName: 'Brigham and Women’s Hospital',
    department: 'Hematology Oncology',
    bloodGroup: 'A+',
    component: 'Platelet Concentrate',
    unitsRequested: 5,
    unitsAllocated: 5,
    priority: 'Urgent',
    requestTimestamp: '1 hr ago',
    status: 'Dispatched',
    leadPhysician: 'Dr. Linnea Lindqvist',
    destinationColdVault: 'Oncology Floor 8 Vault'
  },
  {
    id: 'REQ-7818',
    hospitalName: 'Beth Israel Deaconess Medical Center',
    department: 'Vascular Surgery',
    bloodGroup: 'B+',
    component: 'Fresh Frozen Plasma',
    unitsRequested: 3,
    unitsAllocated: 3,
    priority: 'Routine',
    requestTimestamp: '2.5 hrs ago',
    status: 'Delivered',
    leadPhysician: 'Dr. Henry Ward',
    destinationColdVault: 'Main Surgical Blood Vault'
  }
];

export const INITIAL_COLD_CHAIN: ColdChainTelemetry[] = [
  {
    deviceId: 'DEV-VAULT-A1',
    vaultName: 'Alpha Vault (RBC Storage)',
    zone: 'Zone 1 - Main Facility',
    currentTemp: 3.7,
    targetTempRange: '2.0°C – 6.0°C',
    status: 'Optimal',
    batteryPct: 98,
    lastUpdated: '12s ago'
  },
  {
    deviceId: 'DEV-AGITATOR-P1',
    vaultName: 'Platelet Agitator Station',
    zone: 'Zone 2 - Apheresis Room',
    currentTemp: 22.0,
    targetTempRange: '20.0°C – 24.0°C',
    status: 'Optimal',
    batteryPct: 100,
    lastUpdated: '8s ago'
  },
  {
    deviceId: 'DEV-FREEZE-F1',
    vaultName: 'Ultra-Low Plasma Freezer',
    zone: 'Zone 3 - Deep Storage',
    currentTemp: -27.4,
    targetTempRange: '-30.0°C – -18.0°C',
    status: 'Optimal',
    batteryPct: 94,
    lastUpdated: '15s ago'
  },
  {
    deviceId: 'DEV-TRANSIT-T4',
    vaultName: 'Rapid Courier Transport Unit 04',
    zone: 'In-Transit to Mass General',
    currentTemp: 4.1,
    targetTempRange: '1.0°C – 10.0°C',
    status: 'Optimal',
    batteryPct: 87,
    lastUpdated: '3s ago'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'AUD-991',
    timestamp: '18:54:10',
    action: 'Rapid Allocation Authorized',
    actor: 'Dr. S. Thorne',
    actorRole: 'Blood Bank Supervisor',
    unitId: 'UNT-9483 (O-)',
    notes: 'Emergency allocation to Level 1 Trauma ICU approved under protocol CRIT-A.'
  },
  {
    id: 'AUD-990',
    timestamp: '18:42:05',
    action: 'RFID Scan & Storage Verification',
    actor: 'L. Gomez',
    actorRole: 'Clinical Logistician',
    unitId: 'UNT-9488 (A-)',
    notes: 'Unit placed into Agitator 01. Continuous temperature integrity validated.'
  },
  {
    id: 'AUD-989',
    timestamp: '17:30:19',
    action: 'Serology Screening Clearance',
    actor: 'Automated Lab Analyzer #4',
    actorRole: 'Testing System',
    unitId: 'UNT-9482 (O-)',
    notes: 'Cleared all 7 mandatory viral and antibody pathogen markers.'
  },
  {
    id: 'AUD-988',
    timestamp: '16:15:00',
    action: 'Donor Intake Verified',
    actor: 'Nurse M. Hayes',
    actorRole: 'Donor Coordinator',
    notes: 'Donor DNR-1049 completed whole blood collection (450ml). Hemoglobin 14.6 g/dL.'
  }
];

export const BLOOD_GROUP_DISTRIBUTION = [
  { group: 'O-', count: 8, optimal: 12, critical: true, label: 'Universal Donor RBC' },
  { group: 'O+', count: 24, optimal: 25, critical: false, label: 'High Demand' },
  { group: 'A-', count: 6, optimal: 10, critical: true, label: 'Limited Reserve' },
  { group: 'A+', count: 31, optimal: 30, critical: false, label: 'Stable' },
  { group: 'B-', count: 4, optimal: 8, critical: true, label: 'Low Stock' },
  { group: 'B+', count: 18, optimal: 20, critical: false, label: 'Adequate' },
  { group: 'AB-', count: 2, optimal: 5, critical: true, label: 'Critical Alert' },
  { group: 'AB+', count: 9, optimal: 10, critical: false, label: 'Universal Plasma' }
];
