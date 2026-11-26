const { initAdapter, getDialect } = require("./dbAdapter");
const { connectRedis } = require("./redis");
const { driver } = require("./neo4j");

const connectDB = async () => {
  console.log("------------------------------------------");
  console.log("Initializing BBMS Multi-Database Services...");
  
  // 1. Primary Relational / SQL Store (MongoDB-as-SQL or PostgreSQL)
  try {
    await initAdapter();
    console.log(`[Primary Database] Mode: ${getDialect().toUpperCase()}`);
  } catch (dbErr) {
    console.error("[Primary Database] Connection Failed:", dbErr.message);
    throw dbErr;
  }

  // 2. Redis Cache
  try {
    const redis = await connectRedis();
    await redis.ping();
    console.log("[Redis Cache] Connected: Port 6379 Active");
  } catch (redisErr) {
    console.warn("[Redis Cache] Warning (running without cache):", redisErr.message);
  }

  // 3. Neo4j Graph Network
  try {
    const serverInfo = await driver.getServerInfo();
    console.log(`[Neo4j Graph] Connected: ${serverInfo.address} (${serverInfo.agent})`);
  } catch (neoErr) {
    console.warn("[Neo4j Graph] Warning (graph queries disabled):", neoErr.message);
  }

  console.log("------------------------------------------");
};

module.exports = connectDB;
