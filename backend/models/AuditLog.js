const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    logId: { type: String, unique: true },
    timestamp: { type: String, required: true },
    action: { type: String, required: true },
    actor: { type: String, required: true },
    actorRole: { type: String, required: true },
    unitId: { type: String },
    notes: { type: String, required: true }
  },
  { timestamps: true }
);

auditLogSchema.pre("save", function () {
  if (!this.logId) {
    this.logId = `AUD-${Math.floor(100 + Math.random() * 900)}`;
  }
});

module.exports = mongoose.model("AuditLog", auditLogSchema);

