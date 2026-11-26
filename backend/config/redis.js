const { createClient } = require("redis");
const { getDatabaseHost } = require("./getHost");
require("dotenv").config();

const host = process.env.REDIS_HOST || getDatabaseHost();
const port = parseInt(process.env.REDIS_PORT, 10) || 6379;

const redisClient = createClient({
  url: `redis://${host}:${port}`
});

let isConnected = false;

redisClient.on("error", (err) => {
  console.error("Redis Client Error:", err.message);
});

redisClient.on("connect", () => {
  isConnected = true;
});

const connectRedis = async () => {
  if (!isConnected) {
    try {
      await redisClient.connect();
      isConnected = true;
    } catch (err) {
      console.warn("Redis connection notice:", err.message);
    }
  }
  return redisClient;
};

module.exports = {
  redisClient,
  connectRedis,
  isReady: () => isConnected,
  host
};
