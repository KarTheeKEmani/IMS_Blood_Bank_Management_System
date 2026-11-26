const mongoose = require("mongoose");

const coldChainSchema = new mongoose.Schema(
  {
    deviceId: { type: String, required: true, unique: true },
    vaultName: { type: String, required: true },
    zone: { type: String, required: true },
    currentTemp: { type: Number, required: true },
    targetTempRange: { type: String, required: true },
    status: {
      type: String,
      enum: ["Optimal", "Warning", "Critical"],
      default: "Optimal"
    },
    batteryPct: { type: Number, default: 98 },
    lastUpdated: { type: String, default: "Live (10s ago)" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("ColdChain", coldChainSchema);

