// models/SuperAdmin.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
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
resetPasswordToken: String,
resetPasswordExpire: Date,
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

adminSchema.methods.getResetPasswordToken = function () {

  // generate token
  const resetToken = crypto
    .randomBytes(20)
    .toString("hex");

  // hash token and save
  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  // expire in 15 mins
  this.resetPasswordExpire =
    Date.now() + 15 * 60 * 1000;

  return resetToken;
};

module.exports = mongoose.models.Admin || mongoose.model("Admin", adminSchema);