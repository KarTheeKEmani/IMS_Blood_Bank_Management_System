const { query } = require("../config/dbAdapter");
const { syncDonorToGraph } = require("../services/graphService");
const bcrypt = require("bcryptjs");

// View all donors from PostgreSQL
const getDonors = async (req, res) => {
  try {
    const sql = `
      SELECT
        d.donor_id,
        u.name AS full_name,
        u.email,
        u.phone,
        bg.group_name AS blood_group,
        d.blood_group_id,
        d.address AS city,
        d.last_donation_date,
        d.eligibility_status,
        COALESCE(ds.hemoglobin_level, 14.2) AS hemoglobin_level,
        COALESCE(dn.donations_count, 1) AS total_donations
      FROM donors d
      JOIN users u ON d.user_id = u.user_id
      JOIN blood_groups bg ON d.blood_group_id = bg.blood_group_id
      LEFT JOIN donor_screenings ds ON d.donor_id = ds.donor_id
      LEFT JOIN donations dn ON d.donor_id = dn.donor_id
      ORDER BY d.donor_id DESC;
    `;

    const result = await query(sql);

    const donors = result.rows.map(d => {
      let eligibility = "Eligible";
      if (d.eligibility_status === "INELIGIBLE") {
        eligibility = "Deferred (Temporary)";
      } else if (d.eligibility_status === "PENDING") {
        eligibility = "Cooldown Period";
      }

      const lastDate = d.last_donation_date 
        ? new Date(d.last_donation_date).toISOString().split("T")[0] 
        : new Date().toISOString().split("T")[0];
      
      const nextEligible = new Date(Date.now() + 56 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

      return {
        id: `DNR-${d.donor_id}`,
        _id: d.donor_id,
        fullName: d.full_name,
        name: d.full_name,
        bloodGroup: d.blood_group,
        contactEmail: d.email || "",
        contactPhone: d.phone || "+1 (555) 000-0000",
        city: d.city || "Boston, MA",
        hemoglobinLevel: parseFloat(d.hemoglobin_level) || 14.2,
        totalDonations: d.total_donations || 1,
        lastDonationDate: lastDate,
        nextEligibleDate: nextEligible,
        eligibility
      };
    });

    res.status(200).json({
      success: true,
      count: donors.length,
      donors
    });
  } catch (error) {
    console.error("Get donors error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch donors from PostgreSQL"
    });
  }
};

// Add a new donor into PostgreSQL + Neo4j Graph
const addDonor = async (req, res) => {
  try {
    const {
      name,
      fullName,
      bloodGroup,
      phone,
      contactPhone,
      email,
      contactEmail,
      city,
      hemoglobinLevel
    } = req.body;

    const donorName = (fullName || name || "").trim();
    const donorPhone = contactPhone || phone || "+1 (555) 000-0000";
    const donorEmail = (contactEmail || email || `donor_${Date.now()}@vitalflow.med`).trim().toLowerCase();

    if (!donorName || !bloodGroup) {
      return res.status(400).json({
        success: false,
        message: "Donor name and blood group are required"
      });
    }

    // 1. Resolve blood group
    const bgRes = await query("SELECT blood_group_id FROM blood_groups WHERE group_name = $1", [bloodGroup]);
    if (bgRes.rows.length === 0) {
      return res.status(400).json({ success: false, message: `Invalid blood group: ${bloodGroup}` });
    }
    const bloodGroupId = bgRes.rows[0].blood_group_id;

    // 2. Create or find user
    let userId;
    const userRes = await query("SELECT user_id FROM users WHERE LOWER(email) = $1", [donorEmail]);
    if (userRes.rows.length > 0) {
      userId = userRes.rows[0].user_id;
    } else {
      const pwdHash = await bcrypt.hash("password123", 10);
      const newUser = await query(
        `INSERT INTO users (name, email, password_hash, role, phone)
         VALUES ($1, $2, $3, 'DONOR', $4)
         RETURNING user_id`,
        [donorName, donorEmail, pwdHash, donorPhone]
      );
      userId = newUser.rows[0].user_id;
    }

    // 3. Insert into donors table
    const donorInsertSql = `
      INSERT INTO donors (user_id, blood_group_id, address, eligibility_status, last_donation_date)
      VALUES ($1, $2, $3, 'ELIGIBLE', CURRENT_DATE)
      RETURNING *;
    `;
    const donorRes = await query(donorInsertSql, [userId, bloodGroupId, city || "Boston, MA"]);
    const newDonor = donorRes.rows[0];

    // 4. Insert screening record
    const hLevel = hemoglobinLevel !== undefined ? Number(hemoglobinLevel) : 14.2;
    await query(
      `INSERT INTO donor_screenings (donor_id, hemoglobin_level, blood_pressure, eligibility_status)
       VALUES ($1, $2, '120/80', 'ELIGIBLE')`,
      [newDonor.donor_id, hLevel]
    ).catch(() => {});

    // 5. Sync to Neo4j Graph
    await syncDonorToGraph(newDonor.donor_id, bloodGroupId, "ELIGIBLE");

    // 6. Record in audit_logs
    await query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES ($1, 'DONOR_REGISTERED', 'DONOR', $2, $3)`,
      [req.user ? req.user.id : null, newDonor.donor_id, `Registered donor ${donorName} (${bloodGroup})`]
    ).catch(() => {});

    const formattedDonor = {
      id: `DNR-${newDonor.donor_id}`,
      _id: newDonor.donor_id,
      fullName: donorName,
      name: donorName,
      bloodGroup,
      contactEmail: donorEmail,
      contactPhone: donorPhone,
      city: city || "Boston, MA",
      hemoglobinLevel: hLevel,
      totalDonations: 1,
      lastDonationDate: new Date().toISOString().split("T")[0],
      nextEligibleDate: new Date(Date.now() + 56 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      eligibility: "Eligible"
    };

    res.status(201).json({
      success: true,
      message: "Donor added to PostgreSQL & synced to Neo4j successfully",
      donor: formattedDonor
    });

  } catch (error) {
    console.error("Add donor error:", error.message);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getDonors,
  addDonor
};
