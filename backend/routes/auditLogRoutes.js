const express = require("express");
const router = express.Router();
const { query } = require("../config/dbAdapter");
const authMiddleware = require("../middleware/authMiddleware");
const { staffOnly } = require("../middleware/roleMiddleware");

// Get recent audit logs from PostgreSQL
router.get("/", async (req, res) => {
  try {
    const sql = `
      SELECT
        a.audit_id,
        a."timestamp",
        a.action,
        a.entity_type,
        a.entity_id,
        a.details,
        COALESCE(u.name, 'Clinical Operator') AS actor,
        COALESCE(u.role, 'Staff') AS actor_role
      FROM audit_logs a
      LEFT JOIN users u ON a.user_id = u.user_id
      ORDER BY a."timestamp" DESC
      LIMIT 100;
    `;

    const result = await query(sql);

    const logs = result.rows.map(l => {
      const timeStr = l.timestamp ? new Date(l.timestamp).toTimeString().split(" ")[0] : "12:00:00";
      return {
        id: `LOG-${l.audit_id}`,
        _id: l.audit_id,
        timestamp: timeStr,
        action: l.action,
        actor: l.actor,
        actorRole: l.actor_role,
        unitId: l.entity_id ? `UNT-${l.entity_id}` : undefined,
        notes: l.details || "System event recorded in PostgreSQL"
      };
    });

    res.json({
      success: true,
      count: logs.length,
      auditLogs: logs
    });
  } catch (error) {
    console.error("Audit logs query error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Post an audit log into PostgreSQL (staff only)
router.post("/", authMiddleware, staffOnly, async (req, res) => {
  try {
    const { action, actor, actorRole, notes, unitId } = req.body;
    const numUnit = unitId ? parseInt(unitId.toString().replace(/\D/g, ""), 10) : null;

    const sql = `
      INSERT INTO audit_logs (action, entity_type, entity_id, details)
      VALUES ($1, 'MANUAL_ENTRY', $2, $3)
      RETURNING *;
    `;

    const result = await query(sql, [action || "SYSTEM_ACTION", numUnit, notes || "Manual audit entry"]);
    const log = result.rows[0];

    res.status(201).json({
      success: true,
      auditLog: {
        id: `LOG-${log.audit_id}`,
        timestamp: new Date().toTimeString().split(" ")[0],
        action: log.action,
        actor: actor || "Clinical Operator",
        actorRole: actorRole || "Staff",
        notes: log.details
      }
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;
