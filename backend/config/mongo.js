const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
require("dotenv").config();

let mongodInstance = null;
let isConnected = false;

async function connectMongo() {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  let mongoUri = process.env.MONGO_URI;

  // If no external MONGO_URI or connection to default 27017 fails, launch embedded local MongoDB
  if (!mongoUri || mongoUri.includes("27017")) {
    try {
      // Try connecting to local mongo instance first
      await mongoose.connect(mongoUri || "mongodb://127.0.0.1:27017/blood_bank_db", {
        serverSelectionTimeoutMS: 2000
      });
      isConnected = true;
      console.log("[MongoDB] Connected to local MongoDB instance: 127.0.0.1:27017/blood_bank_db");
      return mongoose.connection;
    } catch (e) {
      // Launch embedded MongoDB instance with data persistence
      if (!mongodInstance) {
        mongodInstance = await MongoMemoryServer.create({
          instance: {
            dbName: "blood_bank_db",
            storageEngine: "wiredTiger"
          }
        });
      }
      mongoUri = mongodInstance.getUri();
      console.log(`[MongoDB] Started dedicated embedded MongoDB engine: ${mongoUri}`);
    }
  }

  await mongoose.connect(mongoUri);
  isConnected = true;
  console.log("[MongoDB] Database Connected Successfully");
  return mongoose.connection;
}

function getDb() {
  return mongoose.connection.db;
}

module.exports = {
  connectMongo,
  getDb,
  mongoose
};
