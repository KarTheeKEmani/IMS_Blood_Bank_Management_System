const express = require("express");
const router = express.Router();

const {
  createRequest,
  getRequests,
  allocateRequest,
  updateRequestStatus
} = require("../controllers/requestController");
const authMiddleware = require("../middleware/authMiddleware");
const { staffOnly } = require("../middleware/roleMiddleware");

// Any user or authenticated staff can view requests
router.get("/", getRequests);

// Create request (staff only)
router.post("/", authMiddleware, staffOnly, createRequest);

// Allocate request (staff only)
router.patch("/:id/allocate", authMiddleware, staffOnly, allocateRequest);

// Update status (staff only)
router.patch("/:id/status", authMiddleware, staffOnly, updateRequestStatus);

module.exports = router;
