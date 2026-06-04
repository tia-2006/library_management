📚 Bibliotheca - Library Management System
Overview

Bibliotheca is a modern Library Management System designed to streamline library operations such as managing books, students, transactions, and reports. It provides an intuitive admin dashboard with real-time insights into library activities.

The system helps librarians efficiently track book circulation, student records, issued books, and overdue returns through a clean and responsive interface.

✨ Features
Dashboard
Library statistics overview
Total books count
Active students count
Issued books tracking
Overdue books monitoring
Book circulation analytics
Popular categories visualization
Book Management
Add new books
Update book information
Delete books
Search and filter books
Manage book categories
Student Management
Register students
Update student details
View student records
Delete student accounts
Transactions
Issue books
Return books
Track borrowing history
Monitor overdue books
Reports & Analytics
Book circulation trends
Category-wise statistics
Library activity reports
Settings
System configuration
User preferences
Library information management

🛠️ Tech Stack
Frontend
React.js
Vite
JavaScript
HTML5
CSS3 / Tailwind CSS
Recharts (for analytics)
Backend
Node.js
Express.js
Database
MongoDB
MongoDB Atlas
Tools
Git
GitHub
VS Code

📂 Project Structure
library_management/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── services/
│   │   └── App.jsx
│   │
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   ├── server.js
│   └── package.json
│
└── README.md

🚀 Installation
Clone Repository
git clone https://github.com/your-username/library_management.git
cd library_management
Backend Setup
cd backend
npm install

Create a .env file:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key

Start backend server:

npm run dev

or

nodemon server.js
Frontend Setup
cd frontend
npm install
npm run dev

Application runs at:

http://localhost:5173

Backend runs at:

http://localhost:5000

📊 Dashboard Features
Real-time statistics cards
Book circulation graph
Category distribution chart
Recent transaction history
Quick navigation sidebar

🔐 Authentication
Admin Login
JWT Authentication
Protected Routes
Role-based Access Control

Future Enhancements
Barcode scanning
Email notifications
Fine calculation system
Book reservation feature
Multi-admin support
PDF report generation
Student self-service portal
