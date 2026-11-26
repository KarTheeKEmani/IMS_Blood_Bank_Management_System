const { Pool } = require("pg");
const { getDatabaseHost } = require("./getHost");
require("dotenv").config();

const host = process.env.PG_HOST || getDatabaseHost();

const pool = new Pool({
  host,
  port: parseInt(process.env.PG_PORT, 10) || 5432,
  database: process.env.PG_DATABASE || "blood_bank_db",
  user: process.env.PG_USER || "postgres",
  password: process.env.PG_PASSWORD || "keerthi@2007",
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on("error", (err) => {
  console.error("Unexpected error on idle PostgreSQL client", err);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
  host
};
