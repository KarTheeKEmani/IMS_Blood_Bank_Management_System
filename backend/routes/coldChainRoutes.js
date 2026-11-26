const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { staffOnly } = require("../middleware/roleMiddleware");

let coldChainSensors = [
  {
    deviceId: "DEV-VAULT-01A",
    vaultName: "Cold Vault Alpha",
    zone: "Zone 1 (RBC Storage)",
    currentTemp: 3.8,
    targetTempRange: "2.0°C - 6.0°C",
    status: "Optimal",
    batteryPct: 98,
    lastUpdated: "Live (just now)"
  },
  {
    deviceId: "DEV-VAULT-02B",
    vaultName: "Platelet Agitator Beta",
    zone: "Zone 2 (Agitator Bank)",
    currentTemp: 21.4,
    targetTempRange: "20.0°C - 24.0°C",
    status: "Optimal",
    batteryPct: 95,
    lastUpdated: "Live (just now)"
  },
  {
    deviceId: "DEV-CRYO-03",
    vaultName: "Plasma Deep-Freeze Gamma",
    zone: "Zone 3 (Cryo Vault)",
    currentTemp: -24.2,
    targetTempRange: "Below -20.0°C",
    status: "Optimal",
    batteryPct: 91,
    lastUpdated: "Live (just now)"
  },
  {
    deviceId: "DEV-TRANSIT-T4",
    vaultName: "Transit Pod Echo",
    zone: "Rapid Response Courier",
    currentTemp: 4.9,
    targetTempRange: "2.0°C - 8.0°C",
    status: "Optimal",
    batteryPct: 84,
    lastUpdated: "Live (just now)"
  }
];

// Get all cold chain sensors
router.get("/", (req, res) => {
  res.json({
    success: true,
    count: coldChainSensors.length,
    telemetry: coldChainSensors
  });
});

// Update temperature (staff only)
router.patch("/:deviceId", authMiddleware, staffOnly, (req, res) => {
  const { currentTemp, status } = req.body;
  const sensor = coldChainSensors.find(s => s.deviceId === req.params.deviceId);
  if (sensor) {
    if (currentTemp !== undefined) sensor.currentTemp = currentTemp;
    if (status !== undefined) sensor.status = status;
    sensor.lastUpdated = "Live (just now)";
    return res.json({ success: true, device: sensor });
  }
  res.status(404).json({ success: false, message: "Sensor device not found" });
});

module.exports = router;
