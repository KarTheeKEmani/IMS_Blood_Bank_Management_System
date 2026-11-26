const bcrypt = require("bcryptjs");

async function seedMongoCollections(db) {
  const hash = await bcrypt.hash("password123", 10);

  // 1. Blood Groups
  const bgCount = await db.collection("blood_groups").countDocuments();
  if (bgCount === 0) {
    await db.collection("blood_groups").insertMany([
      { blood_group_id: 1, group_name: "A+" },
      { blood_group_id: 2, group_name: "A-" },
      { blood_group_id: 3, group_name: "B+" },
      { blood_group_id: 4, group_name: "B-" },
      { blood_group_id: 5, group_name: "AB+" },
      { blood_group_id: 6, group_name: "AB-" },
      { blood_group_id: 7, group_name: "O+" },
      { blood_group_id: 8, group_name: "O-" }
    ]);
  }

  // 2. Users
  const userCount = await db.collection("users").countDocuments();
  if (userCount === 0) {
    await db.collection("users").insertMany([
      { user_id: 1, name: "System Administrator", email: "admin@vitalflow.med", password_hash: hash, role: "ADMIN", phone: "+16175550100" },
      { user_id: 2, name: "Dr. Sarah Chen", email: "supervisor@vitalflow.med", password_hash: hash, role: "ADMIN", phone: "+16175550101" },
      { user_id: 3, name: "Clara Oswald", email: "clara.oswald@cambridge.edu", password_hash: hash, role: "DONOR", phone: "+16175550142" },
      { user_id: 4, name: "James H. Wilson", email: "jwilson@med.harvard.edu", password_hash: hash, role: "DONOR", phone: "+16175550189" },
      { user_id: 5, name: "Mei-Ling Zhou", email: "mlzhou@mit.edu", password_hash: hash, role: "DONOR", phone: "+16175550274" },
      { user_id: 6, name: "Alexander Wright", email: "awright@biogen.com", password_hash: hash, role: "DONOR", phone: "+16175550391" },
      { user_id: 7, name: "Fatima Al-Mansoor", email: "f.almansoor@broadinstitute.org", password_hash: hash, role: "DONOR", phone: "+16175550412" },
      { user_id: 8, name: "David K. O’Connor", email: "doconnor@partners.org", password_hash: hash, role: "DONOR", phone: "+16175550588" },
      { user_id: 9, name: "Elena Rostova", email: "triage@massgeneral.org", password_hash: hash, role: "HOSPITAL", phone: "+16175550155" },
      { user_id: 10, name: "Dr. Arthur Vance", email: "cmo@boston-health.org", password_hash: hash, role: "ADMIN", phone: "+16175550199" },
      { user_id: 11, name: "Citizen User", email: "public@vitalflow.med", password_hash: hash, role: "PUBLIC", phone: "+16175550999" }
    ]);
  }

  // 3. Hospitals
  const hospCount = await db.collection("hospitals").countDocuments();
  if (hospCount === 0) {
    await db.collection("hospitals").insertMany([
      { hospital_id: 1, name: "Massachusetts General Hospital", contact_person: "Elena Rostova", phone: "+16175550155", email: "triage@massgeneral.org", address: "55 Fruit St, Boston, MA 02114" },
      { hospital_id: 2, name: "Brigham and Women's Hospital", contact_person: "Dr. James Miller", phone: "+16175550266", email: "triage@brigham.org", address: "75 Francis St, Boston, MA 02115" },
      { hospital_id: 3, name: "Boston Medical Center", contact_person: "Dr. Maya Lin", phone: "+16175550377", email: "triage@bmc.org", address: "1 Boston Medical Center Pl, Boston, MA 02118" },
      { hospital_id: 4, name: "Tufts Medical Center", contact_person: "Dr. Ronald Hayes", phone: "+16175550488", email: "triage@tuftsmedical.org", address: "800 Washington St, Boston, MA 02111" },
      { hospital_id: 5, name: "Beth Israel Deaconess Medical Center", contact_person: "Dr. Chloe Adams", phone: "+16175550599", email: "triage@bidmc.harvard.edu", address: "330 Brookline Ave, Boston, MA 02215" }
    ]);
  }

  // 4. Donors
  const donorCount = await db.collection("donors").countDocuments();
  if (donorCount === 0) {
    await db.collection("donors").insertMany([
      { donor_id: 1, user_id: 3, blood_group_id: 8, address: "Cambridge, MA", eligibility_status: "ELIGIBLE", last_donation_date: "2026-09-15" },
      { donor_id: 2, user_id: 4, blood_group_id: 7, address: "Boston, MA", eligibility_status: "ELIGIBLE", last_donation_date: "2026-08-20" },
      { donor_id: 3, user_id: 5, blood_group_id: 1, address: "Somerville, MA", eligibility_status: "ELIGIBLE", last_donation_date: "2026-07-10" },
      { donor_id: 4, user_id: 6, blood_group_id: 3, address: "Brookline, MA", eligibility_status: "ELIGIBLE", last_donation_date: "2026-08-05" },
      { donor_id: 5, user_id: 7, blood_group_id: 5, address: "Newton, MA", eligibility_status: "PENDING", last_donation_date: "2026-10-01" },
      { donor_id: 6, user_id: 8, blood_group_id: 7, address: "Quincy, MA", eligibility_status: "ELIGIBLE", last_donation_date: "2026-06-12" }
    ]);
  }

  // 5. Donor Screenings
  const screenCount = await db.collection("donor_screenings").countDocuments();
  if (screenCount === 0) {
    await db.collection("donor_screenings").insertMany([
      { screening_id: 1, donor_id: 1, hemoglobin_level: 14.5, blood_pressure: "120/80", eligibility_status: "ELIGIBLE" },
      { screening_id: 2, donor_id: 2, hemoglobin_level: 15.2, blood_pressure: "118/78", eligibility_status: "ELIGIBLE" },
      { screening_id: 3, donor_id: 3, hemoglobin_level: 13.8, blood_pressure: "122/82", eligibility_status: "ELIGIBLE" },
      { screening_id: 4, donor_id: 4, hemoglobin_level: 14.9, blood_pressure: "125/85", eligibility_status: "ELIGIBLE" },
      { screening_id: 5, donor_id: 5, hemoglobin_level: 12.1, blood_pressure: "135/90", eligibility_status: "INELIGIBLE" },
      { screening_id: 6, donor_id: 6, hemoglobin_level: 14.7, blood_pressure: "120/80", eligibility_status: "ELIGIBLE" }
    ]);
  }

  // 6. Donations
  const donCount = await db.collection("donations").countDocuments();
  if (donCount === 0) {
    await db.collection("donations").insertMany([
      { donation_id: 1, donor_id: 1, quantity_ml: 450, status: "APPROVED", donation_date: "2026-09-15" },
      { donation_id: 2, donor_id: 2, quantity_ml: 450, status: "APPROVED", donation_date: "2026-08-20" },
      { donation_id: 3, donor_id: 3, quantity_ml: 450, status: "APPROVED", donation_date: "2026-07-10" },
      { donation_id: 4, donor_id: 4, quantity_ml: 450, status: "APPROVED", donation_date: "2026-08-05" },
      { donation_id: 5, donor_id: 5, quantity_ml: 450, status: "APPROVED", donation_date: "2026-10-01" },
      { donation_id: 6, donor_id: 6, quantity_ml: 450, status: "APPROVED", donation_date: "2026-06-12" }
    ]);
  }

  // 7. Blood Units
  const unitCount = await db.collection("blood_units").countDocuments();
  if (unitCount === 0) {
    await db.collection("blood_units").insertMany([
      { unit_id: 1, donation_id: 1, blood_group_id: 8, component: "RED_CELLS", collection_date: "2026-10-15", expiry_date: "2026-12-25", status: "AVAILABLE", storage_location: "Cold Vault 01 • Shelf A1" },
      { unit_id: 2, donation_id: 1, blood_group_id: 8, component: "PLASMA", collection_date: "2026-10-15", expiry_date: "2027-10-15", status: "AVAILABLE", storage_location: "Cryo Vault Gamma • Bay 2" },
      { unit_id: 3, donation_id: 1, blood_group_id: 8, component: "PLATELETS", collection_date: "2026-11-20", expiry_date: "2026-12-05", status: "AVAILABLE", storage_location: "Platelet Agitator Beta" },
      { unit_id: 4, donation_id: 1, blood_group_id: 8, component: "WHOLE_BLOOD", collection_date: "2026-10-15", expiry_date: "2026-12-15", status: "AVAILABLE", storage_location: "Cold Vault 01 • Shelf A2" },
      { unit_id: 5, donation_id: 2, blood_group_id: 7, component: "RED_CELLS", collection_date: "2026-10-10", expiry_date: "2026-12-20", status: "AVAILABLE", storage_location: "Cold Vault 01 • Shelf B1" },
      { unit_id: 6, donation_id: 2, blood_group_id: 7, component: "PLASMA", collection_date: "2026-10-10", expiry_date: "2027-10-10", status: "AVAILABLE", storage_location: "Cryo Vault Gamma • Bay 3" },
      { unit_id: 7, donation_id: 3, blood_group_id: 1, component: "RED_CELLS", collection_date: "2026-10-12", expiry_date: "2026-12-22", status: "AVAILABLE", storage_location: "Cold Vault 01 • Shelf C1" },
      { unit_id: 8, donation_id: 3, blood_group_id: 2, component: "RED_CELLS", collection_date: "2026-10-12", expiry_date: "2026-12-22", status: "AVAILABLE", storage_location: "Cold Vault 01 • Shelf C2" },
      { unit_id: 9, donation_id: 4, blood_group_id: 3, component: "RED_CELLS", collection_date: "2026-10-14", expiry_date: "2026-12-24", status: "AVAILABLE", storage_location: "Cold Vault 02 • Shelf D1" },
      { unit_id: 10, donation_id: 4, blood_group_id: 4, component: "RED_CELLS", collection_date: "2026-10-14", expiry_date: "2026-12-24", status: "AVAILABLE", storage_location: "Cold Vault 02 • Shelf D2" },
      { unit_id: 11, donation_id: 5, blood_group_id: 5, component: "RED_CELLS", collection_date: "2026-10-16", expiry_date: "2026-12-26", status: "AVAILABLE", storage_location: "Cold Vault 02 • Shelf E1" },
      { unit_id: 12, donation_id: 6, blood_group_id: 6, component: "RED_CELLS", collection_date: "2026-10-16", expiry_date: "2026-12-26", status: "AVAILABLE", storage_location: "Cold Vault 02 • Shelf E2" }
    ]);
  }

  // 8. Blood Requests
  const reqCount = await db.collection("blood_requests").countDocuments();
  if (reqCount === 0) {
    await db.collection("blood_requests").insertMany([
      { request_id: 1, hospital_id: 1, priority: "EMERGENCY", availability_status: "AVAILABLE", request_status: "PENDING", request_date: "2026-11-20T10:30:00Z" },
      { request_id: 2, hospital_id: 2, priority: "URGENT", availability_status: "PARTIALLY_AVAILABLE", request_status: "PENDING", request_date: "2026-11-21T11:15:00Z" },
      { request_id: 3, hospital_id: 3, priority: "NORMAL", availability_status: "AVAILABLE", request_status: "PENDING", request_date: "2026-11-22T09:00:00Z" },
      { request_id: 4, hospital_id: 4, priority: "EMERGENCY", availability_status: "NOT_AVAILABLE", request_status: "PENDING", request_date: "2026-11-23T14:45:00Z" },
      { request_id: 5, hospital_id: 5, priority: "NORMAL", availability_status: "NOT_AVAILABLE", request_status: "PENDING", request_date: "2026-11-24T08:20:00Z" }
    ]);
  }

  // 9. Blood Request Items
  const itemCount = await db.collection("blood_request_items").countDocuments();
  if (itemCount === 0) {
    await db.collection("blood_request_items").insertMany([
      { request_item_id: 1, request_id: 1, blood_group_id: 8, component: "RED_CELLS", quantity_required: 2 },
      { request_item_id: 2, request_id: 2, blood_group_id: 7, component: "RED_CELLS", quantity_required: 3 },
      { request_item_id: 3, request_id: 3, blood_group_id: 1, component: "RED_CELLS", quantity_required: 1 },
      { request_item_id: 4, request_id: 4, blood_group_id: 4, component: "PLATELETS", quantity_required: 2 },
      { request_item_id: 5, request_id: 5, blood_group_id: 6, component: "PLASMA", quantity_required: 1 }
    ]);
  }

  // 10. Allocations
  // (Empty initially until allocations are performed)

  // 11. Audit Logs
  const logCount = await db.collection("audit_logs").countDocuments();
  if (logCount === 0) {
    await db.collection("audit_logs").insertMany([
      { audit_id: 1, user_id: 2, action: "SYSTEM_STARTUP", entity_type: "SYSTEM", entity_id: 1, details: "MongoDB SQL Engine initialized", timestamp: new Date().toISOString() }
    ]);
  }
}

module.exports = { seedMongoCollections };
