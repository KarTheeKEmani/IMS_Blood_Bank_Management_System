const postgres = require("./postgres");
const mongoSql = require("./mongoSql");
require("dotenv").config();

// Supported dialects: 'mongodb_sql' (MongoDB stored, queried as SQL) | 'postgres' (PostgreSQL)
const dialect = process.env.DB_DIALECT || "mongodb_sql";

let isReady = false;

async function initAdapter() {
  if (isReady) return;
  if (dialect === "mongodb_sql") {
    await mongoSql.initMongoSql();
    console.log("[DB Adapter] Active Dialect: MongoDB Document Store with ANSI SQL Query Engine");
  } else {
    console.log("[DB Adapter] Active Dialect: PostgreSQL 18 Relational SQL Engine");
  }
  isReady = true;
}

const query = async (text, params) => {
  if (!isReady) {
    await initAdapter();
  }
  if (dialect === "mongodb_sql") {
    return await mongoSql.query(text, params);
  } else {
    return await postgres.query(text, params);
  }
};

module.exports = {
  query,
  initAdapter,
  getDialect: () => dialect
};
