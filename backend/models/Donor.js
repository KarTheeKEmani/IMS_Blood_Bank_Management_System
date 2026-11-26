const mongoose = require("mongoose");

const donorSchema = new mongoose.Schema(
  {
    donorId: {
      type: String,
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    fullName: {
      type: String,
      trim: true
    },
    age: {
      type: Number,
      default: 29
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other", "Unspecified"],
      default: "Unspecified"
    },
    bloodGroup: {
      type: String,
      required: true,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    contactPhone: {
      type: String,
      trim: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    hemoglobinLevel: {
      type: Number,
      default: 14.5
    },
    totalDonations: {
      type: Number,
      default: 1
    },
    lastDonationDate: {
      type: String
    },
    nextEligibleDate: {
      type: String
    },
    eligibility: {
      type: String,
      default: "Eligible"
    }
  },
  { timestamps: true }
);

// Auto-fill aliases before saving
donorSchema.pre("save", function () {
  if (!this.fullName && this.name) {
    this.fullName = this.name;
  }
  if (!this.name && this.fullName) {
    this.name = this.fullName;
  }
  if (!this.contactPhone && this.phone) {
    this.contactPhone = this.phone;
  }
  if (!this.phone && this.contactPhone) {
    this.phone = this.contactPhone;
  }
  if (!this.contactEmail && this.email) {
    this.contactEmail = this.email;
  }
  if (!this.email && this.contactEmail) {
    this.email = this.contactEmail;
  }
  if (!this.donorId) {
    this.donorId = `DNR-${Math.floor(1000 + Math.random() * 9000)}`;
  }
});

module.exports = mongoose.model("Donor", donorSchema);
