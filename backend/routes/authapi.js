const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const validator = require("validator");
const SuperAdmin = require("../models/Admin");
const router = require("express").Router();



// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const admin = await SuperAdmin.findOne({ email });
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const token = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        role: admin.role
      }
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
};

// FORGOT PASSWORD — marks account as reset-eligible for 15 minutes (no OTP)
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format"
      });
    }

    const admin = await SuperAdmin.findOne({ email });
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "No account found with that email address"
      });
    }

    // Mark reset as allowed for 15 minutes — no OTP required
    admin.resetPasswordOtpVerified = true;
    admin.resetPasswordOtpExpires = Date.now() + 15 * 60 * 1000;
    admin.resetPasswordOtp = undefined;
    await admin.save();

    res.status(200).json({
      success: true,
      message: "Email verified. You may now reset your password."
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
};



// RESET PASSWORD — requires email + new password, valid within 15 min of forgot-password call
exports.resetPassword = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and new password are required"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters"
      });
    }

    const admin = await SuperAdmin.findOne({ email });
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found"
      });
    }

    if (!admin.resetPasswordOtpVerified || !admin.resetPasswordOtpExpires || Date.now() > admin.resetPasswordOtpExpires) {
      return res.status(400).json({
        success: false,
        message: "Password reset session has expired. Please start again."
      });
    }

    admin.password = await bcrypt.hash(password, 10);
    admin.resetPasswordOtpVerified = undefined;
    admin.resetPasswordOtpExpires = undefined;
    admin.resetPasswordOtp = undefined;
    await admin.save();

    res.status(200).json({
      success: true,
      message: "Password reset successful"
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
};

// Route bindings
router.post("/login", exports.login);
router.post("/forgot-password", exports.forgotPassword);
router.post("/reset-password", exports.resetPassword);

module.exports = router;