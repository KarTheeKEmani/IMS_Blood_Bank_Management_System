const mongoose = require("mongoose");

const bloodRequestSchema = new mongoose.Schema(
  {
    requestId: {
      type: String,
      unique: true,
      trim: true
    },
    patientName: {
      type: String,
      trim: true,
      default: "Clinical Patient"
    },
    hospital: {
      type: String,
      trim: true
    },
    hospitalName: {
      type: String,
      trim: true
    },
    department: {
      type: String,
      trim: true,
      default: "Emergency Triage"
    },
    bloodGroup: {
      type: String,
      required: true,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
    },
    component: {
      type: String,
      default: "Packed Red Blood Cells"
    },
    units: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Units must be a whole number"
      }
    },
    unitsRequested: {
      type: Number
    },
    unitsAllocated: {
      type: Number,
      default: 0
    },
    priority: {
      type: String,
      enum: ["Emergency", "Urgent", "Routine"],
      default: "Routine"
    },
    contact: {
      type: String,
      trim: true,
      default: "+1 (555) 010-0900"
    },
    leadPhysician: {
      type: String,
      trim: true,
      default: "Attending Specialist"
    },
    destinationColdVault: {
      type: String,
      trim: true,
      default: "Trauma Cold Vault Alpha"
    },
    requestTimestamp: {
      type: String
    },
    status: {
      type: String,
      enum: [
        "Pending", "Approved", "Rejected", "Completed",
        "Pending Allocation", "Cross-Matched", "Dispatched", "Delivered", "Cancelled"
      ],
      default: "Pending Allocation"
    }
  },
  { timestamps: true }
);

bloodRequestSchema.pre("save", function () {
  if (!this.hospital && this.hospitalName) {
    this.hospital = this.hospitalName;
  }
  if (!this.hospitalName && this.hospital) {
    this.hospitalName = this.hospital;
  }
  if (!this.units && this.unitsRequested) {
    this.units = this.unitsRequested;
  }
  if (!this.unitsRequested && this.units) {
    this.unitsRequested = this.units;
  }
  if (!this.requestId) {
    this.requestId = `REQ-${Math.floor(1000 + Math.random() * 9000)}`;
  }
  if (!this.requestTimestamp) {
    this.requestTimestamp = "Just now";
  }
});

module.exports = mongoose.model("BloodRequest", bloodRequestSchema);
