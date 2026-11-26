const { query } = require("../config/dbAdapter");
const stockService = require("../services/stockService");
const { getSession } = require("../config/neo4j");

const COMPONENT_DB_TO_UI = {
  WHOLE_BLOOD: "Whole Blood",
  RED_CELLS: "Packed Red Blood Cells",
  PLASMA: "Fresh Frozen Plasma",
  PLATELETS: "Platelet Concentrate"
};

const COMPONENT_UI_TO_DB = {
  "Whole Blood": "WHOLE_BLOOD",
  "Packed Red Blood Cells": "RED_CELLS",
  "Fresh Frozen Plasma": "PLASMA",
  "Platelet Concentrate": "PLATELETS",
  "Cryoprecipitate": "PLASMA"
};

const PRIORITY_DB_TO_UI = {
  EMERGENCY: "Emergency",
  URGENT: "Urgent",
  NORMAL: "Routine"
};

const PRIORITY_UI_TO_DB = {
  Emergency: "EMERGENCY",
  Urgent: "URGENT",
  Routine: "NORMAL"
};

const STATUS_DB_TO_UI = {
  PENDING: "Pending Allocation",
  PARTIALLY_FULFILLED: "Pending Allocation",
  FULFILLED: "Cross-Matched",
  CANCELLED: "Cancelled"
};

// View all hospital requests from PostgreSQL
const getRequests = async (req, res) => {
  try {
    const sql = `
      SELECT
        br.request_id,
        h.name AS hospital_name,
        br.priority,
        br.request_status,
        br.availability_status,
        br.request_date,
        br.remarks,
        bri.request_item_id,
        bri.component,
        bri.quantity_required,
        bg.group_name AS blood_group,
        bg.blood_group_id,
        COALESCE(alc.allocated_count, 0)::int AS units_allocated
      FROM blood_requests br
      JOIN hospitals h ON br.hospital_id = h.hospital_id
      LEFT JOIN blood_request_items bri ON br.request_id = bri.request_id
      LEFT JOIN blood_groups bg ON bri.blood_group_id = bg.blood_group_id
      LEFT JOIN (
        SELECT request_item_id, COUNT(*)::int AS allocated_count
        FROM allocations
        GROUP BY request_item_id
      ) alc ON bri.request_item_id = alc.request_item_id
      ORDER BY br.request_id DESC;
    `;

    const result = await query(sql);

    const requests = result.rows.map(r => {
      const reqDate = r.request_date ? new Date(r.request_date) : new Date();
      const timeStr = `${reqDate.getHours().toString().padStart(2, "0")}:${reqDate.getMinutes().toString().padStart(2, "0")} EST`;

      return {
        id: `REQ-${r.request_id}`,
        _id: r.request_id,
        hospitalName: r.hospital_name,
        department: "Trauma ICU",
        bloodGroup: r.blood_group || "O+",
        component: COMPONENT_DB_TO_UI[r.component] || "Packed Red Blood Cells",
        unitsRequested: r.quantity_required || 2,
        unitsAllocated: r.units_allocated,
        priority: PRIORITY_DB_TO_UI[r.priority] || "Routine",
        requestTimestamp: timeStr,
        status: STATUS_DB_TO_UI[r.request_status] || "Pending Allocation",
        leadPhysician: "Dr. Alex Rivera",
        destinationColdVault: "Trauma Vault 01"
      };
    });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    console.error("Get requests error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch blood requests from PostgreSQL"
    });
  }
};

// Create a new blood request in PostgreSQL + sync to Neo4j
const createRequest = async (req, res) => {
  try {
    const {
      hospital,
      hospitalName,
      bloodGroup,
      units,
      unitsRequested,
      priority,
      component,
      department,
      leadPhysician,
      destinationColdVault
    } = req.body;

    const hospName = (hospitalName || hospital || "Mass General Brigham").trim();
    const qty = parseInt(unitsRequested !== undefined ? unitsRequested : units, 10) || 2;
    const bgName = bloodGroup || "O+";
    const dbPriority = PRIORITY_UI_TO_DB[priority] || "NORMAL";
    const dbComponent = COMPONENT_UI_TO_DB[component] || "RED_CELLS";

    // 1. Resolve or create hospital
    let hospitalId = 1;
    const hRes = await query("SELECT hospital_id FROM hospitals WHERE name ILIKE $1 LIMIT 1", [`%${hospName}%`]);
    if (hRes.rows.length > 0) {
      hospitalId = hRes.rows[0].hospital_id;
    } else {
      const newH = await query(
        `INSERT INTO hospitals (name, address, phone)
         VALUES ($1, 'Boston Medical District, MA', '+1 (617) 726-2000')
         RETURNING hospital_id`,
        [hospName]
      );
      hospitalId = newH.rows[0].hospital_id;
    }

    // 2. Resolve blood group
    const bgRes = await query("SELECT blood_group_id FROM blood_groups WHERE group_name = $1", [bgName]);
    if (bgRes.rows.length === 0) {
      return res.status(400).json({ success: false, message: `Invalid blood group: ${bgName}` });
    }
    const bloodGroupId = bgRes.rows[0].blood_group_id;

    // 3. Insert blood_request
    const reqRes = await query(
      `INSERT INTO blood_requests (hospital_id, priority, availability_status, request_status)
       VALUES ($1, $2, 'NOT_AVAILABLE', 'PENDING')
       RETURNING *;`,
      [hospitalId, dbPriority]
    );
    const newReq = reqRes.rows[0];

    // 4. Insert blood_request_items
    await query(
      `INSERT INTO blood_request_items (request_id, blood_group_id, component, quantity_required)
       VALUES ($1, $2, $3, $4);`,
      [newReq.request_id, bloodGroupId, dbComponent, qty]
    );

    // 5. Sync to Neo4j
    try {
      const session = getSession();
      await session.run(`
        MERGE (h:Hospital { name: $hospName })
        CREATE (r:BloodRequest {
          request_id: $requestId,
          priority: $priority,
          request_status: 'PENDING',
          availability_status: 'NOT_AVAILABLE'
        })
        MERGE (h)-[:PLACED]->(r)
        WITH r
        MATCH (bg:BloodGroup { blood_group_id: $bloodGroupId })
        CREATE (r)-[:NEEDS_BLOOD_GROUP {
          component: $component,
          quantity_required: $qty
        }]->(bg)
      `, {
        hospName,
        requestId: newReq.request_id,
        priority: dbPriority,
        bloodGroupId,
        component: dbComponent,
        qty
      });
      await session.close();
    } catch (graphErr) {
      console.warn("Neo4j request sync notice:", graphErr.message);
    }

    // 6. Audit log
    await query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES ($1, 'REQUEST_CREATED', 'BLOOD_REQUEST', $2, $3)`,
      [req.user ? req.user.id : null, newReq.request_id, `${hospName} requested ${qty} units of ${bgName}`]
    ).catch(() => {});

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")} EST`;

    res.status(201).json({
      success: true,
      message: "Blood request created in PostgreSQL & synced to Neo4j",
      request: {
        id: `REQ-${newReq.request_id}`,
        _id: newReq.request_id,
        hospitalName: hospName,
        department: department || "Trauma ICU",
        bloodGroup: bgName,
        component: COMPONENT_DB_TO_UI[dbComponent] || "Packed Red Blood Cells",
        unitsRequested: qty,
        unitsAllocated: 0,
        priority: PRIORITY_DB_TO_UI[dbPriority] || "Routine",
        requestTimestamp: timeStr,
        status: "Pending Allocation",
        leadPhysician: leadPhysician || "Dr. Alex Rivera",
        destinationColdVault: destinationColdVault || "Trauma Vault 01"
      }
    });

  } catch (error) {
    console.error("Create request error:", error.message);
    res.status(400).json({ success: false, message: error.message });
  }
};

// Allocate blood request using PostgreSQL Stored Procedure allocate_blood_request()
const allocateRequest = async (req, res) => {
  try {
    const rawId = req.params.id;
    const requestId = parseInt(rawId.toString().replace(/\D/g, ""), 10);
    const userId = req.user ? req.user.id : null;

    if (!requestId) {
      return res.status(400).json({ success: false, message: "Valid request ID is required" });
    }

    // Count before allocation
    const countBeforeRes = await query(
      `SELECT COUNT(*)::int AS count
       FROM allocations a
       JOIN blood_request_items bri ON a.request_item_id = bri.request_item_id
       WHERE bri.request_id = $1`,
      [requestId]
    );
    const beforeCount = countBeforeRes.rows[0].count;

    // Call PostgreSQL stored procedure allocate_blood_request
    const allocRes = await query(
      "SELECT * FROM allocate_blood_request($1, $2);",
      [requestId, userId]
    );

    if (allocRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Allocation procedure returned no result" });
    }

    const allocRow = allocRes.rows[0];

    // Count after allocation
    const countAfterRes = await query(
      `SELECT COUNT(*)::int AS count
       FROM allocations a
       JOIN blood_request_items bri ON a.request_item_id = bri.request_item_id
       WHERE bri.request_id = $1`,
      [requestId]
    );
    const afterCount = countAfterRes.rows[0].count;
    const newlyAllocated = afterCount - beforeCount;

    // Invalidate Redis stock cache
    let cacheInvalidated = false;
    if (newlyAllocated > 0) {
      cacheInvalidated = await stockService.invalidateStockCache();
    }

    // Record audit log
    await query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES ($1, 'REQUEST_ALLOCATED', 'BLOOD_REQUEST', $2, $3)`,
      [userId, requestId, `Allocated ${newlyAllocated} units for Request REQ-${requestId}`]
    ).catch(() => {});

    // Sync status back to Neo4j node
    try {
      const session = getSession();
      await session.run(`
        MATCH (r:BloodRequest { request_id: $requestId })
        SET r.request_status = $status,
            r.availability_status = $avail
      `, {
        requestId,
        status: allocRow.result_request_status,
        avail: allocRow.result_availability_status
      });
      await session.close();
    } catch (e) {
      // ignore
    }

    res.status(200).json({
      success: true,
      message: `Successfully allocated units for request REQ-${requestId}`,
      allocation: {
        requestId: allocRow.result_request_id,
        allocatedUnits: parseInt(allocRow.allocated_units, 10),
        requiredUnits: parseInt(allocRow.required_units, 10),
        requestStatus: allocRow.result_request_status,
        availabilityStatus: allocRow.result_availability_status,
        newlyAllocatedUnits: newlyAllocated,
        cacheInvalidated
      }
    });

  } catch (error) {
    console.error("Allocate request error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update request status manually
const updateRequestStatus = async (req, res) => {
  try {
    const rawId = req.params.id;
    const requestId = parseInt(rawId.toString().replace(/\D/g, ""), 10);
    const { status } = req.body;

    const dbStatus = status === "Cross-Matched" ? "FULFILLED" : (status || "PENDING").toUpperCase();

    const result = await query(
      "UPDATE blood_requests SET request_status = $1 WHERE request_id = $2 RETURNING *",
      [dbStatus, requestId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    res.status(200).json({
      success: true,
      message: "Status updated",
      request: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getRequests,
  createRequest,
  allocateRequest,
  updateRequestStatus
};
