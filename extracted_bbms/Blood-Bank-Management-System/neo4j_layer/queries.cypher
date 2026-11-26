
// ========================================
// BLOOD BANK MANAGEMENT SYSTEM
// PostgreSQL -> Neo4j synchronization
// ========================================

// 1. Donors and their blood groups
UNWIND $donors AS row

MERGE (d:Donor {donor_id: row.donor_id})
SET d.eligibility_status = row.eligibility_status,
    d.last_donation_date = row.last_donation_date

MERGE (bg:BloodGroup {blood_group_id: row.blood_group_id})
SET bg.group_name = row.group_name

MERGE (d)-[:HAS_BLOOD_GROUP]->(bg);


// 2. Hospitals and blood requests
UNWIND $requests AS row

MERGE (h:Hospital {hospital_id: row.hospital_id})
SET h.name = row.hospital_name,
    h.latitude = row.latitude,
    h.longitude = row.longitude

MERGE (r:BloodRequest {request_id: row.request_id})
SET r.priority = row.priority,
    r.request_status = row.request_status,
    r.availability_status = row.availability_status,
    r.request_date = row.request_date

MERGE (h)-[:PLACED]->(r);


// 3. Blood requests and requested blood groups
UNWIND $request_items AS row

MATCH (r:BloodRequest {request_id: row.request_id})

MERGE (bg:BloodGroup {blood_group_id: row.blood_group_id})
SET bg.group_name = row.group_name

MERGE (r)-[rel:NEEDS_BLOOD_GROUP {
    request_item_id: row.request_item_id
}]->(bg)

SET rel.component = row.component,
    rel.quantity_required = row.quantity_required;
