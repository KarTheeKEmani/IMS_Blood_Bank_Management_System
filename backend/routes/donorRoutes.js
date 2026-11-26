const express = require("express");
const router = express.Router();

const { addDonor, getDonors } = require("../controllers/donorController");
const authMiddleware = require("../middleware/authMiddleware");
const { staffOnly } = require("../middleware/roleMiddleware");

// View all donors
router.get("/", authMiddleware.optional, getDonors);

// Add a donor (staff login required)
router.post("/", authMiddleware, staffOnly, addDonor);

module.exports = router;
