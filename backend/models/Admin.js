// models/SuperAdmin.js
const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },

  password: {
    type: String,
    required: true
  },

  isActive: {
    type: Boolean,
    default: true
  },

  loginOtp: {
    type: String
  },

  loginOtpExpires: {
    type: Date
  },

  resetPasswordOtp: {
    type: String
  },

  resetPasswordOtpExpires: {
    type: Date
  },

  resetPasswordOtpVerified: {
    type: Boolean,
    default: false
  },

  resetPasswordToken: {
    type: String
  },

  resetPasswordExpires: {
    type: Date
  }

}, { timestamps: true });

module.exports = mongoose.models.Admin || mongoose.model("Admin", adminSchema);