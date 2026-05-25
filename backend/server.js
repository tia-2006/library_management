const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const connectDB = require("./config/db");


const app = express();

app.use(express.json());
app.use(cors());


// ROUTES
app.use("/api/auth", require("./routes/authapi"));
app.use("/api/students", require("./routes/studentapi"));
app.use("/api/books", require("./routes/bookapi"));
app.use("/api/issues", require("./routes/bookissueapi"));
app.use("/api/dashboard", require("./routes/dashboardapi"));


app.get("/", (req, res) => {
  res.send("Library API Running");
});


const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
