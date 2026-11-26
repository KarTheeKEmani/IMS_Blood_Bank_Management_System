const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Donor = require("./models/Donor");
const BloodInventory = require("./models/BloodInventory");
const BloodUnit = require("./models/BloodUnit");
const BloodRequest = require("./models/BloodRequest");
const ColdChain = require("./models/ColdChain");
const AuditLog = require("./models/AuditLog");

async function seedDatabase() {
  try {
    console.log("Checking database initialization...");

    // 1. Seed Users if empty
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log("Seeding default clinical users...");
      const hashedPassword = await bcrypt.hash("password123", 10);
      await User.insertMany([
        {
          name: "Dr. Sarah Chen",
          email: "supervisor@vitalflow.med",
          password: hashedPassword,
          role: "Blood Bank Supervisor"
        },
        {
          name: "Dr. Marcus Vance",
          email: "cmo@boston-health.org",
          password: hashedPassword,
          role: "Chief Medical Officer"
        },
        {
          name: "Elena Rostova",
          email: "triage@massgeneral.org",
          password: hashedPassword,
          role: "Hospital Triage Director"
        },
        {
          name: "System Administrator",
          email: "admin@vitalflow.med",
          password: hashedPassword,
          role: "admin"
        },
        {
          name: "Clinical Staff",
          email: "staff@vitalflow.med",
          password: hashedPassword,
          role: "staff"
        }
      ]);
      console.log("Users seeded successfully.");
    }

    // 2. Seed Blood Units if empty
    const unitCount = await BloodUnit.countDocuments();
    if (unitCount === 0) {
      console.log("Seeding initial blood units...");
      const initialUnits = [
        {
          unitId: 'UNT-9482',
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
          unitId: 'UNT-9483',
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
          unitId: 'UNT-9484',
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
          unitId: 'UNT-9485',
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
          unitId: 'UNT-9486',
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
          unitId: 'UNT-9487',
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
          unitId: 'UNT-9488',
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
          donorId: 'DNR-1031'
        },
        {
          unitId: 'UNT-9489',
          bagRfid: 'VF-CRYO-9489-H',
          bloodGroup: 'B+',
          component: 'Cryoprecipitate',
          volumeMl: 150,
          collectionDate: '2026-09-18',
          expiryDate: '2027-09-18',
          daysRemaining: 348,
          storageLocation: 'Deep Freeze -30C • Rack 1',
          storageTemp: -27.8,
          serologyClearance: 'Passed',
          status: 'Available',
          donorId: 'DNR-1040'
        },
        {
          unitId: 'UNT-9490',
          bagRfid: 'VF-RBC-9490-I',
          bloodGroup: 'B-',
          component: 'Packed Red Blood Cells',
          volumeMl: 450,
          collectionDate: '2026-09-22',
          expiryDate: '2026-11-03',
          daysRemaining: 29,
          storageLocation: 'Vault Alpha • Shelf 2A',
          storageTemp: 3.4,
          serologyClearance: 'Passed',
          status: 'Available',
          donorId: 'DNR-1044'
        },
        {
          unitId: 'UNT-9491',
          bagRfid: 'VF-RBC-9491-J',
          bloodGroup: 'AB+',
          component: 'Packed Red Blood Cells',
          volumeMl: 450,
          collectionDate: '2026-10-01',
          expiryDate: '2026-11-12',
          daysRemaining: 38,
          storageLocation: 'Vault Alpha • Shelf 4B',
          storageTemp: 4.1,
          serologyClearance: 'Passed',
          status: 'Available',
          donorId: 'DNR-1065'
        },
        {
          unitId: 'UNT-9492',
          bagRfid: 'VF-FFP-9492-K',
          bloodGroup: 'AB-',
          component: 'Fresh Frozen Plasma',
          volumeMl: 260,
          collectionDate: '2026-09-25',
          expiryDate: '2027-09-25',
          daysRemaining: 355,
          storageLocation: 'Deep Freeze -30C • Rack 4',
          storageTemp: -28.2,
          serologyClearance: 'Passed',
          status: 'Available',
          donorId: 'DNR-1070'
        },
        {
          unitId: 'UNT-9493',
          bagRfid: 'VF-RBC-9493-L',
          bloodGroup: 'O-',
          component: 'Packed Red Blood Cells',
          volumeMl: 450,
          collectionDate: '2026-08-30',
          expiryDate: '2026-10-11',
          daysRemaining: 1,
          storageLocation: 'Vault Alpha • Quarantine Tray',
          storageTemp: 3.9,
          serologyClearance: 'Pending PCR',
          status: 'Testing',
          donorId: 'DNR-1081'
        }
      ];

      await BloodUnit.insertMany(initialUnits);
      console.log("Blood units seeded.");
    }

    // 3. Seed Blood Inventory Aggregate Stock
    const invCount = await BloodInventory.countDocuments();
    if (invCount === 0) {
      console.log("Seeding aggregate blood inventory...");
      await BloodInventory.insertMany([
        { bloodGroup: 'O-', units: 28 },
        { bloodGroup: 'O+', units: 45 },
        { bloodGroup: 'A-', units: 19 },
        { bloodGroup: 'A+', units: 36 },
        { bloodGroup: 'B-', units: 14 },
        { bloodGroup: 'B+', units: 24 },
        { bloodGroup: 'AB-', units: 8 },
        { bloodGroup: 'AB+', units: 12 }
      ]);
      console.log("Aggregate blood inventory seeded.");
    }

    // 4. Seed Donors if empty
    const donorCount = await Donor.countDocuments();
    if (donorCount === 0) {
      console.log("Seeding initial donors...");
      await Donor.insertMany([
        {
          donorId: 'DNR-1049',
          name: 'Clara Oswald',
          fullName: 'Clara Oswald',
          bloodGroup: 'O-',
          lastDonationDate: '2026-09-28',
          nextEligibleDate: '2026-11-23',
          eligibility: 'Cooldown Period',
          totalDonations: 14,
          contactEmail: 'clara.oswald@cambridge.edu',
          phone: '+1 (617) 555-0142',
          contactPhone: '+1 (617) 555-0142',
          hemoglobinLevel: 14.2,
          city: 'Cambridge, MA'
        },
        {
          donorId: 'DNR-1011',
          name: 'James H. Wilson',
          fullName: 'James H. Wilson',
          bloodGroup: 'O+',
          lastDonationDate: '2026-09-15',
          nextEligibleDate: '2026-11-10',
          eligibility: 'Eligible',
          totalDonations: 26,
          contactEmail: 'jwilson@med.harvard.edu',
          phone: '+1 (617) 555-0189',
          contactPhone: '+1 (617) 555-0189',
          hemoglobinLevel: 15.6,
          city: 'Boston, MA'
        },
        {
          donorId: 'DNR-1022',
          name: 'Mei-Ling Zhou',
          fullName: 'Mei-Ling Zhou',
          bloodGroup: 'A+',
          lastDonationDate: '2026-10-02',
          nextEligibleDate: '2026-11-27',
          eligibility: 'Cooldown Period',
          totalDonations: 8,
          contactEmail: 'mlzhou@mit.edu',
          phone: '+1 (617) 555-0274',
          contactPhone: '+1 (617) 555-0274',
          hemoglobinLevel: 13.8,
          city: 'Somerville, MA'
        },
        {
          donorId: 'DNR-1031',
          name: 'Alexander Wright',
          fullName: 'Alexander Wright',
          bloodGroup: 'A-',
          lastDonationDate: '2026-10-04',
          nextEligibleDate: '2026-11-29',
          eligibility: 'Cooldown Period',
          totalDonations: 4,
          contactEmail: 'awright@biogen.com',
          phone: '+1 (617) 555-0391',
          contactPhone: '+1 (617) 555-0391',
          hemoglobinLevel: 14.9,
          city: 'Boston, MA'
        },
        {
          donorId: 'DNR-1044',
          name: 'Fatima Al-Mansoor',
          fullName: 'Fatima Al-Mansoor',
          bloodGroup: 'B-',
          lastDonationDate: '2026-09-22',
          nextEligibleDate: '2026-11-17',
          eligibility: 'Cooldown Period',
          totalDonations: 19,
          contactEmail: 'f.almansoor@broadinstitute.org',
          phone: '+1 (617) 555-0453',
          contactPhone: '+1 (617) 555-0453',
          hemoglobinLevel: 14.1,
          city: 'Brookline, MA'
        },
        {
          donorId: 'DNR-1065',
          name: 'David K. O’Connor',
          fullName: 'David K. O’Connor',
          bloodGroup: 'AB+',
          lastDonationDate: '2026-10-01',
          nextEligibleDate: '2026-11-26',
          eligibility: 'Cooldown Period',
          totalDonations: 31,
          contactEmail: 'doconnor@partners.org',
          phone: '+1 (617) 555-0520',
          contactPhone: '+1 (617) 555-0520',
          hemoglobinLevel: 16.0,
          city: 'Newton, MA'
        }
      ]);
      console.log("Donors seeded.");
    }

    // 5. Seed Requests if empty
    const reqCount = await BloodRequest.countDocuments();
    if (reqCount === 0) {
      console.log("Seeding initial hospital requests...");
      await BloodRequest.insertMany([
        {
          requestId: 'REQ-8921',
          hospitalName: 'Massachusetts General Hospital',
          hospital: 'Massachusetts General Hospital',
          department: 'Trauma ICU • Bay 4',
          bloodGroup: 'O-',
          component: 'Packed Red Blood Cells',
          units: 4,
          unitsRequested: 4,
          unitsAllocated: 0,
          priority: 'Emergency',
          requestTimestamp: '10:14 EST',
          status: 'Pending Allocation',
          leadPhysician: 'Dr. Katherine Bell',
          destinationColdVault: 'Trauma Vault North'
        },
        {
          requestId: 'REQ-8922',
          hospitalName: 'Boston Children’s Hospital',
          hospital: 'Boston Children’s Hospital',
          department: 'Pediatric Oncology',
          bloodGroup: 'A-',
          component: 'Platelet Concentrate',
          units: 2,
          unitsRequested: 2,
          unitsAllocated: 2,
          priority: 'Urgent',
          requestTimestamp: '09:42 EST',
          status: 'Cross-Matched',
          leadPhysician: 'Dr. Arthur Pendelton',
          destinationColdVault: 'Pediatric Infusion Unit'
        },
        {
          requestId: 'REQ-8923',
          hospitalName: 'Brigham and Women’s Hospital',
          hospital: 'Brigham and Women’s Hospital',
          department: 'Cardiothoracic Surgery',
          bloodGroup: 'O+',
          component: 'Fresh Frozen Plasma',
          units: 6,
          unitsRequested: 6,
          unitsAllocated: 6,
          priority: 'Urgent',
          requestTimestamp: '08:50 EST',
          status: 'Dispatched',
          leadPhysician: 'Dr. Tariq Nasser',
          destinationColdVault: 'Surgical Suite OR-7'
        },
        {
          requestId: 'REQ-8924',
          hospitalName: 'Beth Israel Deaconess Medical Center',
          hospital: 'Beth Israel Deaconess Medical Center',
          department: 'Emergency Medicine',
          bloodGroup: 'B+',
          component: 'Packed Red Blood Cells',
          units: 3,
          unitsRequested: 3,
          unitsAllocated: 0,
          priority: 'Emergency',
          requestTimestamp: '10:28 EST',
          status: 'Pending Allocation',
          leadPhysician: 'Dr. Rachel Stern',
          destinationColdVault: 'Trauma Resus Bay 2'
        },
        {
          requestId: 'REQ-8925',
          hospitalName: 'Tufts Medical Center',
          hospital: 'Tufts Medical Center',
          department: 'Scheduled Orthopedic Surgery',
          bloodGroup: 'A+',
          component: 'Packed Red Blood Cells',
          units: 2,
          unitsRequested: 2,
          unitsAllocated: 2,
          priority: 'Routine',
          requestTimestamp: '07:30 EST',
          status: 'Delivered',
          leadPhysician: 'Dr. Christopher Lee',
          destinationColdVault: 'Central Blood Depot'
        }
      ]);
      console.log("Requests seeded.");
    }

    // 6. Seed Cold Chain Telemetry if empty
    const coldChainCount = await ColdChain.countDocuments();
    if (coldChainCount === 0) {
      console.log("Seeding cold-chain sensors...");
      await ColdChain.insertMany([
        {
          deviceId: 'SEN-ALPHA-01',
          vaultName: 'Vault Alpha (RBC Storage)',
          zone: 'Zone 1 • Shelf 1A-4B',
          currentTemp: 3.7,
          targetTempRange: '2.0°C – 6.0°C',
          status: 'Optimal',
          batteryPct: 98,
          lastUpdated: 'Live (8s ago)'
        },
        {
          deviceId: 'SEN-ALPHA-02',
          vaultName: 'Vault Alpha (RBC Storage)',
          zone: 'Zone 2 • Quarantine Bay',
          currentTemp: 4.1,
          targetTempRange: '2.0°C – 6.0°C',
          status: 'Optimal',
          batteryPct: 94,
          lastUpdated: 'Live (14s ago)'
        },
        {
          deviceId: 'SEN-CRY-01',
          vaultName: 'Sub-Zero Vault 01 (Plasma/Cryo)',
          zone: 'Deep Freeze Chest A',
          currentTemp: -28.4,
          targetTempRange: '< -25.0°C',
          status: 'Optimal',
          batteryPct: 100,
          lastUpdated: 'Live (3s ago)'
        },
        {
          deviceId: 'SEN-AGIT-01',
          vaultName: 'Agitator Unit 01 (Platelets)',
          zone: 'Oscillating Rack 01',
          currentTemp: 22.1,
          targetTempRange: '20.0°C – 24.0°C',
          status: 'Optimal',
          batteryPct: 91,
          lastUpdated: 'Live (11s ago)'
        },
        {
          deviceId: 'SEN-TRANSIT-04',
          vaultName: 'Mobile Transit Pod #4 (Active)',
          zone: 'Rapid Courier Unit B',
          currentTemp: 4.8,
          targetTempRange: '2.0°C – 6.0°C',
          status: 'Optimal',
          batteryPct: 84,
          lastUpdated: 'Live (22s ago via LTE)'
        }
      ]);
      console.log("Cold-chain sensors seeded.");
    }

    // 7. Seed Audit Logs if empty
    const auditCount = await AuditLog.countDocuments();
    if (auditCount === 0) {
      console.log("Seeding audit logs...");
      await AuditLog.insertMany([
        {
          logId: 'AUD-901',
          timestamp: '10:28:14 EST',
          action: 'Hospital Emergency Request Ingested',
          actor: 'Beth Israel Trauma Liaison',
          actorRole: 'Triage Desk',
          notes: 'Received demand REQ-8924 for 3 units B+ PRBC'
        },
        {
          logId: 'AUD-902',
          timestamp: '10:14:02 EST',
          action: 'Automated Cross-Match Query',
          actor: 'VitalFlow Core Engine',
          actorRole: 'Automated Algorithm',
          notes: 'Matched UNT-9482 (O-) against REQ-8921 requirement'
        },
        {
          logId: 'AUD-903',
          timestamp: '09:42:30 EST',
          action: 'Unit Reserved for Clinical Order',
          actor: 'Dr. Sarah Chen',
          actorRole: 'Supervisor',
          unitId: 'UNT-9483',
          notes: 'Unit marked Reserved for Boston Children’s Hospital'
        },
        {
          logId: 'AUD-904',
          timestamp: '08:50:18 EST',
          action: 'Courier Chain of Custody Handshake',
          actor: 'MedTrans Courier #42',
          actorRole: 'Transport Specialist',
          notes: 'Physical custody token transferred for REQ-8923 to Brigham & Women’s'
        }
      ]);
      console.log("Audit logs seeded.");
    }

    console.log("Database initialized and ready!");
  } catch (error) {
    console.error("Database seed error:", error.message);
  }
}

module.exports = seedDatabase;

