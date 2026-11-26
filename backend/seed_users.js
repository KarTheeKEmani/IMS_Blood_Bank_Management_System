const bcrypt = require("bcryptjs");
const { pool } = require("./config/postgres");

async function seedProfiles() {
  const hash = await bcrypt.hash("password123", 10);
  
  const users = [
    ["Dr. Arthur Vance", "cmo@boston-health.org", hash, "ADMIN", "+16175550199"],
    ["Dr. Sarah Chen", "supervisor@vitalflow.med", hash, "ADMIN", "+16175550101"],
    ["Elena Rostova", "triage@massgeneral.org", hash, "HOSPITAL", "+16175550155"],
    ["System Administrator", "admin@vitalflow.med", hash, "ADMIN", "+16175550100"]
  ];

  for (const [name, email, pwdHash, role, phone] of users) {
    const existing = await pool.query("SELECT user_id FROM users WHERE LOWER(email) = $1", [email.toLowerCase()]);
    if (existing.rows.length === 0) {
      await pool.query(
        "INSERT INTO users (name, email, password_hash, role, phone) VALUES ($1, $2, $3, $4, $5)",
        [name, email.toLowerCase(), pwdHash, role, phone]
      );
      console.log(`Created user: ${email}`);
    } else {
      await pool.query(
        "UPDATE users SET password_hash = $1 WHERE user_id = $2",
        [pwdHash, existing.rows[0].user_id]
      );
      console.log(`Updated user password: ${email}`);
    }
  }

  await pool.end();
}

seedProfiles().then(() => console.log("Profile users verified successfully.")).catch(console.error);
