const express = require("express");
const router = express.Router();
const { query } = require("../config/dbAdapter");

// Blood compatibility mapping: Recipient -> Can receive from
const COMPATIBILITY_MAP = {
  "O-": ["O-"],
  "O+": ["O+", "O-"],
  "A-": ["A-", "O-"],
  "A+": ["A+", "A-", "O+", "O-"],
  "B-": ["B-", "O-"],
  "B+": ["B+", "B-", "O+", "O-"],
  "AB-": ["AB-", "A-", "B-", "O-"],
  "AB+": ["AB+", "AB-", "A+", "A-", "B+", "B-", "O+", "O-"]
};

const COMPONENT_DB_TO_UI = {
  WHOLE_BLOOD: "Whole Blood",
  RED_CELLS: "Packed Red Blood Cells",
  PLASMA: "Fresh Frozen Plasma",
  PLATELETS: "Platelet Concentrate"
};

/**
 * Public Search for Blood Units across Database
 * Query parameters: bloodGroup, component, city
 */
router.get("/search", async (req, res) => {
  try {
    const { bloodGroup, component, city } = req.query;

    const sql = `
      SELECT
        bu.unit_id,
        bg.group_name AS blood_group,
        bu.component,
        bu.status,
        bu.collection_date,
        bu.expiry_date,
        bu.storage_location,
        h.name AS hospital_name,
        h.address AS hospital_address,
        h.phone AS hospital_phone
      FROM blood_units bu
      JOIN blood_groups bg ON bu.blood_group_id = bg.blood_group_id
      LEFT JOIN hospitals h ON h.hospital_id = 1
      WHERE bu.status = 'AVAILABLE'
      ORDER BY bu.unit_id ASC;
    `;

    const result = await query(sql);

    let matchingUnits = result.rows.map(u => ({
      id: `UNT-${u.unit_id.toString().padStart(4, "0")}`,
      bloodGroup: u.blood_group,
      component: COMPONENT_DB_TO_UI[u.component] || u.component,
      status: "Available",
      expiryDate: u.expiry_date ? new Date(u.expiry_date).toISOString().split("T")[0] : "",
      facility: u.hospital_name || "Massachusetts General Hospital",
      address: u.hospital_address || "55 Fruit St, Boston, MA 02114",
      contact: u.hospital_phone || "+1 (617) 726-2000",
      location: u.storage_location || "Central Regional Vault"
    }));

    // Filter by requested blood group or compatible groups
    const requestedBg = bloodGroup ? bloodGroup.replace(/ /g, "+").trim().toUpperCase() : null;
    const compatibleGroups = requestedBg && COMPATIBILITY_MAP[requestedBg] 
      ? COMPATIBILITY_MAP[requestedBg] 
      : (requestedBg ? [requestedBg] : null);

    if (compatibleGroups) {
      matchingUnits = matchingUnits.filter(u => compatibleGroups.includes(u.bloodGroup));
    }

    if (component) {
      const compLower = component.toLowerCase();
      matchingUnits = matchingUnits.filter(u => u.component.toLowerCase().includes(compLower));
    }

    if (city) {
      const cityLower = city.toLowerCase();
      matchingUnits = matchingUnits.filter(u => 
        u.address.toLowerCase().includes(cityLower) || 
        u.facility.toLowerCase().includes(cityLower)
      );
    }

    // Tally by blood group
    const countsByGroup = {};
    matchingUnits.forEach(u => {
      countsByGroup[u.bloodGroup] = (countsByGroup[u.bloodGroup] || 0) + 1;
    });

    res.json({
      success: true,
      query: {
        bloodGroup: requestedBg,
        component: component || "All Components",
        city: city || "All Regions",
        compatibleGroups: compatibleGroups || []
      },
      totalAvailableUnits: matchingUnits.length,
      countsByGroup,
      units: matchingUnits
    });

  } catch (error) {
    console.error("Public search error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * Public Hospital and Facility Directory
 */
router.get("/facilities", async (req, res) => {
  try {
    const sql = "SELECT hospital_id, name, address, phone, email FROM hospitals ORDER BY name ASC;";
    const result = await query(sql);

    res.json({
      success: true,
      count: result.rows.length,
      facilities: result.rows.map(h => ({
        id: h.hospital_id,
        name: h.name,
        address: h.address,
        phone: h.phone,
        email: h.email
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
