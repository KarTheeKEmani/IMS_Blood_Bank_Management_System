
// ========================================
// BLOOD BANK MANAGEMENT SYSTEM
// Neo4j Graph Schema
// ========================================

// 1. Unique constraints
CREATE CONSTRAINT donor_id_unique IF NOT EXISTS
FOR (d:Donor)
REQUIRE d.donor_id IS UNIQUE;

CREATE CONSTRAINT blood_group_id_unique IF NOT EXISTS
FOR (b:BloodGroup)
REQUIRE b.blood_group_id IS UNIQUE;

CREATE CONSTRAINT hospital_id_unique IF NOT EXISTS
FOR (h:Hospital)
REQUIRE h.hospital_id IS UNIQUE;

CREATE CONSTRAINT blood_request_id_unique IF NOT EXISTS
FOR (r:BloodRequest)
REQUIRE r.request_id IS UNIQUE;


// 2. Indexes
CREATE INDEX donor_eligibility_index IF NOT EXISTS
FOR (d:Donor)
ON (d.eligibility_status);

CREATE INDEX request_priority_index IF NOT EXISTS
FOR (r:BloodRequest)
ON (r.priority);


// 3. Graph structure overview
// Donor -> BloodGroup
// Hospital -> BloodRequest
// BloodRequest -> BloodGroup
