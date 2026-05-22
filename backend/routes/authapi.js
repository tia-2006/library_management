const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const validator = require("validator");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const SuperAdmin = require("../models/Admin");
const router = require("express").Router();

const generateNumericOtp = () => Math.floor(100000 + Math.random() * 900000).toString();
const hashOtp = (otp) => crypto.createHash("sha256").update(otp).digest("hex");

const createEmailTransporter = () => {
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.EMAIL_FROM) {
    throw new Error("Email configuration missing. Set EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS, EMAIL_FROM");
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === "true",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

const sendEmail = async ({ to, subject, text }) => {
  const transporter = createEmailTransporter();
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    text
  });
};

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

    const loginOtp = generateNumericOtp();
    admin.loginOtp = hashOtp(loginOtp);
    admin.loginOtpExpires = Date.now() + 10 * 60 * 1000;
    await admin.save();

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

// FORGOT PASSWORD
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format"
      });
    }

    const admin = await SuperAdmin.findOne({ email });
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found"
      });
    }

    const otp = generateNumericOtp();
    admin.resetPasswordOtp = hashOtp(otp);
    admin.resetPasswordOtpExpires = Date.now() + 15 * 60 * 1000;
    admin.resetPasswordOtpVerified = false;
    await admin.save();

    await sendEmail({
      to: admin.email,
      subject: "Password Reset OTP",
      text: `Your password reset OTP is ${otp}. It expires in 15 minutes.`
    });

    res.status(200).json({
      success: true,
      message: "Password reset OTP sent to your email"
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
};

// VERIFY RESET OTP
exports.verifyResetOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required"
      });
    }

    const admin = await SuperAdmin.findOne({ email });
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found"
      });
    }

    if (!admin.resetPasswordOtp || !admin.resetPasswordOtpExpires || Date.now() > admin.resetPasswordOtpExpires) {
      return res.status(400).json({
        success: false,
        message: "OTP is invalid or has expired"
      });
    }

    if (hashOtp(otp) !== admin.resetPasswordOtp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP"
      });
    }

    admin.resetPasswordOtpVerified = true;
    await admin.save();

    res.status(200).json({
      success: true,
      message: "OTP verified. You may now reset your password."
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
};

// RESET PASSWORD
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { email, otp, password, confirmPassword } = req.body;

    if (!password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Both password fields are required"
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match"
      });
    }

    if (token) {
      const admin = await SuperAdmin.findOne({
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: Date.now() }
      });

      if (!admin) {
        return res.status(400).json({
          success: false,
          message: "Invalid or expired token"
        });
      }

      admin.password = await bcrypt.hash(password, 10);
      admin.resetPasswordToken = undefined;
      admin.resetPasswordExpires = undefined;
      await admin.save();

      return res.status(200).json({
        success: true,
        message: "Password reset successful"
      });
    }

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required for password reset"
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
        message: "OTP verification is required or the OTP has expired"
      });
    }

    if (hashOtp(otp) !== admin.resetPasswordOtp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP"
      });
    }

    admin.password = await bcrypt.hash(password, 10);
    admin.resetPasswordOtp = undefined;
    admin.resetPasswordOtpExpires = undefined;
    admin.resetPasswordOtpVerified = undefined;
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
router.post("/verify-reset-otp", exports.verifyResetOtp);
router.post("/reset-password/:token", exports.resetPassword);
router.post("/reset-password", exports.resetPassword);

module.exports = router;