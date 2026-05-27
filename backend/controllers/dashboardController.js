const Student = require("../models/student");
const Book = require("../models/book");
const IssueBook = require("../models/bookissue");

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

    res.status(200).json({
      totalStudents,
      totalBooks,
      issuedBooks,
      returnedBooks,
      totalFine: fines[0]?.totalFine || 0,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};