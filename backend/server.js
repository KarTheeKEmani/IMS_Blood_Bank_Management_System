const path = require("path");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "vitalflow_production_jwt_secret_key_2026";
}

const connectDB = require("./config/db");

// Routes
const healthRoutes = require("./routes/healthRoutes");
const authRoutes = require("./routes/authRoutes");
const donorRoutes = require("./routes/donorRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const requestRoutes = require("./routes/requestRoutes");
const coldChainRoutes = require("./routes/coldChainRoutes");
const auditLogRoutes = require("./routes/auditLogRoutes");
const graphRoutes = require("./routes/graphRoutes");
const publicRoutes = require("./routes/publicRoutes");

const authMiddleware = require("./middleware/authMiddleware");
const roleMiddleware = require("./middleware/roleMiddleware");

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend development server & local clients
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173", "http://127.0.0.1:5174"],
  credentials: true
}));

app.use(express.json());

// API Endpoints
app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/donors", donorRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/coldchain", coldChainRoutes);
app.use("/api/audit-logs", auditLogRoutes);
app.use("/api/graph", graphRoutes);
app.use("/api/public", publicRoutes);

// Protected debug routes
app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({
    success: true,
    message: "You accessed a protected route",
    user: req.user
  });
});

app.get("/api/admin", authMiddleware, roleMiddleware("admin", "Supervisor", "Blood Bank Supervisor"), (req, res) => {
  res.json({
    success: true,
    message: "Welcome Admin / Supervisor",
    user: req.user
  });
});

// Serve frontend static build if dist directory exists
const distPath = path.join(__dirname, "../dist");
app.use(express.static(distPath));

// SPA catch-all for frontend routing (if accessing port 5000 in production)
app.use((req, res, next) => {
  if (req.path.startsWith("/api")) {
    return next();
  }
  res.sendFile(path.join(distPath, "index.html"), (err) => {
    if (err) {
      res.send("Blood Bank API is running. Start the frontend Vite server or run 'npm run build'.");
    }
  });
});

// Start Server with Multi-Database architecture
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log("==========================================");
      console.log("   VitalFlow Blood Bank API & Server      ");
      console.log("   Backends: PostgreSQL + Redis + Neo4j  ");
      console.log(`   Running on http://localhost:${PORT}    `);
      console.log("==========================================");
    });
  })
  .catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  });
