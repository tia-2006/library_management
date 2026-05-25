// models/Student.js
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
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

  phone: {
    type: Number,
    required: true,
  },

   department: {
    type: String,
    required: true,
  },
   year: {
    type: Number,
    required: true,
  },

  admissionNo: {
    type: String,
    required: true,
    unique: true    
  },
  isActive: {
    type: Boolean,
    default: true
  }

}, { timestamps: true });

module.exports = mongoose.models.Student || mongoose.model("Student", studentSchema);