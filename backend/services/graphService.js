const { getSession, closeDriver } = require("../config/neo4j");

/**
 * Find eligible donors matching a blood group from Neo4j
 */
const findEligibleDonors = async (bloodGroupId) => {
  const session = getSession();
  try {
    const result = await session.run(
      `
      MATCH (d:Donor)-[:HAS_BLOOD_GROUP]->(bg:BloodGroup)
      WHERE bg.blood_group_id = $bloodGroupId
        AND d.eligibility_status = 'ELIGIBLE'
      RETURN d.donor_id AS donor_id,
             bg.group_name AS blood_group,
             d.eligibility_status AS eligibility_status
      ORDER BY d.donor_id
      `,
      { bloodGroupId: parseInt(bloodGroupId, 10) }
    );

    return result.records.map(record => ({
      donorId: record.get("donor_id"),
      bloodGroup: record.get("blood_group"),
      eligibilityStatus: record.get("eligibility_status")
    }));
  } finally {
    await session.close();
  }
};

/**
 * Retrieve hospital requests ordered by priority from Neo4j
 */
const getHospitalRequests = async () => {
  const session = getSession();
  try {
    const result = await session.run(`
      MATCH (h:Hospital)-[:PLACED]->(r:BloodRequest)
      RETURN h.name AS hospital,
             r.request_id AS request_id,
             r.priority AS priority,
             r.request_status AS status,
             r.availability_status AS availability
      ORDER BY
        CASE r.priority
          WHEN 'EMERGENCY' THEN 1
          WHEN 'URGENT' THEN 2
          WHEN 'NORMAL' THEN 3
          ELSE 4
        END
    `);

    return result.records.map(record => ({
      hospital: record.get("hospital"),
      requestId: record.get("request_id"),
      priority: record.get("priority"),
      status: record.get("status"),
      availability: record.get("availability")
    }));
  } finally {
    await session.close();
  }
};

/**
 * Show blood groups requested by hospitals from Neo4j
 */
const getRequestedBloodGroups = async () => {
  const session = getSession();
  try {
    const result = await session.run(`
      MATCH (h:Hospital)-[:PLACED]->(r:BloodRequest)-[rel:NEEDS_BLOOD_GROUP]->(bg:BloodGroup)
      RETURN h.name AS hospital,
             r.request_id AS request_id,
             bg.group_name AS blood_group,
             rel.component AS component,
             rel.quantity_required AS quantity
      ORDER BY r.request_id
    `);

    return result.records.map(record => ({
      hospital: record.get("hospital"),
      requestId: record.get("request_id"),
      bloodGroup: record.get("blood_group"),
      component: record.get("component"),
      quantity: record.get("quantity")
    }));
  } finally {
    await session.close();
  }
};

/**
 * Sync / Merge a new Donor node into Neo4j
 */
const syncDonorToGraph = async (donorId, bloodGroupId, eligibilityStatus) => {
  const session = getSession();
  try {
    await session.run(
      `
      MERGE (d:Donor { donor_id: $donorId })
      SET d.eligibility_status = $eligibilityStatus
      WITH d
      MATCH (bg:BloodGroup { blood_group_id: $bloodGroupId })
      MERGE (d)-[:HAS_BLOOD_GROUP]->(bg)
      `,
      {
        donorId: parseInt(donorId, 10),
        bloodGroupId: parseInt(bloodGroupId, 10),
        eligibilityStatus: eligibilityStatus || "ELIGIBLE"
      }
    );
  } catch (err) {
    console.warn("Neo4j donor sync notice:", err.message);
  } finally {
    await session.close();
  }
};

/**
 * Get Neo4j summary stats (nodes, relationships)
 */
const getGraphSummary = async () => {
  const session = getSession();
  try {
    const countRes = await session.run(`
      MATCH (n)
      RETURN count(n) AS totalNodes
    `);
    const relRes = await session.run(`
      MATCH ()-[r]->()
      RETURN count(r) AS totalRels
    `);
    const donorRes = await session.run(`MATCH (d:Donor) RETURN count(d) AS donors`);
    const hospitalRes = await session.run(`MATCH (h:Hospital) RETURN count(h) AS hospitals`);
    const reqRes = await session.run(`MATCH (r:BloodRequest) RETURN count(r) AS requests`);

    return {
      totalNodes: countRes.records[0].get("totalNodes").toNumber(),
      totalRelationships: relRes.records[0].get("totalRels").toNumber(),
      donorsCount: donorRes.records[0].get("donors").toNumber(),
      hospitalsCount: hospitalRes.records[0].get("hospitals").toNumber(),
      requestsCount: reqRes.records[0].get("requests").toNumber()
    };
  } finally {
    await session.close();
  }
};

module.exports = {
  findEligibleDonors,
  getHospitalRequests,
  getRequestedBloodGroups,
  syncDonorToGraph,
  getGraphSummary
};
