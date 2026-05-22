// models/Book.js
const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },

  author: {
    type: String,
    required: true  },

    category: {
    type: String,
    required: true  },
  isbn: {
    type: String,
    required: true,
    unique: true
  },

  quantity: {
    type: Number,
    required: true,
    default: 0
  },

 availablecopies: {
    type: Number,
    required: true,
    default: 0
  },

   shelf: {
    type: String,
    required: true,
  },

  isActive: {
    type: Boolean,
    default: true
  }

}, { timestamps: true });

module.exports = mongoose.models.Book || mongoose.model("Book", bookSchema);