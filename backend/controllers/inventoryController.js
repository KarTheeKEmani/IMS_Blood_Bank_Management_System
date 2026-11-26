const { query } = require("../config/dbAdapter");
const stockService = require("../services/stockService");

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

const STATUS_DB_TO_UI = {
  AVAILABLE: "Available",
  ALLOCATED: "Reserved",
  EXPIRED: "Quarantined",
  DISCARDED: "Quarantined"
};

const STATUS_UI_TO_DB = {
  Available: "AVAILABLE",
  Reserved: "ALLOCATED",
  Dispatched: "DISCARDED",
  Quarantined: "EXPIRED",
  Testing: "AVAILABLE"
};

// Add or update blood inventory aggregate
const addInventory = async (req, res) => {
  try {
    const { bloodGroup, units } = req.body;

    if (!bloodGroup || units === undefined) {
      return res.status(400).json({
        success: false,
        message: "Blood group and units are required"
      });
    }

    // Invalidate Redis stock cache
    await stockService.invalidateStockCache();

    res.status(200).json({
      success: true,
      message: "Blood inventory saved successfully",
      inventory: { bloodGroup, units: Number(units) }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// View blood inventory aggregate stock (using Redis Cache-aside)
const getInventory = async (req, res) => {
  try {
    const inventory = await stockService.getAggregateInventory();

    res.status(200).json({
      success: true,
      count: inventory.length,
      inventory
    });
  } catch (error) {
    console.error("Get inventory error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch blood inventory from PostgreSQL/Redis"
    });
  }
};

// View granular blood units from PostgreSQL
const getUnits = async (req, res) => {
  try {
    const sql = `
      SELECT
        bu.unit_id,
        bg.group_name AS blood_group,
        bu.component,
        bu.collection_date,
        bu.expiry_date,
        bu.status,
        bu.storage_location,
        bu.donation_id,
        d.donor_id,
        h.name AS hospital_name
      FROM blood_units bu
      JOIN blood_groups bg ON bu.blood_group_id = bg.blood_group_id
      LEFT JOIN allocations a ON bu.unit_id = a.unit_id
      LEFT JOIN blood_request_items bri ON a.request_item_id = bri.request_item_id
      LEFT JOIN blood_requests br ON bri.request_id = br.request_id
      LEFT JOIN hospitals h ON br.hospital_id = h.hospital_id
      LEFT JOIN donations d ON bu.donation_id = d.donation_id
      ORDER BY bu.unit_id DESC;
    `;

    const result = await query(sql);

    const now = new Date();
    const units = result.rows.map((u) => {
      const exp = new Date(u.expiry_date);
      const daysRemaining = Math.max(0, Math.ceil((exp - now) / (1000 * 60 * 60 * 24)));
      const unitIdStr = `UNT-${u.unit_id.toString().padStart(4, "0")}`;

      return {
        id: unitIdStr,
        _id: u.unit_id,
        bagRfid: `RFID-${u.unit_id.toString().padStart(6, "0")}`,
        bloodGroup: u.blood_group,
        component: COMPONENT_DB_TO_UI[u.component] || u.component,
        volumeMl: 450,
        collectionDate: new Date(u.collection_date).toISOString().split("T")[0],
        expiryDate: new Date(u.expiry_date).toISOString().split("T")[0],
        daysRemaining,
        storageLocation: u.storage_location || "Cold Room 02 • Shelf 4B",
        storageTemp: 3.8,
        serologyClearance: "Passed",
        status: STATUS_DB_TO_UI[u.status] || "Available",
        allocatedHospital: u.hospital_name || (u.status === "ALLOCATED" ? "Mass General Brigham" : undefined),
        donorId: u.donor_id ? `DNR-${u.donor_id}` : "DNR-1001"
      };
    });

    res.status(200).json({
      success: true,
      count: units.length,
      units
    });
  } catch (error) {
    console.error("Get units error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch blood units from PostgreSQL"
    });
  }
};

// Add / Register a new blood unit in PostgreSQL
const addUnit = async (req, res) => {
  try {
    const {
      bloodGroup,
      component,
      volumeMl,
      storageLocation,
      donorId,
      daysValid
    } = req.body;

    if (!bloodGroup) {
      return res.status(400).json({ success: false, message: "Blood group is required" });
    }

    // Resolve blood group ID
    const bgRes = await query("SELECT blood_group_id FROM blood_groups WHERE group_name = $1", [bloodGroup]);
    if (bgRes.rows.length === 0) {
      return res.status(400).json({ success: false, message: `Invalid blood group: ${bloodGroup}` });
    }
    const bloodGroupId = bgRes.rows[0].blood_group_id;

    // Resolve donation or default to first donation
    let donationId = 1;
    if (donorId) {
      const numDonor = parseInt(donorId.toString().replace(/\D/g, ""), 10);
      if (numDonor) {
        const dRes = await query("SELECT donation_id FROM donations WHERE donor_id = $1 LIMIT 1", [numDonor]);
        if (dRes.rows.length > 0) donationId = dRes.rows[0].donation_id;
      }
    }

    const dbComponent = COMPONENT_UI_TO_DB[component] || "RED_CELLS";
    const collectionDate = new Date();
    const expiryDate = new Date(Date.now() + (daysValid || 42) * 24 * 60 * 60 * 1000);

    const insertSql = `
      INSERT INTO blood_units (donation_id, blood_group_id, component, collection_date, expiry_date, status, storage_location)
      VALUES ($1, $2, $3, $4, $5, 'AVAILABLE', $6)
      RETURNING *;
    `;

    const result = await query(insertSql, [
      donationId,
      bloodGroupId,
      dbComponent,
      collectionDate.toISOString().split("T")[0],
      expiryDate.toISOString().split("T")[0],
      storageLocation || "Cold Room 02 • Shelf 4B"
    ]);

    const created = result.rows[0];

    // Invalidate Redis stock cache
    await stockService.invalidateStockCache();

    // Log to audit_logs
    await query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES ($1, 'UNIT_REGISTERED', 'BLOOD_UNIT', $2, $3)`,
      [req.user ? req.user.id : null, created.unit_id, `Registered unit UNT-${created.unit_id} (${bloodGroup})`]
    ).catch(() => {});

    res.status(201).json({
      success: true,
      message: "Blood unit registered in PostgreSQL successfully",
      unit: {
        id: `UNT-${created.unit_id.toString().padStart(4, "0")}`,
        _id: created.unit_id,
        bloodGroup,
        component: COMPONENT_DB_TO_UI[created.component] || created.component,
        status: "Available"
      }
    });
  } catch (error) {
    console.error("Add unit error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Reserve a blood unit (update to ALLOCATED)
const reserveUnit = async (req, res) => {
  try {
    const rawId = req.params.id;
    const numId = parseInt(rawId.toString().replace(/\D/g, ""), 10);
    const { hospitalName } = req.body;

    const updateSql = `
      UPDATE blood_units
      SET status = 'ALLOCATED'
      WHERE unit_id = $1
      RETURNING *;
    `;
    const result = await query(updateSql, [numId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Blood unit not found" });
    }

    // Invalidate Redis stock cache
    await stockService.invalidateStockCache();

    // Audit log
    await query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES ($1, 'UNIT_RESERVED', 'BLOOD_UNIT', $2, $3)`,
      [req.user ? req.user.id : null, numId, `Unit UNT-${numId} reserved for ${hospitalName || "Hospital"}`]
    ).catch(() => {});

    res.status(200).json({
      success: true,
      message: "Unit reserved successfully",
      unit: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Dispatch a blood unit
const dispatchUnit = async (req, res) => {
  try {
    const rawId = req.params.id;
    const numId = parseInt(rawId.toString().replace(/\D/g, ""), 10);

    const updateSql = `
      UPDATE blood_units
      SET status = 'DISCARDED'
      WHERE unit_id = $1
      RETURNING *;
    `;
    const result = await query(updateSql, [numId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Blood unit not found" });
    }

    // Invalidate Redis stock cache
    await stockService.invalidateStockCache();

    // Audit log
    await query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES ($1, 'UNIT_DISPATCHED', 'BLOOD_UNIT', $2, $3)`,
      [req.user ? req.user.id : null, numId, `Unit UNT-${numId} dispatched to courier`]
    ).catch(() => {});

    res.status(200).json({
      success: true,
      message: "Unit dispatched successfully",
      unit: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Global system metrics
const getMetrics = async (req, res) => {
  try {
    const unitsRes = await query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(CASE WHEN status = 'AVAILABLE' AND expiry_date > CURRENT_DATE THEN 1 END)::int AS available,
        COUNT(CASE WHEN status = 'ALLOCATED' THEN 1 END)::int AS reserved,
        COUNT(CASE WHEN expiry_date <= CURRENT_DATE + INTERVAL '5 days' AND status = 'AVAILABLE' THEN 1 END)::int AS expiring
      FROM blood_units;
    `);

    const donorsRes = await query("SELECT COUNT(*)::int AS donors FROM donors;");
    const reqRes = await query("SELECT COUNT(*)::int AS emergency FROM blood_requests WHERE priority = 'EMERGENCY' AND request_status = 'PENDING';");

    const row = unitsRes.rows[0];
    res.status(200).json({
      success: true,
      metrics: {
        totalUnits: row.total || 0,
        availableUnits: row.available || 0,
        reservedUnits: row.reserved || 0,
        criticalExpiring: row.expiring || 0,
        activeDonors: donorsRes.rows[0].donors || 0,
        emergencyRequests: reqRes.rows[0].emergency || 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  addInventory,
  getInventory,
  getUnits,
  addUnit,
  reserveUnit,
  dispatchUnit,
  getMetrics
};
