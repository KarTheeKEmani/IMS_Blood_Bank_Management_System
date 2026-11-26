const mongoose = require("mongoose");

const bloodUnitSchema = new mongoose.Schema(
  {
    unitId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    bagRfid: {
      type: String,
      required: true,
      trim: true
    },
    bloodGroup: {
      type: String,
      required: true,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
    },
    component: {
      type: String,
      required: true,
      default: "Packed Red Blood Cells"
    },
    volumeMl: {
      type: Number,
      required: true,
      default: 450
    },
    collectionDate: {
      type: String,
      default: () => new Date().toISOString().split("T")[0]
    },
    expiryDate: {
      type: String,
      default: () => new Date(Date.now() + 42 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
    },
    daysRemaining: {
      type: Number,
      default: 42
    },
    storageLocation: {
      type: String,
      default: "Vault Alpha • Shelf 1A"
    },
    storageTemp: {
      type: Number,
      default: 3.8
    },
    serologyClearance: {
      type: String,
      enum: ["Passed", "Pending PCR", "In Screening"],
      default: "Passed"
    },
    status: {
      type: String,
      enum: ["Available", "Reserved", "Dispatched", "Quarantined", "Testing"],
      default: "Available"
    },
    allocatedHospital: {
      type: String,
      default: ""
    },
    donorId: {
      type: String,
      default: "DNR-1000"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("BloodUnit", bloodUnitSchema);

