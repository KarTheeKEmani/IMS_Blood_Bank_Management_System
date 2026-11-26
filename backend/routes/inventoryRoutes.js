const express = require("express");
const router = express.Router();

const {
  addInventory,
  getInventory,
  getUnits,
  addUnit,
  reserveUnit,
  dispatchUnit,
  getMetrics
} = require("../controllers/inventoryController");

const authMiddleware = require("../middleware/authMiddleware");
const { staffOnly } = require("../middleware/roleMiddleware");

// Public/Semi-public metrics for overview (optional auth or no auth)
router.get("/metrics", getMetrics);

// Units endpoints
router.get("/units", getUnits);
router.post("/units", authMiddleware, staffOnly, addUnit);
router.patch("/units/:id/reserve", authMiddleware, staffOnly, reserveUnit);
router.patch("/units/:id/dispatch", authMiddleware, staffOnly, dispatchUnit);

// Aggregate inventory endpoints
router.post("/", authMiddleware, staffOnly, addInventory);
router.get("/", getInventory);

module.exports = router;
