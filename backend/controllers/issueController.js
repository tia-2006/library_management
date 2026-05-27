const IssueBook = require("../models/bookissue");
const Book = require("../models/book");


// ISSUE BOOK
exports.issueBook = async (req, res) => {
  try {
    const { studentId, bookId, dueDate, issueDate } = req.body;

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    if (book.availablecopies < 1) {
      return res.status(400).json({
        message: "Book not available",
      });
    }

    const issue = await IssueBook.create({
      studentId,
      bookId,
      issueDate: issueDate || new Date(),
      dueDate,
    });

    book.availablecopies -= 1;

    await book.save();

    res.status(201).json({
      success: true,
      issue,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



// RETURN BOOK
exports.returnBook = async (req, res) => {
  try {
    const issue = await IssueBook.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        message: "Issue record not found",
      });
    }

    const returnDate = new Date();

    issue.returnDate = returnDate;
    issue.status = "returned";

    // FINE CALCULATION - set fine only when returning
    const dueDate = new Date(issue.dueDate);

    if (returnDate > dueDate) {
      const lateDays = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24));
      issue.fine = lateDays * 10;
    } else {
      issue.fine = 0;
    }

    await issue.save();

    const book = await Book.findById(issue.bookId);

    book.availablecopies += 1;

    await book.save();

    res.status(200).json({
      success: true,
      issue,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



// GET ALL ISSUED BOOKS
exports.getIssuedBooks = async (req, res) => {
  try {
    const issues = await IssueBook.find()
      .populate("studentId")
      .populate("bookId");

    res.status(200).json({
      success: true,
      issues,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};