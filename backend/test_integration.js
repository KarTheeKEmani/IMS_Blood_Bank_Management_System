const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const connectDB = require('./config/db');

const express = require('express');
const cors = require('cors');

const healthRoutes = require("./routes/healthRoutes");
const authRoutes = require("./routes/authRoutes");
const donorRoutes = require("./routes/donorRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const requestRoutes = require("./routes/requestRoutes");
const coldChainRoutes = require("./routes/coldChainRoutes");
const auditLogRoutes = require("./routes/auditLogRoutes");
const graphRoutes = require("./routes/graphRoutes");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/donors", donorRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/coldchain", coldChainRoutes);
app.use("/api/audit-logs", auditLogRoutes);
app.use("/api/graph", graphRoutes);

async function runTests() {
  await connectDB();

  const server = app.listen(5002, async () => {
    console.log("Integration Test server running on port 5002\n");

    try {
      // 1. Health check
      const hRes = await fetch("http://localhost:5002/api/health");
      const health = await hRes.json();
      console.log("1. Health Check:", health.success ? "PASS" : "FAIL");

      // 2. Auth Login (PostgreSQL)
      const lRes = await fetch("http://localhost:5002/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "supervisor@vitalflow.med", password: "password123" })
      });
      const loginData = await lRes.json();
      console.log("2. PostgreSQL Login:", loginData.success ? `PASS (User: ${loginData.user.name})` : `FAIL (${loginData.message})`);
      const token = loginData.token;
      const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      };

      // 3. Aggregate Inventory & Redis Cache
      const invRes = await fetch("http://localhost:5002/api/inventory");
      const invData = await invRes.json();
      console.log("3. Inventory & Redis Cache:", invData.success && invData.inventory.length === 8 ? `PASS (${invData.inventory.length} blood groups)` : "FAIL");

      // 4. Granular Blood Units from PostgreSQL
      const uRes = await fetch("http://localhost:5002/api/inventory/units");
      const unitsData = await uRes.json();
      console.log("4. PostgreSQL Blood Units:", unitsData.success && unitsData.units.length > 0 ? `PASS (${unitsData.units.length} units)` : "FAIL");

      // 5. Donors from PostgreSQL
      const dRes = await fetch("http://localhost:5002/api/donors", { headers });
      const donorsData = await dRes.json();
      console.log("5. PostgreSQL Donors:", donorsData.success && donorsData.donors.length > 0 ? `PASS (${donorsData.donors.length} donors)` : "FAIL");

      // 6. Hospital Requests from PostgreSQL
      const rRes = await fetch("http://localhost:5002/api/requests");
      const reqsData = await rRes.json();
      console.log("6. PostgreSQL Requests:", reqsData.success && reqsData.requests.length > 0 ? `PASS (${reqsData.requests.length} requests)` : "FAIL");

      // 7. Test Stored Procedure Allocation (allocate_blood_request)
      const pendingReq = reqsData.requests.find(r => r.status === "Pending Allocation") || reqsData.requests[0];
      if (pendingReq) {
        const allocRes = await fetch(`http://localhost:5002/api/requests/${pendingReq.id}/allocate`, {
          method: "PATCH",
          headers
        });
        const allocData = await allocRes.json();
        console.log("7. PostgreSQL Allocation Procedure:", allocData.success ? `PASS (Req: ${pendingReq.id}, allocated: ${allocData.allocation.allocatedUnits})` : `FAIL (${allocData.message})`);
      }

      // 8. Neo4j Graph Queries
      const gRes = await fetch("http://localhost:5002/api/graph/summary");
      const gData = await gRes.json();
      console.log("8. Neo4j Graph Summary:", gData.success ? `PASS (Nodes: ${gData.summary.totalNodes}, Edges: ${gData.summary.totalRelationships})` : "FAIL");

      const gReqsRes = await fetch("http://localhost:5002/api/graph/hospital-requests");
      const gReqs = await gReqsRes.json();
      console.log("9. Neo4j Graph Hospital Requests:", gReqs.success && gReqs.requests.length > 0 ? `PASS (${gReqs.requests.length} graph paths)` : "FAIL");

      // 10. Audit Logs
      const logRes = await fetch("http://localhost:5002/api/audit-logs");
      const logs = await logRes.json();
      console.log("10. PostgreSQL Audit Logs:", logs.success && logs.auditLogs.length > 0 ? `PASS (${logs.auditLogs.length} logs)` : "FAIL");

      console.log("\n==========================================");
      console.log("   ALL INTEGRATION CHECKS COMPLETED!      ");
      console.log("==========================================");

    } catch (err) {
      console.error("Test failed with exception:", err);
    } finally {
      server.close();
      process.exit(0);
    }
  });
}

runTests();
