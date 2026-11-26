const { pool } = require("./config/postgres");

async function fixSequences() {
  const sequences = [
    ["users_user_id_seq", "users", "user_id"],
    ["donors_donor_id_seq", "donors", "donor_id"],
    ["blood_units_unit_id_seq", "blood_units", "unit_id"],
    ["blood_requests_request_id_seq", "blood_requests", "request_id"],
    ["blood_request_items_request_item_id_seq", "blood_request_items", "request_item_id"],
    ["allocations_allocation_id_seq", "allocations", "allocation_id"],
    ["audit_logs_audit_id_seq", "audit_logs", "audit_id"]
  ];

  for (const [seq, tbl, col] of sequences) {
    try {
      const sql = `SELECT setval('${seq}', COALESCE((SELECT MAX(${col}) FROM ${tbl}), 1));`;
      await pool.query(sql);
      console.log(`Synced sequence: ${seq}`);
    } catch (e) {
      console.warn(`Could not sync ${seq}: ${e.message}`);
    }
  }

  await pool.end();
}

fixSequences().then(() => console.log("All PostgreSQL sequences synced successfully.")).catch(console.error);
