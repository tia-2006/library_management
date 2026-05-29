const Student = require("../models/student");
const Book = require("../models/book");
const IssueBook = require("../models/bookissue");
const { calculateFine } = require("../utils/fine");

exports.getDashboard = async (req, res) => {
  try {

    const totalStudents = await Student.countDocuments();

    const totalBooks = await Book.countDocuments();

    const issuedBooks = await IssueBook.countDocuments({
      status: "issued",
    });

    const returnedBooks = await IssueBook.countDocuments({
      status: "returned",
    });

    const fines = await IssueBook.aggregate([
      {
        $group: {
          _id: null,
          totalFine: { $sum: { $ifNull: ["$fine", 0] } },
        },
      },
    ]);

    // Calculate dynamic fine on all active issued books that are overdue
    const activeIssues = await IssueBook.find({ status: "issued" });
    let activeOverdueFines = 0;
    const today = new Date();
    activeIssues.forEach(issue => {
      activeOverdueFines += calculateFine(issue.dueDate, today);
    });

    res.status(200).json({
      totalStudents,
      totalBooks,
      issuedBooks,
      returnedBooks,
      totalFine: (fines[0]?.totalFine || 0) + activeOverdueFines,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};