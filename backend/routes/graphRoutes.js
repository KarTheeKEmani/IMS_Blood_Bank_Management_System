const express = require("express");
const router = express.Router();
const graphService = require("../services/graphService");
const stockService = require("../services/stockService");
const { query, getDialect } = require("../config/dbAdapter");
const authMiddleware = require("../middleware/authMiddleware");
const { staffOnly } = require("../middleware/roleMiddleware");

// Execute arbitrary SQL against the active database (staff only)
router.post("/sql", authMiddleware, staffOnly, async (req, res) => {
  try {
    const { sql, params } = req.body;
    if (!sql) {
      return res.status(400).json({ success: false, message: "SQL statement is required" });
    }
    const result = await query(sql, params || []);
    res.json({
      success: true,
      dialect: getDialect(),
      source: "MongoDB Collections (Queried with SQL Syntax)",
      rowCount: result.rowCount,
      rows: result.rows
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Get Neo4j Graph summary stats
router.get("/summary", async (req, res) => {
  try {
    const summary = await graphService.getGraphSummary();
    res.json({ success: true, summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Find eligible donors matching a blood group from Neo4j
router.get("/eligible-donors/:bloodGroupId", async (req, res) => {
  try {
    const donors = await graphService.findEligibleDonors(req.params.bloodGroupId);
    res.json({
      success: true,
      bloodGroupId: req.params.bloodGroupId,
      count: donors.length,
      donors
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get hospital requests from Neo4j
router.get("/hospital-requests", async (req, res) => {
  try {
    const requests = await graphService.getHospitalRequests();
    res.json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get requested blood groups from Neo4j
router.get("/requested-blood-groups", async (req, res) => {
  try {
    const items = await graphService.getRequestedBloodGroups();
    res.json({
      success: true,
      count: items.length,
      items
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get Redis stock cache status
router.get("/stock", async (req, res) => {
  try {
    const data = await stockService.getBloodStock();
    res.json({
      success: true,
      ...data
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
