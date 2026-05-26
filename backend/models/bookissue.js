// models/Issue.js
const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true
  },

  bookId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Book",
    required: true  },

    issueDate: {
    type: Date,
    required: true  },

    dueDate: {
    type: Date,
    required: true  },

    returnDate: {
    type: Date,
    required: false  },

  fine: {
    type: Number,
    required: true,
    default: 0
  },

   status: {
    type: String,
    required: true,
    default: "Not Returned"
  },

  isActive: {
    type: Boolean,
    default: true
  }

}, { timestamps: true });

module.exports = mongoose.models.Issue || mongoose.model("Issue", issueSchema);