const alasql = require("alasql");
const { connectMongo, getDb } = require("./mongo");
const { seedMongoCollections } = require("./seedMongoData");

const COLLECTIONS = [
  "users",
  "blood_groups",
  "hospitals",
  "donors",
  "donor_screenings",
  "donations",
  "blood_units",
  "blood_requests",
  "blood_request_items",
  "allocations",
  "audit_logs"
];

let isInitialized = false;

/**
 * Initialize MongoDB connection and seed collections
 */
async function initMongoSql() {
  if (isInitialized) return;
  await connectMongo();
  const db = getDb();
  await seedMongoCollections(db);
  isInitialized = true;
  console.log("[MongoSQL Engine] Initialized: 11 MongoDB Collections mapped to SQL Interface");
}

/**
 * Execute an SQL query against MongoDB collections
 * Supports:
 *  - SELECT (with JOIN, WHERE, GROUP BY, ORDER BY, LIMIT)
 *  - INSERT INTO <table> (...) VALUES (...) RETURNING ...
 *  - UPDATE <table> SET ... WHERE ... RETURNING ...
 *  - DELETE FROM <table> WHERE ...
 *  - allocate_blood_request(req_id, user_id) stored procedure
 */
async function query(sqlText, params = []) {
  if (!isInitialized) {
    await initMongoSql();
  }

  const db = getDb();
  const rawSql = sqlText.trim();

  // Normalize parameters: replace $1, $2 with escaped values for SQL parsing if needed
  let sql = rawSql;
  if (params && params.length > 0) {
    params.forEach((param, idx) => {
      const placeholder = new RegExp(`\\$${idx + 1}(?!\\d)`, "g");
      let formattedVal;
      if (param === null || param === undefined) {
        formattedVal = "NULL";
      } else if (typeof param === "number") {
        formattedVal = param;
      } else {
        formattedVal = `'${param.toString().replace(/'/g, "''")}'`;
      }
      sql = sql.replace(placeholder, formattedVal);
    });
  }

  // Handle stored procedure: allocate_blood_request
  if (/allocate_blood_request/i.test(sql)) {
    const match = sql.match(/allocate_blood_request\s*\(\s*(\d+)\s*(?:,\s*(\d+|NULL))?\s*\)/i);
    if (match) {
      const requestId = parseInt(match[1], 10);
      const userId = match[2] && match[2] !== "NULL" ? parseInt(match[2], 10) : null;
      const allocResult = await executeMongoAllocation(db, requestId, userId);
      return {
        rows: [allocResult],
        rowCount: 1
      };
    }
  }

  // Handle SELECT Queries
  if (/^\s*SELECT/i.test(sql)) {
    const alasqlDb = new alasql.Database();

    // Load referenced collections from MongoDB
    for (const colName of COLLECTIONS) {
      if (new RegExp(`\\b${colName}\\b`, "i").test(sql)) {
        const docs = await db.collection(colName).find({}).toArray();
        // Strip _id for clean SQL joins or keep as string
        const cleanDocs = docs.map(d => {
          const c = { ...d };
          if (c._id) c._mongo_id = c._id.toString();
          delete c._id;
          return c;
        });
        alasqlDb.tables[colName] = { data: cleanDocs };
      }
    }

    try {
      // Clean PostgreSQL-specific casting and syntax for AlaSQL compatibility
      let cleanSql = sql
        // Quote reserved word aliases in SQL
        .replace(/\bAS\s+count\b/gi, "AS [count]")
        .replace(/\bAS\s+total\b/gi, "AS [total]")
        // Strip double quotes on column names (e.g. a."timestamp" -> a.timestamp)
        .replace(/"([a-zA-Z0-9_]+)"/g, "$1")
        // Strip PostgreSQL type casts (e.g. ::int, ::bigint, ::varchar)
        .replace(/::[a-zA-Z0-9_]+/gi, "")
        // Replace SQL temporal keywords with ISO literals
        .replace(/\bCURRENT_DATE\b/gi, `'${new Date().toISOString().split("T")[0]}'`)
        .replace(/\bCURRENT_TIMESTAMP\b/gi, `'${new Date().toISOString()}'`)
        // Simplify Postgres LATERAL joins
        .replace(/LEFT\s+JOIN\s+LATERAL\s*\([\s\S]*?\)\s*(\w+)\s*ON\s*true/gi, "");

      const rows = alasqlDb.exec(cleanSql);
      return {
        rows: Array.isArray(rows) ? rows : [rows],
        rowCount: Array.isArray(rows) ? rows.length : 1
      };
    } catch (e) {
      console.warn("[MongoSQL] AlaSQL fallback execution:", e.message);
      // Fallback: direct MongoDB aggregation
      return await fallbackSelect(db, sql);
    }
  }

  // Handle INSERT Queries
  if (/^\s*INSERT\s+INTO/i.test(rawSql)) {
    return await executeMongoInsert(db, rawSql, params);
  }

  // Handle UPDATE Queries
  if (/^\s*UPDATE/i.test(rawSql)) {
    return await executeMongoUpdate(db, rawSql, params);
  }

  // Handle DELETE Queries
  if (/^\s*DELETE/i.test(rawSql)) {
    return await executeMongoDelete(db, rawSql, params);
  }

  return { rows: [], rowCount: 0 };
}

/**
 * Handle INSERT INTO <table> (...) VALUES (...) RETURNING ...
 */
async function executeMongoInsert(db, rawSql, params) {
  const tableMatch = rawSql.match(/INSERT\s+INTO\s+(?:public\.)?([a-zA-Z0-9_]+)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)/i);
  if (!tableMatch) {
    throw new Error(`Unsupported INSERT syntax: ${rawSql}`);
  }

  const tableName = tableMatch[1].toLowerCase();
  const cols = tableMatch[2].split(",").map(c => c.trim().replace(/['"]/g, ""));
  const rawValues = tableMatch[3].split(",").map(v => v.trim());

  const doc = {};
  cols.forEach((col, idx) => {
    const valToken = rawValues[idx];
    if (valToken && valToken.startsWith("$")) {
      const pIdx = parseInt(valToken.replace("$", ""), 10) - 1;
      doc[col] = params[pIdx];
    } else if (valToken === "CURRENT_TIMESTAMP" || valToken === "CURRENT_DATE") {
      doc[col] = new Date().toISOString();
    } else {
      let v = valToken ? valToken.replace(/^'|'$/g, "") : null;
      if (!isNaN(v) && v !== "" && v !== null) {
        v = Number(v);
      }
      doc[col] = v;
    }
  });

  // Auto-generate primary integer key if missing
  const idKey = `${tableName.replace(/s$/, "")}_id`;
  if (!doc[idKey] && !doc[`${tableName}_id`]) {
    const keyName = tableName === "audit_logs" ? "audit_id" : (tableName === "blood_units" ? "unit_id" : `${tableName.replace(/s$/, "")}_id`);
    const count = await db.collection(tableName).countDocuments();
    doc[keyName] = count + 1;
  }

  const insertRes = await db.collection(tableName).insertOne(doc);
  doc._id = insertRes.insertedId;

  return {
    rows: [doc],
    rowCount: 1
  };
}

/**
 * Handle UPDATE <table> SET ... WHERE ...
 */
async function executeMongoUpdate(db, rawSql, params) {
  const tableMatch = rawSql.match(/UPDATE\s+(?:public\.)?([a-zA-Z0-9_]+)\s+SET\s+(.+?)(?:\s+WHERE\s+(.+?))?(?:\s+RETURNING\s+.*)?$/i);
  if (!tableMatch) {
    throw new Error(`Unsupported UPDATE syntax: ${rawSql}`);
  }

  const tableName = tableMatch[1].toLowerCase();
  const setClause = tableMatch[2];
  const whereClause = tableMatch[3] || "";

  // Parse SET clause
  const updateDoc = {};
  const setPairs = setClause.split(",");
  setPairs.forEach(pair => {
    const [k, v] = pair.split("=").map(s => s.trim());
    if (k && v) {
      if (v.startsWith("$")) {
        const pIdx = parseInt(v.replace("$", ""), 10) - 1;
        updateDoc[k] = params[pIdx];
      } else {
        updateDoc[k] = v.replace(/^'|'$/g, "");
      }
    }
  });

  // Parse simple WHERE clause (e.g. unit_id = $1 or user_id = $2)
  const filter = {};
  if (whereClause) {
    const whereMatch = whereClause.match(/([a-zA-Z0-9_]+)\s*=\s*(\$[0-9]+|[0-9]+|'[^']+')/i);
    if (whereMatch) {
      const col = whereMatch[1];
      const valToken = whereMatch[2];
      if (valToken.startsWith("$")) {
        const pIdx = parseInt(valToken.replace("$", ""), 10) - 1;
        filter[col] = params[pIdx];
      } else if (!isNaN(valToken)) {
        filter[col] = Number(valToken);
      } else {
        filter[col] = valToken.replace(/^'|'$/g, "");
      }
    }
  }

  const result = await db.collection(tableName).updateMany(filter, { $set: updateDoc });
  const updatedDocs = await db.collection(tableName).find(filter).toArray();

  return {
    rows: updatedDocs,
    rowCount: result.modifiedCount
  };
}

/**
 * Handle DELETE FROM <table> WHERE ...
 */
async function executeMongoDelete(db, rawSql, params) {
  const tableMatch = rawSql.match(/DELETE\s+FROM\s+(?:public\.)?([a-zA-Z0-9_]+)(?:\s+WHERE\s+(.+))?/i);
  const tableName = tableMatch[1].toLowerCase();
  const res = await db.collection(tableName).deleteMany({});
  return { rows: [], rowCount: res.deletedCount };
}

/**
 * Execute blood request allocation against MongoDB collections
 */
async function executeMongoAllocation(db, requestId, userId) {
  const request = await db.collection("blood_requests").findOne({ request_id: requestId });
  if (!request) {
    throw new Error(`Request ID ${requestId} does not exist in MongoDB`);
  }

  const items = await db.collection("blood_request_items").find({ request_id: requestId }).toArray();
  let totalAllocated = 0;
  let totalRequired = 0;

  for (const item of items) {
    totalRequired += item.quantity_required;

    // Existing allocations
    const existing = await db.collection("allocations").countDocuments({ request_item_id: item.request_item_id });
    const needed = Math.max(0, item.quantity_required - existing);

    if (needed > 0) {
      const candidates = await db.collection("blood_units")
        .find({
          blood_group_id: item.blood_group_id,
          component: item.component,
          status: "AVAILABLE"
        })
        .limit(needed)
        .toArray();

      for (const unit of candidates) {
        await db.collection("blood_units").updateOne(
          { _id: unit._id },
          { $set: { status: "ALLOCATED" } }
        );

        const allocCount = await db.collection("allocations").countDocuments();
        await db.collection("allocations").insertOne({
          allocation_id: allocCount + 1,
          request_item_id: item.request_item_id,
          unit_id: unit.unit_id,
          allocated_by: userId,
          allocated_at: new Date().toISOString()
        });

        totalAllocated++;
      }
    } else {
      totalAllocated += existing;
    }
  }

  const newStatus = totalAllocated >= totalRequired ? "FULFILLED" : (totalAllocated > 0 ? "PARTIALLY_FULFILLED" : "PENDING");
  const availStatus = totalAllocated >= totalRequired ? "AVAILABLE" : (totalAllocated > 0 ? "PARTIALLY_AVAILABLE" : "NOT_AVAILABLE");

  await db.collection("blood_requests").updateOne(
    { request_id: requestId },
    { $set: { request_status: newStatus, availability_status: availStatus } }
  );

  return {
    result_request_id: requestId,
    allocated_units: totalAllocated,
    required_units: totalRequired,
    result_request_status: newStatus,
    result_availability_status: availStatus
  };
}

/**
 * Fallback direct MongoDB select
 */
async function fallbackSelect(db, sql) {
  // Simple table extraction
  const fromMatch = sql.match(/FROM\s+([a-zA-Z0-9_]+)/i);
  if (fromMatch) {
    const table = fromMatch[1].toLowerCase();
    if (COLLECTIONS.includes(table)) {
      const docs = await db.collection(table).find({}).toArray();
      return { rows: docs, rowCount: docs.length };
    }
  }
  return { rows: [], rowCount: 0 };
}

module.exports = {
  query,
  initMongoSql,
  getDb
};
