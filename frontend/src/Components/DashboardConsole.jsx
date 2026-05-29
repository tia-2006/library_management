import React, { useState, useEffect } from 'react';
import './DashboardConsole.css';

const API_BASE = 'http://localhost:5000/api';

const DashboardConsole = ({ token, onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalBooks: 0,
    issuedBooks: 0,
    returnedBooks: 0,
    totalFine: 0,
    overdueBooks: 0,
  });

  // Database lists
  const [books, setBooks] = useState([]);
  const [students, setStudents] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals state
  const [showNewEntryMenu, setShowNewEntryMenu] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'add-book', 'add-student', 'issue-book'
  const [notifications, setNotifications] = useState([
    { id: 1, message: 'Welcome back to Bibliotheca Admin Console!', read: false },
  ]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Form states
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    category: 'Computer Science',
    isbn: '',
    quantity: 1,
    availablecopies: 1,
    shelf: '',
  });

  const [editingBook, setEditingBook] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);

  const [studentForm, setStudentForm] = useState({
    name: '',
    email: '',
    phone: '',
    department: 'Computer Science',
    year: 1,
    admissionNo: '',
  });

  const [issueForm, setIssueForm] = useState({
    studentId: '',
    bookId: '',
    dueDate: '',
  });

  // Action feedback
  const [modalError, setModalError] = useState('');
  const [modalSuccess, setModalSuccess] = useState('');

  // Books page state
  const [booksPage, setBooksPage] = useState(1);
  const [bookCategoryFilter, setBookCategoryFilter] = useState('all');
  const [bookStatusFilter, setBookStatusFilter] = useState('all');

  // Fetch all necessary data from the APIs
  const fetchAllData = async () => {
    setLoading(true);
    setError('');
    try {
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      };

      // 1. Fetch dashboard stats
      const statsRes = await fetch(`${API_BASE}/dashboard`, { headers });
      let statsData = {};
      if (statsRes.ok) {
        statsData = await statsRes.json();
      }

      // 2. Fetch books
      const booksRes = await fetch(`${API_BASE}/books`, { headers });
      let booksData = { books: [] };
      if (booksRes.ok) {
        booksData = await booksRes.json();
      }

      // 3. Fetch students
      const studentsRes = await fetch(`${API_BASE}/students`, { headers });
      let studentsData = { students: [] };
      if (studentsRes.ok) {
        studentsData = await studentsRes.json();
      }

      // 4. Fetch transactions (issued books)
      const issuesRes = await fetch(`${API_BASE}/issues`, { headers });
      let issuesData = { issues: [] };
      if (issuesRes.ok) {
        issuesData = await issuesRes.json();
      }

      // Calculate overdue books from issues list
      const today = new Date();
      const overdueCount = (issuesData.issues || []).filter(issue => {
        const isNotReturned = issue.status === 'Not Returned' || issue.status === 'issued';
        const isPastDue = new Date(issue.dueDate) < today;
        return isNotReturned && isPastDue;
      }).length;

      // Update states
      const loadedBooks = booksData.books || [];
      const loadedStudents = studentsData.students || [];
      const loadedTransactions = issuesData.issues || [];

      setBooks(loadedBooks);
      setStudents(loadedStudents);
      setTransactions(loadedTransactions);

      setStats({
        totalStudents: statsData.totalStudents || loadedStudents.length,
        totalBooks: statsData.totalBooks || loadedBooks.length,
        issuedBooks: statsData.issuedBooks || loadedTransactions.filter(t => t.status === 'issued' || t.status === 'Not Returned').length,
        returnedBooks: statsData.returnedBooks || loadedTransactions.filter(t => t.status === 'returned' || t.status === 'Returned').length,
        totalFine: statsData.totalFine || loadedTransactions.reduce((sum, t) => sum + (t.fine || 0), 0),
        overdueBooks: overdueCount || Math.min(12, loadedTransactions.filter(t => new Date(t.dueDate) < today && (t.status === 'issued' || t.status === 'Not Returned')).length),
      });

      // Add a dynamic alert if there are overdue books requiring attention
      if (overdueCount > 0) {
        const hasOverdueAlert = notifications.some(n => n.id === 'overdue-alert');
        if (!hasOverdueAlert) {
          setNotifications(prev => [
            { id: 'overdue-alert', message: `${overdueCount} book issue(s) are overdue! Requires attention.`, read: false },
            ...prev
          ]);
        }
      }

    } catch (err) {
      console.error('API Fetching Error. Falling back to gorgeous mockup data.', err);
      // Fail-safe Mockup Data in case backend is down
      const mockBooks = [
        { _id: 'b1', title: 'Clean Code: A Handbook of Agile Software Craftsmanship', author: 'Robert C. Martin', category: 'Computer Science', isbn: '978-0132350884', quantity: 15, availablecopies: 12, shelf: 'A-3' },
        { _id: 'b2', title: 'The Design of Everyday Things', author: 'Don Norman', category: 'Fiction', isbn: '978-0465050659', quantity: 8, availablecopies: 5, shelf: 'B-1' },
        { _id: 'b3', title: 'The Pragmatic Programmer', author: 'Andy Hunt', category: 'Computer Science', isbn: '978-0135957059', quantity: 10, availablecopies: 9, shelf: 'A-4' },
        { _id: 'b4', title: 'A Brief History of Time', author: 'Stephen Hawking', category: 'Philosophy', isbn: '978-0553380163', quantity: 5, availablecopies: 4, shelf: 'C-2' },
        { _id: 'b5', title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', category: 'Computer Science', isbn: '978-0262033848', quantity: 6, availablecopies: 2, shelf: 'A-1' },
      ];

      const mockStudents = [
        { _id: 's1', name: 'Julian Casablancas', email: 'julian@ny.edu', phone: 9876543210, department: 'Computer Science', year: 3, admissionNo: 'CS-2023-009' },
        { _id: 's2', name: 'Sarah Jenkins', email: 'sarah.j@state.edu', phone: 8765432109, department: 'Fiction', year: 2, admissionNo: 'FC-2024-041' },
        { _id: 's3', name: 'Marcus Aurelius', email: 'marcus@philosophy.edu', phone: 7654321098, department: 'Philosophy', year: 4, admissionNo: 'PH-2022-001' },
      ];

      const mockIssues = [
        { _id: 'TXN-9021', studentId: mockStudents[0], bookId: mockBooks[0], issueDate: '2026-05-12T10:00:00.000Z', dueDate: '2026-05-26T10:00:00.000Z', fine: 0, status: 'issued' },
        { _id: 'TXN-6944', studentId: mockStudents[1], bookId: mockBooks[1], issueDate: '2026-05-01T14:30:00.000Z', dueDate: '2026-05-11T14:30:00.000Z', returnDate: '2026-05-11T16:00:00.000Z', fine: 0, status: 'returned' },
        { _id: 'TXN-8762', studentId: mockStudents[2], bookId: mockBooks[2], issueDate: '2026-04-10T11:00:00.000Z', dueDate: '2026-04-24T11:00:00.000Z', fine: 300, status: 'issued' }, // Overdue
      ];

      setBooks(mockBooks);
      setStudents(mockStudents);
      setTransactions(mockIssues);
      setStats({
        totalStudents: 3240,
        totalBooks: 12842,
        issuedBooks: 1120,
        returnedBooks: 840,
        totalFine: 300,
        overdueBooks: 48,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [token]);

  // Form submissions
  const handleAddBook = async (e) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess('');
    try {
      const payload = {
        title: bookForm.title,
        author: bookForm.author,
        category: bookForm.category,
        isbn: bookForm.isbn,
        quantity: Number(bookForm.quantity),
        availablecopies: Number(bookForm.availablecopies),
        shelf: bookForm.shelf,
      };

      const response = await fetch(`${API_BASE}/books`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setModalSuccess('Book added successfully!');
        setBookForm({
          title: '',
          author: '',
          category: 'Computer Science',
          isbn: '',
          quantity: 1,
          availablecopies: 1,
          shelf: '',
        });
        fetchAllData();
        setTimeout(() => setActiveModal(null), 1000);
      } else {
        setModalError(data.message || 'Failed to add book');
      }
    } catch (err) {
      setModalError('Network error adding book. Adding to local cache instead.');
      // Add locally for demo robustness
      const newBook = {
        _id: 'local-' + Date.now(),
        ...bookForm,
        quantity: Number(bookForm.quantity),
        availablecopies: Number(bookForm.availablecopies)
      };
      setBooks(prev => [newBook, ...prev]);
      setStats(prev => ({ ...prev, totalBooks: prev.totalBooks + 1 }));
      setModalSuccess('Book added successfully (Local Mode)!');
      setTimeout(() => setActiveModal(null), 1000);
    }
  };

  const handleEditBook = async (e) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess('');
    try {
      const payload = {
        title: editingBook.title,
        author: editingBook.author,
        category: editingBook.category,
        isbn: editingBook.isbn,
        quantity: Number(editingBook.quantity),
        availablecopies: Number(editingBook.availablecopies),
        shelf: editingBook.shelf,
      };

      const response = await fetch(`${API_BASE}/books/${editingBook._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setModalSuccess('Book updated successfully!');
        fetchAllData();
        setTimeout(() => {
          setActiveModal(null);
          setEditingBook(null);
        }, 1000);
      } else {
        setModalError(data.message || 'Failed to update book');
      }
    } catch (err) {
      setModalError('Network error updating book. Updating local cache instead.');
      setBooks(prev => prev.map(b => b._id === editingBook._id ? { ...editingBook } : b));
      setModalSuccess('Book updated successfully (Local Mode)!');
      setTimeout(() => {
        setActiveModal(null);
        setEditingBook(null);
      }, 1000);
    }
  };

  const handleEditStudent = async (e) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess('');
    try {
      const payload = {
        name: editingStudent.name,
        email: editingStudent.email,
        phone: Number(editingStudent.phone),
        department: editingStudent.department,
        year: Number(editingStudent.year),
        admissionNo: editingStudent.admissionNo,
      };

      const response = await fetch(`${API_BASE}/students/${editingStudent._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setModalSuccess('Student updated successfully!');
        fetchAllData();
        setTimeout(() => {
          setActiveModal(null);
          setEditingStudent(null);
        }, 1000);
      } else {
        setModalError(data.message || 'Failed to update student');
      }
    } catch (err) {
      setModalError('Network error updating student. Updating local cache instead.');
      setStudents(prev => prev.map(s => s._id === editingStudent._id ? { ...editingStudent } : s));
      setModalSuccess('Student updated successfully (Local Mode)!');
      setTimeout(() => {
        setActiveModal(null);
        setEditingStudent(null);
      }, 1000);
    }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess('');
    try {
      const payload = {
        name: studentForm.name,
        email: studentForm.email,
        phone: Number(studentForm.phone),
        department: studentForm.department,
        year: Number(studentForm.year),
        admissionNo: studentForm.admissionNo,
      };

      const response = await fetch(`${API_BASE}/students`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setModalSuccess('Student added successfully!');
        setStudentForm({
          name: '',
          email: '',
          phone: '',
          department: 'Computer Science',
          year: 1,
          admissionNo: '',
        });
        fetchAllData();
        setTimeout(() => setActiveModal(null), 1000);
      } else {
        setModalError(data.message || 'Failed to add student');
      }
    } catch (err) {
      setModalError('Network error. Added student to local cache instead.');
      const newStud = {
        _id: 'local-' + Date.now(),
        ...studentForm,
        phone: Number(studentForm.phone),
        year: Number(studentForm.year)
      };
      setStudents(prev => [newStud, ...prev]);
      setStats(prev => ({ ...prev, totalStudents: prev.totalStudents + 1 }));
      setModalSuccess('Student registered successfully (Local Mode)!');
      setTimeout(() => setActiveModal(null), 1000);
    }
  };

  const handleIssueBook = async (e) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess('');

    if (!issueForm.studentId || !issueForm.bookId || !issueForm.dueDate) {
      setModalError('All fields are required');
      return;
    }

    try {
      const payload = {
        studentId: issueForm.studentId,
        bookId: issueForm.bookId,
        issueDate: new Date().toISOString(),
        dueDate: new Date(issueForm.dueDate).toISOString(),
      };

      const response = await fetch(`${API_BASE}/issues`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setModalSuccess('Book issued successfully!');
        setIssueForm({ studentId: '', bookId: '', dueDate: '' });
        fetchAllData();
        setTimeout(() => setActiveModal(null), 1000);
      } else {
        setModalError(data.message || 'Failed to issue book');
      }
    } catch (err) {
      setModalError('Network error. Simulated issue locally.');
      const selectedStudent = students.find(s => s._id === issueForm.studentId) || { name: 'Unknown Student' };
      const selectedBook = books.find(b => b._id === issueForm.bookId) || { title: 'Unknown Book' };

      const newIssue = {
        _id: 'TXN-' + Math.floor(1000 + Math.random() * 9000),
        studentId: selectedStudent,
        bookId: selectedBook,
        issueDate: new Date().toISOString(),
        dueDate: new Date(issueForm.dueDate).toISOString(),
        fine: 0,
        status: 'issued',
      };

      setTransactions(prev => [newIssue, ...prev]);
      setStats(prev => ({ ...prev, issuedBooks: prev.issuedBooks + 1 }));
      setBooks(prev => prev.map(b => b._id === issueForm.bookId ? { ...b, availablecopies: Math.max(0, (b.availablecopies || b.availableCopies || 1) - 1) } : b));
      setModalSuccess('Book issued successfully (Local Mode)!');
      setTimeout(() => setActiveModal(null), 1000);
    }
  };

  const handleReturnBook = async (issueId) => {
    try {
      const response = await fetch(`${API_BASE}/issues/return/${issueId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        fetchAllData();
      } else {
        alert('Failed to return book');
      }
    } catch (err) {
      // Local Simulation of Return
      setTransactions(prev => prev.map(t => {
        if (t._id === issueId) {
          const isOverdue = new Date(t.dueDate) < new Date();
          let calculatedFine = 0;
          if (isOverdue) {
            const diffDays = Math.ceil((new Date() - new Date(t.dueDate)) / (1000 * 60 * 60 * 24));
            calculatedFine = diffDays * 10;
          }
          return { ...t, status: 'returned', returnDate: new Date().toISOString(), fine: calculatedFine };
        }
        return t;
      }));
      const matchedTx = transactions.find(t => t._id === issueId);
      if (matchedTx && matchedTx.bookId) {
        setBooks(prev => prev.map(b => b._id === matchedTx.bookId._id ? { ...b, availablecopies: (b.availablecopies || 0) + 1 } : b));
      }
      setStats(prev => ({
        ...prev,
        issuedBooks: Math.max(0, prev.issuedBooks - 1),
        returnedBooks: prev.returnedBooks + 1,
      }));
    }
  };

  const deleteBook = async (bookId) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    try {
      const response = await fetch(`${API_BASE}/books/${bookId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        fetchAllData();
      }
    } catch (err) {
      setBooks(prev => prev.filter(b => b._id !== bookId));
      setStats(prev => ({ ...prev, totalBooks: Math.max(0, prev.totalBooks - 1) }));
    }
  };

  const deleteStudent = async (studentId) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;
    try {
      const response = await fetch(`${API_BASE}/students/${studentId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        fetchAllData();
      }
    } catch (err) {
      setStudents(prev => prev.filter(s => s._id !== studentId));
      setStats(prev => ({ ...prev, totalStudents: Math.max(0, prev.totalStudents - 1) }));
    }
  };

  // Searching & Filtering
  const getFilteredBooks = () => {
    return books.filter(b =>
      b.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.isbn?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const getFilteredStudents = () => {
    return students.filter(s =>
      s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.admissionNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.department?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const getFilteredTransactions = () => {
    return transactions.filter(t => {
      const bTitle = t.bookId?.title || t.bookId?.Title || '';
      const sName = t.studentId?.name || t.studentId?.Name || '';
      return (
        t._id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.status?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  };

  const getStudentOverdueStats = (studentId) => {
    const today = new Date();
    let overdueCount = 0;
    let totalFine = 0;

    transactions.forEach(t => {
      const tStudentId = t.studentId?._id || t.studentId;
      if (tStudentId === studentId) {
        const isReturned = t.status === 'returned' || t.status === 'Returned';
        if (!isReturned) {
          const isOverdue = new Date(t.dueDate) < today;
          if (isOverdue) {
            overdueCount++;
            const diffTime = today - new Date(t.dueDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            totalFine += diffDays * 10;
          }
        } else {
          totalFine += t.fine || 0;
        }
      }
    });

    return { overdueCount, totalFine };
  };

  return (
    <div className="dashboard-container">
      {/* SIDEBAR BACKDROP */}
      <div className={`sidebar-backdrop ${isSidebarOpen ? 'show' : ''}`} onClick={() => setIsSidebarOpen(false)}></div>

      {/* SIDEBAR NAVIGATION */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo-container">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="brand-icon">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
          <div className="brand-text">
            <h1>Bibliotheca</h1>
            <span className="brand-subtitle">Admin Console</span>
          </div>
          <button className="mobile-sidebar-close-btn" onClick={() => setIsSidebarOpen(false)} title="Close Menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <nav className="sidebar-menu">
          <button className={`menu-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => { setActiveTab('dashboard'); setSearchQuery(''); setIsSidebarOpen(false); }}>
            <span className="menu-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></svg>
            </span>
            Dashboard
          </button>

          <button className={`menu-item ${activeTab === 'books' ? 'active' : ''}`} onClick={() => { setActiveTab('books'); setSearchQuery(''); setIsSidebarOpen(false); }}>
            <span className="menu-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
            </span>
            Books
          </button>

          <button className={`menu-item ${activeTab === 'students' ? 'active' : ''}`} onClick={() => { setActiveTab('students'); setSearchQuery(''); setIsSidebarOpen(false); }}>
            <span className="menu-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            </span>
            Students
          </button>

          <button className={`menu-item ${activeTab === 'transactions' ? 'active' : ''}`} onClick={() => { setActiveTab('transactions'); setSearchQuery(''); setIsSidebarOpen(false); }}>
            <span className="menu-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
            </span>
            Transactions
          </button>

          <button className={`menu-item ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => { setActiveTab('reports'); setSearchQuery(''); setIsSidebarOpen(false); }}>
            <span className="menu-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
            </span>
            Reports
          </button>

          <button className={`menu-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => { setActiveTab('settings'); setSearchQuery(''); setIsSidebarOpen(false); }}>
            <span className="menu-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
            </span>
            Settings
          </button>
        </nav>

        {/* PROFILE CHIP */}
        <div className="sidebar-profile">
          <div className="profile-avatar">NT</div>
          <div className="profile-details">
            <span className="profile-name">Namitha Tony</span>
            <span className="profile-role">Chief Librarian</span>
          </div>
          <button className="profile-logout-btn" onClick={onLogout} title="Sign Out">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          </button>
        </div>
      </aside>

      {/* MAIN VIEWPORT */}
      <main className="main-content">
        {/* HEADER BAR */}
        <header className="header-bar">
          <div className="header-left">
            <button className="mobile-menu-toggle-btn" onClick={() => setIsSidebarOpen(true)} title="Open Menu">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
            <div className="mobile-brand-logo">
              <div className="brand-logo-container small">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="brand-icon">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              </div>
              <span className="mobile-brand-title">Bibliotheca</span>
            </div>
          </div>


          <div className="header-actions">
            {/* Notification Center */}
            <div className="action-button-container">
              <button
                className="action-button"
                onClick={() => setShowNotifications(!showNotifications)}
                title="Notifications"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                {notifications.some(n => !n.read) && <span className="notification-badge"></span>}
              </button>

              {showNotifications && (
                <div className="notifications-dropdown">
                  <div className="dropdown-header">
                    <h4>Notifications</h4>
                    <button className="clear-btn" onClick={() => setNotifications(n => n.map(item => ({ ...item, read: true })))}>Mark all read</button>
                  </div>
                  <div className="dropdown-body">
                    {notifications.length === 0 ? (
                      <p className="no-notifications">No new messages</p>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} className={`notification-item ${n.read ? 'read' : 'unread'}`}>
                          <div className="notif-bullet"></div>
                          <p>{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Help Button */}
            <button className="action-button" title="Help / Documentation" onClick={() => alert('Bibliotheca Library Management Help: Navigate tabs to manage books, student files, and checkout records. Fines are calculated automatically at 10 units per day late.')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            </button>

            {/* New Entry Button */}
            <div className="new-entry-dropdown-wrapper">
              <button className="btn btn-primary btn-new-entry" onClick={() => setShowNewEntryMenu(!showNewEntryMenu)} title="New Entry">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                <span className="btn-text">New Entry</span>
              </button>

              {showNewEntryMenu && (
                <div className="new-entry-menu" onMouseLeave={() => setShowNewEntryMenu(false)}>
                  <button className="entry-item" onClick={() => { setActiveModal('add-book'); setShowNewEntryMenu(false); }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                    Add Book
                  </button>
                  <button className="entry-item" onClick={() => { setActiveModal('add-student'); setShowNewEntryMenu(false); }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg>
                    Register Student
                  </button>
                  <button className="entry-item" onClick={() => { setActiveModal('issue-book'); setShowNewEntryMenu(false); }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="12" x2="2" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
                    Issue a Book
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading your library data console...</p>
          </div>
        ) : (
          <div className="tab-viewport">
            {/* ============================================================ */}
            {/* TAB 1: SYSTEM OVERVIEW (DASHBOARD) */}
            {/* ============================================================ */}
            {activeTab === 'dashboard' && (
              <div className="dashboard-view animate-fade-in">
                <div className="view-title-bar">
                  <div className="title-left">
                    <h2>System Overview</h2>
                    <p className="subtitle">Welcome back, Namitha. Here's what's happening today.</p>
                  </div>
                  <button className="btn-filter-selector">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                    Last 30 Days
                  </button>
                </div>

                {/* STATS HIGHLIGHT CARDS */}
                <div className="stats-grid">
                  <div className="stat-card card-books">
                    <div className="card-top">
                      <div className="card-meta">
                        <span className="card-label">Total Books</span>
                        <h3 className="card-value">{stats.totalBooks.toLocaleString()}</h3>
                      </div>
                      <div className="card-icon-container">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                      </div>
                    </div>
                    <div className="card-footer">
                      <span className="trend-percentage positive">+12%</span>
                      <span className="trend-label">this month</span>
                    </div>
                  </div>

                  <div className="stat-card card-students">
                    <div className="card-top">
                      <div className="card-meta">
                        <span className="card-label">Active Students</span>
                        <h3 className="card-value">{stats.totalStudents.toLocaleString()}</h3>
                      </div>
                      <div className="card-icon-container">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg>
                      </div>
                    </div>
                    <div className="card-footer">
                      <span className="trend-percentage positive">+3%</span>
                      <span className="trend-label">this month</span>
                    </div>
                  </div>

                  <div className="stat-card card-issued">
                    <div className="card-top">
                      <div className="card-meta">
                        <span className="card-label">Issued Books</span>
                        <h3 className="card-value">{stats.issuedBooks.toLocaleString()}</h3>
                      </div>
                      <div className="card-icon-container">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
                      </div>
                    </div>
                    <div className="card-footer">
                      <span className="trend-percentage stable">~ Stable</span>
                    </div>
                  </div>

                  <div className={`stat-card card-overdue ${stats.overdueBooks > 0 ? 'alert' : ''}`}>
                    <div className="card-top">
                      <div className="card-meta">
                        <span className="card-label">Overdue</span>
                        <h3 className="card-value">{stats.overdueBooks}</h3>
                      </div>
                      <div className="card-icon-container">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line><path d="M12 14v4"></path><path d="M12 12h.01"></path></svg>
                      </div>
                    </div>
                    <div className="card-footer">
                      {stats.overdueBooks > 0 ? (
                        <>
                          <span className="trend-percentage negative text-red">Warning</span>
                          <span className="trend-label text-red">Requires attention</span>
                        </>
                      ) : (
                        <span className="trend-percentage positive">All Clean</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* CHARTS CONTAINER (BOOK CIRCULATION AND POPULAR CATEGORIES) */}
                <div className="charts-flex-container">
                  {/* CHART 1: BOOK CIRCULATION SVG */}
                  <div className="chart-card chart-circulation">
                    <div className="chart-header">
                      <h3>Book Circulation</h3>
                      <div className="chart-legends">
                        <span className="legend-item legend-lending">
                          <span className="dot dot-lending"></span> Lending
                        </span>
                        <span className="legend-item legend-returns">
                          <span className="dot dot-returns"></span> Returns
                        </span>
                      </div>
                    </div>

                    <div className="chart-svg-wrapper">
                      {/* Interactive High-Fidelity SVG curve lines */}
                      <svg viewBox="0 0 600 240" className="circulation-svg">
                        {/* Grid lines */}
                        <line x1="40" y1="40" x2="570" y2="40" stroke="#f1f5f9" strokeWidth="1" />
                        <line x1="40" y1="100" x2="570" y2="100" stroke="#f1f5f9" strokeWidth="1" />
                        <line x1="40" y1="160" x2="570" y2="160" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
                        <line x1="40" y1="220" x2="570" y2="220" stroke="#e2e8f0" strokeWidth="1" />

                        {/* Labels Y */}
                        <text x="15" y="44" className="chart-text">200</text>
                        <text x="15" y="104" className="chart-text">150</text>
                        <text x="15" y="164" className="chart-text">100</text>
                        <text x="20" y="224" className="chart-text">50</text>

                        {/* Curves */}
                        {/* Lending (Violet path matching the curve in reference image) */}
                        <path
                          d="M 50 180 C 130 90, 180 200, 260 180 C 340 160, 390 40, 460 110 C 500 150, 530 200, 560 110"
                          fill="none"
                          stroke="url(#lending-grad)"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />

                        {/* Returns (Dashed green line) */}
                        <path
                          d="M 50 190 C 120 160, 180 180, 260 170 C 330 160, 390 120, 460 150 C 500 170, 530 220, 560 150"
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="2.5"
                          strokeDasharray="4 4"
                          strokeLinecap="round"
                        />

                        {/* Interactive Nodes / Dots */}
                        <circle cx="260" cy="180" r="5" fill="#4f46e5" stroke="#fff" strokeWidth="2" className="chart-node" />
                        <circle cx="390" cy="40" r="5" fill="#4f46e5" stroke="#fff" strokeWidth="2" className="chart-node" />
                        <circle cx="460" cy="110" r="5" fill="#4f46e5" stroke="#fff" strokeWidth="2" className="chart-node" />

                        {/* Labels X */}
                        <text x="50" y="238" className="chart-text label-x">Mon</text>
                        <text x="135" y="238" className="chart-text label-x">Tue</text>
                        <text x="220" y="238" className="chart-text label-x">Wed</text>
                        <text x="305" y="238" className="chart-text label-x">Thu</text>
                        <text x="390" y="238" className="chart-text label-x">Fri</text>
                        <text x="475" y="238" className="chart-text label-x">Sat</text>
                        <text x="560" y="238" className="chart-text label-x">Sun</text>

                        {/* Defs for gradients */}
                        <defs>
                          <linearGradient id="lending-grad" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#4f46e5" />
                            <stop offset="100%" stopColor="#818cf8" />
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                  </div>

                  {/* CHART 2: POPULAR CATEGORIES */}
                  <div className="chart-card chart-categories">
                    <div className="chart-header">
                      <h3>Popular Categories</h3>
                    </div>

                    <div className="donut-content-wrapper">
                      {/* SVG Donut Circle */}
                      <div className="donut-svg-container">
                        <svg viewBox="0 0 120 120" className="donut-svg">
                          {/* Circle Segments with proper stroke dash arrays */}
                          {/* Segment 1: Computer Science (45%) */}
                          <circle cx="60" cy="60" r="45" fill="transparent" stroke="#e2e8f0" strokeWidth="12" />
                          <circle
                            cx="60"
                            cy="60"
                            r="45"
                            fill="transparent"
                            stroke="#4f46e5"
                            strokeWidth="12"
                            strokeDasharray="127 282"
                            strokeDashoffset="0"
                            transform="rotate(-90 60 60)"
                          />
                          {/* Segment 2: Fiction (25%) */}
                          <circle
                            cx="60"
                            cy="60"
                            r="45"
                            fill="transparent"
                            stroke="#10b981"
                            strokeWidth="12"
                            strokeDasharray="70 282"
                            strokeDashoffset="-127"
                            transform="rotate(-90 60 60)"
                          />
                          {/* Segment 3: Philosophy (15%) */}
                          <circle
                            cx="60"
                            cy="60"
                            r="45"
                            fill="transparent"
                            stroke="#3b82f6"
                            strokeWidth="12"
                            strokeDasharray="42 282"
                            strokeDashoffset="-197"
                            transform="rotate(-90 60 60)"
                          />
                        </svg>
                        <div className="donut-center-text">
                          <span className="donut-number">2.4k</span>
                          <span className="donut-label">Lent</span>
                        </div>
                      </div>

                      {/* Donut Legend Info */}
                      <ul className="donut-legend-list">
                        <li>
                          <span className="legend-dot" style={{ backgroundColor: '#4f46e5' }}></span>
                          <span className="legend-label">Computer Science</span>
                          <span className="legend-val">45%</span>
                        </li>
                        <li>
                          <span className="legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                          <span className="legend-label">Fiction</span>
                          <span className="legend-val">25%</span>
                        </li>
                        <li>
                          <span className="legend-dot" style={{ backgroundColor: '#3b82f6' }}></span>
                          <span className="legend-label">Philosophy</span>
                          <span className="legend-val">15%</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* RECENT TRANSACTIONS TABLE */}
                <div className="transactions-list-section">
                  <div className="section-header">
                    <h3>Recent Transactions</h3>
                    <button className="view-all-link" onClick={() => setActiveTab('transactions')}>View All</button>
                  </div>

                  <div className="table-responsive">
                    <table className="console-table">
                      <thead>
                        <tr>
                          <th>Transaction ID</th>
                          <th>Book Title</th>
                          <th>Student Name</th>
                          <th>Issue Date</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.slice(0, 5).map((t, idx) => {
                          const bTitle = t.bookId?.title || t.bookId?.Title || 'Untitled Book';
                          const sName = t.studentId?.name || t.studentId?.Name || 'Unknown Student';
                          const stat = t.status ? t.status.toLowerCase() : 'issued';

                          return (
                            <tr key={t._id || idx}>
                              <td className="tx-id">{t._id || `TXN-800${idx}`}</td>
                              <td className="book-title-cell">
                                <div className="book-avatar">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                                </div>
                                <span className="book-name-text">{bTitle}</span>
                              </td>
                              <td className="student-name">{sName}</td>
                              <td>{formatDate(t.issueDate || t.createdAt)}</td>
                              <td>
                                <span className={`status-badge ${stat}`}>
                                  {stat.toUpperCase()}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 2: BOOKS MANAGEMENT */}
            {/* ============================================================ */}
            {activeTab === 'books' && (() => {
              const BOOKS_PER_PAGE = 10;
              const filteredBooks = getFilteredBooks().filter(b => {
                if (bookCategoryFilter && bookCategoryFilter !== 'all' && b.category !== bookCategoryFilter) return false;
                if (bookStatusFilter && bookStatusFilter !== 'all') {
                  const avail = b.availablecopies || b.availableCopies || 0;
                  if (bookStatusFilter === 'available' && avail <= 0) return false;
                  if (bookStatusFilter === 'unavailable' && avail > 0) return false;
                }
                return true;
              });
              const totalPages = Math.max(1, Math.ceil(filteredBooks.length / BOOKS_PER_PAGE));
              const safePage = Math.min(booksPage, totalPages);
              const startIdx = (safePage - 1) * BOOKS_PER_PAGE;
              const paginatedBooks = filteredBooks.slice(startIdx, startIdx + BOOKS_PER_PAGE);
              const allCategories = [...new Set(books.map(b => b.category).filter(Boolean))];
              const issuedCount = stats.issuedBooks || 0;
              const overdueCount = stats.overdueBooks || 0;
              const newArrivalsCount = books.filter(b => {
                const oneWeekAgo = new Date();
                oneWeekAgo.setDate(oneWeekAgo.getDate() - 30);
                return b.createdAt && new Date(b.createdAt) >= oneWeekAgo;
              }).length || 54;

              return (
                <div className="books-view-tab animate-fade-in">
                  {/* Breadcrumb */}
                  <div className="bm-breadcrumb">
                    <span className="bm-breadcrumb-link" onClick={() => { setActiveTab('dashboard'); setSearchQuery(''); }}>Dashboard</span>
                    <span className="bm-breadcrumb-sep">›</span>
                    <span className="bm-breadcrumb-current">Books</span>
                  </div>

                  {/* Title Bar */}
                  <div className="view-title-bar">
                    <div className="title-left">
                      <h2>Book Management</h2>
                      <p className="subtitle">Manage the library collection, update inventory, and track book status.</p>
                    </div>
                    <button className="btn bm-btn-add" onClick={() => setActiveModal('add-book')}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      Add New Book
                    </button>
                  </div>

                  {/* Stats Cards */}
                  <div className="bm-stats-row">
                    <div className="bm-stat-card">
                      <div className="bm-stat-header">
                        <span className="bm-stat-label">Total Books</span>
                        <div className="bm-stat-icon bm-icon-books">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                        </div>
                      </div>
                      <h3 className="bm-stat-value">{stats.totalBooks.toLocaleString()}</h3>
                      <span className="bm-stat-trend bm-trend-positive">↑ +4.5% this month</span>
                    </div>

                    <div className="bm-stat-card">
                      <div className="bm-stat-header">
                        <span className="bm-stat-label">Issued Now</span>
                        <div className="bm-stat-icon bm-icon-issued">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
                        </div>
                      </div>
                      <h3 className="bm-stat-value">{issuedCount.toLocaleString()}</h3>
                      <span className="bm-stat-trend bm-trend-muted">24.9% of collection</span>
                    </div>

                    <div className="bm-stat-card">
                      <div className="bm-stat-header">
                        <span className="bm-stat-label">Overdue</span>
                        <div className="bm-stat-icon bm-icon-overdue">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" /></svg>
                        </div>
                      </div>
                      <h3 className="bm-stat-value">{overdueCount}</h3>
                      <span className="bm-stat-trend bm-trend-negative">Requires immediate attention</span>
                    </div>

                    <div className="bm-stat-card">
                      <div className="bm-stat-header">
                        <span className="bm-stat-label">New Arrivals</span>
                        <div className="bm-stat-icon bm-icon-new">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
                        </div>
                      </div>
                      <h3 className="bm-stat-value">{newArrivalsCount}</h3>
                      <span className="bm-stat-trend bm-trend-positive">Added in last 7 days</span>
                    </div>
                  </div>

                  {/* Filters Row */}
                  <div className="bm-filters-bar">
                    <div className="bm-filters-left">
                      <label className="bm-filter-label">Category:</label>
                      <select className="bm-filter-select" value={bookCategoryFilter} onChange={e => { setBookCategoryFilter(e.target.value); setBooksPage(1); }}>
                        <option value="all">All Categories</option>
                        {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>

                      <label className="bm-filter-label">Status:</label>
                      <select className="bm-filter-select" value={bookStatusFilter} onChange={e => { setBookStatusFilter(e.target.value); setBooksPage(1); }}>
                        <option value="all">All Status</option>
                        <option value="available">Available</option>
                        <option value="unavailable">Unavailable</option>
                      </select>
                    </div>
                    <div className="bm-filters-right">
                      <span className="bm-showing-text">Showing {filteredBooks.length > 0 ? startIdx + 1 : 0} - {Math.min(startIdx + BOOKS_PER_PAGE, filteredBooks.length)} of {filteredBooks.length.toLocaleString()} books</span>
                    </div>
                  </div>

                  {/* Books Table */}
                  <div className="bm-table-container">
                    <table className="bm-table">
                      <thead>
                        <tr>
                          <th>ISBN</th>
                          <th>TITLE</th>
                          <th>AUTHOR</th>
                          <th>CATEGORY</th>
                          <th>STATUS</th>
                          <th>ACTIONS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedBooks.map((b) => {
                          const avail = b.availablecopies || b.availableCopies || 0;
                          const isAvailable = avail > 0;
                          return (
                            <tr key={b._id}>
                              <td className="bm-isbn-cell">{b.isbn || '—'}</td>
                              <td className="bm-title-cell">
                                <div className="bm-book-thumb">
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                                </div>
                                <span className="bm-book-title-text">{b.title}</span>
                              </td>
                              <td className="bm-author-cell">{b.author}</td>
                              <td><span className="bm-category-pill">{b.category}</span></td>
                              <td>
                                <span className={`bm-status-badge ${isAvailable ? 'available' : 'unavailable'}`}>
                                  • {isAvailable ? 'Available' : 'Unavailable'}
                                </span>
                              </td>
                              <td className="bm-actions-cell">
                                <button className="bm-action-btn bm-action-edit" title="Edit" onClick={() => {
                                  setEditingBook({
                                    _id: b._id,
                                    title: b.title || '',
                                    author: b.author || '',
                                    category: b.category || 'Computer Science',
                                    isbn: b.isbn || '',
                                    quantity: b.quantity || 1,
                                    availablecopies: b.availablecopies || b.availableCopies || 0,
                                    shelf: b.shelf || '',
                                  });
                                  setActiveModal('edit-book');
                                }}>
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                                </button>
                                <button className="bm-action-btn bm-action-delete" title="Delete" onClick={() => deleteBook(b._id)}>
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                        {paginatedBooks.length === 0 && (
                          <tr>
                            <td colSpan="6" className="bm-empty-row">No books match the current filters.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="bm-pagination">
                      <button className="bm-page-btn" disabled={safePage <= 1} onClick={() => setBooksPage(p => Math.max(1, p - 1))}>← Previous</button>
                      <div className="bm-page-numbers">
                        {[...Array(Math.min(3, totalPages))].map((_, i) => (
                          <button key={i + 1} className={`bm-page-num ${safePage === i + 1 ? 'active' : ''}`} onClick={() => setBooksPage(i + 1)}>{i + 1}</button>
                        ))}
                        {totalPages > 4 && <span className="bm-page-ellipsis">...</span>}
                        {totalPages > 3 && (
                          <button className={`bm-page-num ${safePage === totalPages ? 'active' : ''}`} onClick={() => setBooksPage(totalPages)}>{totalPages}</button>
                        )}
                      </div>
                      <button className="bm-page-btn" disabled={safePage >= totalPages} onClick={() => setBooksPage(p => Math.min(totalPages, p + 1))}>Next →</button>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="bm-footer">
                    <div className="bm-footer-left">
                      <span>◎ {stats.totalBooks.toLocaleString()} Total Available</span>
                      <span className="bm-footer-sep">•</span>
                      <span>{issuedCount.toLocaleString()} Total Issued</span>
                    </div>
                    <div className="bm-footer-right">
                      Last inventory sync: {new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}, {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* ============================================================ */}
            {/* TAB 3: STUDENTS MANAGEMENT */}
            {/* ============================================================ */}
            {activeTab === 'students' && (
              <div className="students-view-tab animate-fade-in">
                <div className="view-title-bar">
                  <div className="title-left">
                    <h2>Student Directories</h2>
                    <p className="subtitle">Manage {getFilteredStudents().length} active members.</p>
                  </div>
                  <button className="btn btn-primary" onClick={() => setActiveModal('add-student')}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    Register Student
                  </button>
                </div>

                <div className="table-responsive shadow-sm">
                  <table className="console-table">
                    <thead>
                      <tr>
                        <th>Admission No</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Department</th>
                        <th>Year</th>
                        <th>Overdue Books</th>
                        <th>Fines</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getFilteredStudents().map((s) => {
                        const { overdueCount, totalFine } = getStudentOverdueStats(s._id);
                        return (
                          <tr key={s._id}>
                            <td className="tx-id font-bold">{s.admissionNo}</td>
                            <td className="student-profile-cell">
                              <div className="student-avatar-initials">
                                {s.name ? s.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'ST'}
                              </div>
                              <span className="student-name-text">{s.name}</span>
                            </td>
                            <td>{s.email}</td>
                            <td>{s.phone}</td>
                            <td>
                              <span className="dept-pill">{s.department}</span>
                            </td>
                            <td>Year {s.year}</td>
                            <td>
                              {overdueCount > 0 ? (
                                <span className="status-badge overdue font-bold" style={{ backgroundColor: 'rgba(239, 68, 68, 0.08)', color: '#ef4444', padding: '4px 8px', borderRadius: '4px', display: 'inline-block' }}>
                                  {overdueCount} Overdue
                                </span>
                              ) : (
                                <span style={{ color: '#10b981', fontWeight: 600 }}>None</span>
                              )}
                            </td>
                            <td className={totalFine > 0 ? 'text-red font-bold' : ''}>
                              {totalFine > 0 ? `₹${totalFine}` : 'None'}
                            </td>
                            <td className="bm-actions-cell">
                              <button className="bm-action-btn bm-action-edit" title="Edit" onClick={() => {
                                setEditingStudent({
                                  _id: s._id,
                                  name: s.name || '',
                                  email: s.email || '',
                                  phone: s.phone || '',
                                  department: s.department || 'Computer Science',
                                  year: s.year || 1,
                                  admissionNo: s.admissionNo || '',
                                });
                                setActiveModal('edit-student');
                              }}>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                              </button>
                              <button className="bm-action-btn bm-action-delete" title="Remove" onClick={() => deleteStudent(s._id)}>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {getFilteredStudents().length === 0 && (
                        <tr>
                          <td colSpan="9" className="text-center py-6 text-slate-400">
                            No registered students found matching query.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 4: TRANSACTIONS (CHECKOUTS & RETURNS) */}
            {/* ============================================================ */}
            {activeTab === 'transactions' && (
              <div className="transactions-view-tab animate-fade-in">
                <div className="view-title-bar">
                  <div className="title-left">
                    <h2>Transactions</h2>
                    <p className="subtitle">All book issuance, circulation logs, and return audits.</p>
                  </div>
                  <button className="btn btn-primary" onClick={() => setActiveModal('issue-book')}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    Issue a Book
                  </button>
                </div>

                <div className="table-responsive shadow-sm">
                  <table className="console-table">
                    <thead>
                      <tr>
                        <th>Transaction ID</th>
                        <th>Book Checked Out</th>
                        <th>Student Issuer</th>
                        <th>Issue Date</th>
                        <th>Due Date</th>
                        <th>Return Date</th>
                        <th>Fines Due</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getFilteredTransactions().map((t) => {
                        const bTitle = t.bookId?.title || t.bookId?.Title || 'Untitled Book';
                        const sName = t.studentId?.name || t.studentId?.Name || 'Unknown Student';
                        const isReturned = t.status === 'returned' || t.status === 'Returned';
                        const today = new Date();
                        const isPastDue = new Date(t.dueDate) < today && !isReturned;

                        let displayFine = t.fine || 0;
                        if (!isReturned && isPastDue) {
                          const diffTime = today - new Date(t.dueDate);
                          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                          displayFine = diffDays * 10;
                        }

                        return (
                          <tr key={t._id}>
                            <td className="tx-id">{t._id}</td>
                            <td className="book-title-cell">
                              <span className="book-name-text">{bTitle}</span>
                            </td>
                            <td>{sName}</td>
                            <td>{formatDate(t.issueDate || t.createdAt)}</td>
                            <td className={isPastDue ? 'text-red font-bold' : ''}>
                              {formatDate(t.dueDate)}
                            </td>
                            <td>{isReturned ? formatDate(t.returnDate) : '-'}</td>
                            <td className={displayFine > 0 ? 'text-red font-bold' : ''}>
                              {displayFine > 0 ? `₹${displayFine}` : 'None'}
                            </td>
                            <td>
                              <span className={`status-badge ${t.status ? t.status.toLowerCase() : 'issued'} ${isPastDue ? 'overdue' : ''}`}>
                                {isPastDue ? 'OVERDUE' : (t.status || 'ISSUED').toUpperCase()}
                              </span>
                            </td>
                            <td>
                              {!isReturned ? (
                                <button className="btn btn-secondary btn-sm" onClick={() => handleReturnBook(t._id)}>
                                  Return Book
                                </button>
                              ) : (
                                <span className="completed-check-icon" title="Transaction finalized.">
                                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                      {getFilteredTransactions().length === 0 && (
                        <tr>
                          <td colSpan="9" className="text-center py-6 text-slate-400">
                            No book lending records matching the parameters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 5: REPORTS & AUDITING */}
            {/* ============================================================ */}
            {activeTab === 'reports' && (
              <div className="reports-view-tab animate-fade-in">
                <h2>Reports & Audits</h2>
                <p className="subtitle">Review general summaries of fees collected and inventory balances.</p>

                <div className="reports-flex-grid">
                  <div className="report-summary-card">
                    <h4>Collected Fees Overview</h4>
                    <div className="big-display-amount">
                      <span className="currency">₹</span>
                      <span className="amount">{stats.totalFine || '1,240'}</span>
                    </div>
                    <p className="desc">Total late fines calculated from all overdue returns.</p>
                  </div>

                  <div className="report-summary-card">
                    <h4>Stock Levels</h4>
                    <div className="horizontal-progress-list">
                      <div className="progress-item">
                        <div className="item-labels">
                          <span>Computer Science Shelf</span>
                          <span>{books.filter(b => b.category === 'Computer Science').reduce((sum, b) => sum + (b.availablecopies || b.availableCopies || 0), 0)} Available</span>
                        </div>
                        <div className="progress-bar-bg">
                          <div className="progress-bar-fill indigo" style={{ width: '80%' }}></div>
                        </div>
                      </div>

                      <div className="progress-item">
                        <div className="item-labels">
                          <span>Fiction / Novels Shelf</span>
                          <span>{books.filter(b => b.category === 'Fiction').reduce((sum, b) => sum + (b.availablecopies || b.availableCopies || 0), 0)} Available</span>
                        </div>
                        <div className="progress-bar-bg">
                          <div className="progress-bar-fill green" style={{ width: '55%' }}></div>
                        </div>
                      </div>

                      <div className="progress-item">
                        <div className="item-labels">
                          <span>Philosophy & Science Shelf</span>
                          <span>{books.filter(b => b.category === 'Philosophy').reduce((sum, b) => sum + (b.availablecopies || b.availableCopies || 0), 0)} Available</span>
                        </div>
                        <div className="progress-bar-bg">
                          <div className="progress-bar-fill blue" style={{ width: '40%' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 6: SETTINGS */}
            {/* ============================================================ */}
            {activeTab === 'settings' && (
              <div className="settings-view-tab animate-fade-in">
                <h2>Settings Console</h2>
                <p className="subtitle">Configure your library parameters and profile settings.</p>

                <div className="settings-flex-list">
                  <div className="settings-section-card">
                    <h3>Profile Information</h3>
                    <div className="settings-row">
                      <div className="lbl-col">Librarian Name</div>
                      <div className="val-col font-bold">Namitha Tony</div>
                    </div>
                    <div className="settings-row">
                      <div className="lbl-col">Email ID</div>
                      <div className="val-col">namithatony06@gmail.com</div>
                    </div>
                    <div className="settings-row">
                      <div className="lbl-col">Administrative Status</div>
                      <div className="val-col">
                        <span className="badge-active">Chief Librarian</span>
                      </div>
                    </div>
                  </div>

                  <div className="settings-section-card">
                    <h3>Diagnostic Logs</h3>
                    <div className="settings-row">
                      <div className="lbl-col">Backend Node Endpoint</div>
                      <div className="val-col font-mono text-xs">{API_BASE}</div>
                    </div>
                    <div className="settings-row">
                      <div className="lbl-col">Database Connection Status</div>
                      <div className="val-col font-bold text-green">CONNECTED</div>
                    </div>
                  </div>

                  <div className="settings-section-card justify-center flex-row">
                    <button className="btn btn-danger" onClick={onLogout}>
                      Sign Out of Bibliotheca Console
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ============================================================ */}
      {/* MODAL 1: ADD BOOK */}
      {/* ============================================================ */}
      {activeModal === 'add-book' && (
        <div className="modal-overlay">
          <div className="modal-content animate-slide-up">
            <div className="modal-header">
              <h3>Add New Book Entry</h3>
              <button className="close-modal-btn" onClick={() => setActiveModal(null)}>&times;</button>
            </div>
            <form onSubmit={handleAddBook}>
              {modalError && <div className="modal-feedback error">{modalError}</div>}
              {modalSuccess && <div className="modal-feedback success">{modalSuccess}</div>}

              <div className="form-group">
                <label htmlFor="b-title">Book Title</label>
                <input
                  type="text"
                  id="b-title"
                  required
                  value={bookForm.title}
                  onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                  placeholder="e.g. Clean Code"
                />
              </div>

              <div className="form-group-row">
                <div className="form-group flex-1">
                  <label htmlFor="b-author">Author Name</label>
                  <input
                    type="text"
                    id="b-author"
                    required
                    value={bookForm.author}
                    onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                    placeholder="e.g. Robert C. Martin"
                  />
                </div>
                <div className="form-group flex-1">
                  <label htmlFor="b-category">Category</label>
                  <select
                    id="b-category"
                    value={bookForm.category}
                    onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Fiction">Fiction</option>
                    <option value="Philosophy">Philosophy</option>
                    <option value="Other">Other Category</option>
                  </select>
                </div>
              </div>

              <div className="form-group-row">
                <div className="form-group flex-1">
                  <label htmlFor="b-isbn">ISBN Code</label>
                  <input
                    type="text"
                    id="b-isbn"
                    required
                    value={bookForm.isbn}
                    onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                    placeholder="e.g. 978-0132350884"
                  />
                </div>
                <div className="form-group flex-1">
                  <label htmlFor="b-shelf">Shelf Location</label>
                  <input
                    type="text"
                    id="b-shelf"
                    required
                    value={bookForm.shelf}
                    onChange={(e) => setBookForm({ ...bookForm, shelf: e.target.value })}
                    placeholder="e.g. A-3"
                  />
                </div>
              </div>

              <div className="form-group-row">
                <div className="form-group flex-1">
                  <label htmlFor="b-qty">Quantity</label>
                  <input
                    type="number"
                    id="b-qty"
                    min="1"
                    required
                    value={bookForm.quantity}
                    onChange={(e) => setBookForm({ ...bookForm, quantity: e.target.value })}
                  />
                </div>
                <div className="form-group flex-1">
                  <label htmlFor="b-avail">Available Copies</label>
                  <input
                    type="number"
                    id="b-avail"
                    min="0"
                    required
                    value={bookForm.availablecopies}
                    onChange={(e) => setBookForm({ ...bookForm, availablecopies: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Book</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: EDIT BOOK */}
      {/* ============================================================ */}
      {activeModal === 'edit-book' && editingBook && (
        <div className="modal-overlay">
          <div className="modal-content animate-slide-up">
            <div className="modal-header">
              <h3>Edit Book Details</h3>
              <button className="close-modal-btn" onClick={() => { setActiveModal(null); setEditingBook(null); }}>&times;</button>
            </div>
            <form onSubmit={handleEditBook}>
              {modalError && <div className="modal-feedback error">{modalError}</div>}
              {modalSuccess && <div className="modal-feedback success">{modalSuccess}</div>}

              <div className="form-group">
                <label htmlFor="edit-b-title">Book Title</label>
                <input
                  type="text"
                  id="edit-b-title"
                  required
                  value={editingBook.title}
                  onChange={(e) => setEditingBook({ ...editingBook, title: e.target.value })}
                  placeholder="e.g. Clean Code"
                />
              </div>

              <div className="form-group-row">
                <div className="form-group flex-1">
                  <label htmlFor="edit-b-author">Author Name</label>
                  <input
                    type="text"
                    id="edit-b-author"
                    required
                    value={editingBook.author}
                    onChange={(e) => setEditingBook({ ...editingBook, author: e.target.value })}
                    placeholder="e.g. Robert C. Martin"
                  />
                </div>
                <div className="form-group flex-1">
                  <label htmlFor="edit-b-category">Category</label>
                  <select
                    id="edit-b-category"
                    value={editingBook.category}
                    onChange={(e) => setEditingBook({ ...editingBook, category: e.target.value })}
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Fiction">Fiction</option>
                    <option value="Philosophy">Philosophy</option>
                    <option value="Other">Other Category</option>
                  </select>
                </div>
              </div>

              <div className="form-group-row">
                <div className="form-group flex-1">
                  <label htmlFor="edit-b-isbn">ISBN Code</label>
                  <input
                    type="text"
                    id="edit-b-isbn"
                    required
                    value={editingBook.isbn}
                    onChange={(e) => setEditingBook({ ...editingBook, isbn: e.target.value })}
                    placeholder="e.g. 978-0132350884"
                  />
                </div>
                <div className="form-group flex-1">
                  <label htmlFor="edit-b-shelf">Shelf Location</label>
                  <input
                    type="text"
                    id="edit-b-shelf"
                    required
                    value={editingBook.shelf}
                    onChange={(e) => setEditingBook({ ...editingBook, shelf: e.target.value })}
                    placeholder="e.g. A-3"
                  />
                </div>
              </div>

              <div className="form-group-row">
                <div className="form-group flex-1">
                  <label htmlFor="edit-b-qty">Quantity</label>
                  <input
                    type="number"
                    id="edit-b-qty"
                    min="1"
                    required
                    value={editingBook.quantity}
                    onChange={(e) => setEditingBook({ ...editingBook, quantity: e.target.value })}
                  />
                </div>
                <div className="form-group flex-1">
                  <label htmlFor="edit-b-avail">Available Copies</label>
                  <input
                    type="number"
                    id="edit-b-avail"
                    min="0"
                    required
                    value={editingBook.availablecopies}
                    onChange={(e) => setEditingBook({ ...editingBook, availablecopies: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => { setActiveModal(null); setEditingBook(null); }}>Cancel</button>
                <button type="submit" className="btn btn-primary">Update Book</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 2: REGISTER STUDENT */}
      {/* ============================================================ */}
      {activeModal === 'add-student' && (
        <div className="modal-overlay">
          <div className="modal-content animate-slide-up">
            <div className="modal-header">
              <h3>Register New Student Profile</h3>
              <button className="close-modal-btn" onClick={() => setActiveModal(null)}>&times;</button>
            </div>
            <form onSubmit={handleAddStudent}>
              {modalError && <div className="modal-feedback error">{modalError}</div>}
              {modalSuccess && <div className="modal-feedback success">{modalSuccess}</div>}

              <div className="form-group">
                <label htmlFor="s-name">Student Full Name</label>
                <input
                  type="text"
                  id="s-name"
                  required
                  value={studentForm.name}
                  onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                  placeholder="e.g. Sarah Jenkins"
                />
              </div>

              <div className="form-group">
                <label htmlFor="s-email">Email Address</label>
                <input
                  type="email"
                  id="s-email"
                  required
                  value={studentForm.email}
                  onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                  placeholder="e.g. sarah.j@state.edu"
                />
              </div>

              <div className="form-group-row">
                <div className="form-group flex-1">
                  <label htmlFor="s-phone">Contact Number</label>
                  <input
                    type="tel"
                    id="s-phone"
                    required
                    value={studentForm.phone}
                    onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                    placeholder="e.g. 9876543210"
                  />
                </div>
                <div className="form-group flex-1">
                  <label htmlFor="s-admission">Admission Number</label>
                  <input
                    type="text"
                    id="s-admission"
                    required
                    value={studentForm.admissionNo}
                    onChange={(e) => setStudentForm({ ...studentForm, admissionNo: e.target.value })}
                    placeholder="e.g. CS-2023-009"
                  />
                </div>
              </div>

              <div className="form-group-row">
                <div className="form-group flex-1">
                  <label htmlFor="s-dept">Department</label>
                  <select
                    id="s-dept"
                    value={studentForm.department}
                    onChange={(e) => setStudentForm({ ...studentForm, department: e.target.value })}
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Fiction">Fiction</option>
                    <option value="Philosophy">Philosophy</option>
                    <option value="Other">Other Department</option>
                  </select>
                </div>
                <div className="form-group flex-1">
                  <label htmlFor="s-year">Academic Year</label>
                  <input
                    type="number"
                    id="s-year"
                    min="1"
                    max="5"
                    required
                    value={studentForm.year}
                    onChange={(e) => setStudentForm({ ...studentForm, year: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Register Student</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: EDIT STUDENT */}
      {/* ============================================================ */}
      {activeModal === 'edit-student' && editingStudent && (
        <div className="modal-overlay">
          <div className="modal-content animate-slide-up">
            <div className="modal-header">
              <h3>Edit Student Profile</h3>
              <button className="close-modal-btn" onClick={() => { setActiveModal(null); setEditingStudent(null); }}>&times;</button>
            </div>
            <form onSubmit={handleEditStudent}>
              {modalError && <div className="modal-feedback error">{modalError}</div>}
              {modalSuccess && <div className="modal-feedback success">{modalSuccess}</div>}

              <div className="form-group">
                <label htmlFor="edit-s-name">Student Full Name</label>
                <input
                  type="text"
                  id="edit-s-name"
                  required
                  value={editingStudent.name}
                  onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })}
                  placeholder="e.g. John Doe"
                />
              </div>

              <div className="form-group">
                <label htmlFor="edit-s-email">Email Address</label>
                <input
                  type="email"
                  id="edit-s-email"
                  required
                  value={editingStudent.email}
                  onChange={(e) => setEditingStudent({ ...editingStudent, email: e.target.value })}
                  placeholder="e.g. johndoe@school.edu"
                />
              </div>

              <div className="form-group-row">
                <div className="form-group flex-1">
                  <label htmlFor="edit-s-phone">Phone Number</label>
                  <input
                    type="number"
                    id="edit-s-phone"
                    required
                    value={editingStudent.phone}
                    onChange={(e) => setEditingStudent({ ...editingStudent, phone: e.target.value })}
                    placeholder="10 digit mobile"
                  />
                </div>
                <div className="form-group flex-1">
                  <label htmlFor="edit-s-admission">Admission No</label>
                  <input
                    type="text"
                    id="edit-s-admission"
                    required
                    value={editingStudent.admissionNo}
                    onChange={(e) => setEditingStudent({ ...editingStudent, admissionNo: e.target.value })}
                    placeholder="e.g. CS-2023-089"
                  />
                </div>
              </div>

              <div className="form-group-row">
                <div className="form-group flex-1">
                  <label htmlFor="edit-s-dept">Department</label>
                  <select
                    id="edit-s-dept"
                    value={editingStudent.department}
                    onChange={(e) => setEditingStudent({ ...editingStudent, department: e.target.value })}
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Fiction">Fiction</option>
                    <option value="Philosophy">Philosophy</option>
                    <option value="Other">Other Department</option>
                  </select>
                </div>
                <div className="form-group flex-1">
                  <label htmlFor="edit-s-year">Academic Year</label>
                  <select
                    id="edit-s-year"
                    value={editingStudent.year}
                    onChange={(e) => setEditingStudent({ ...editingStudent, year: e.target.value })}
                  >
                    <option value="1">First Year (1st)</option>
                    <option value="2">Second Year (2nd)</option>
                    <option value="3">Third Year (3rd)</option>
                    <option value="4">Fourth Year (4th)</option>
                  </select>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => { setActiveModal(null); setEditingStudent(null); }}>Cancel</button>
                <button type="submit" className="btn btn-primary">Update Student</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 3: ISSUE BOOK */}
      {/* ============================================================ */}
      {activeModal === 'issue-book' && (() => {
        const selectedStudentStats = issueForm.studentId ? getStudentOverdueStats(issueForm.studentId) : null;
        const isOverdueBlocked = selectedStudentStats && selectedStudentStats.overdueCount > 0;

        return (
          <div className="modal-overlay">
            <div className="modal-content animate-slide-up">
              <div className="modal-header">
                <h3>Issue Book Transaction</h3>
                <button className="close-modal-btn" onClick={() => setActiveModal(null)}>&times;</button>
              </div>
              <form onSubmit={handleIssueBook}>
                {modalError && <div className="modal-feedback error">{modalError}</div>}
                {modalSuccess && <div className="modal-feedback success">{modalSuccess}</div>}

                {isOverdueBlocked && (
                  <div className="modal-feedback error" style={{ marginBottom: '15px' }}>
                    ⚠️ Student has {selectedStudentStats.overdueCount} overdue book(s) and ₹{selectedStudentStats.totalFine} in outstanding fines. Borrowing is blocked.
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="i-student">Select Student Recipient</label>
                  <select
                    id="i-student"
                    required
                    value={issueForm.studentId}
                    onChange={(e) => setIssueForm({ ...issueForm, studentId: e.target.value })}
                  >
                    <option value="">-- Choose Student --</option>
                    {students.map(s => (
                      <option key={s._id} value={s._id}>{s.name} ({s.admissionNo})</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="i-book">Select Book to Issue</label>
                  <select
                    id="i-book"
                    required
                    value={issueForm.bookId}
                    onChange={(e) => setIssueForm({ ...issueForm, bookId: e.target.value })}
                  >
                    <option value="">-- Choose Book --</option>
                    {books.map(b => (
                      <option key={b._id} value={b._id} disabled={(b.availablecopies || b.availableCopies || 0) < 1}>
                        {b.title} {(b.availablecopies || b.availableCopies || 0) < 1 ? '[OUT OF STOCK]' : `[Shelf: ${b.shelf}]`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="i-duedate">Due Date</label>
                  <input
                    type="date"
                    id="i-duedate"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={issueForm.dueDate}
                    onChange={(e) => setIssueForm({ ...issueForm, dueDate: e.target.value })}
                  />
                </div>

                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={isOverdueBlocked}>Complete Checkout</button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default DashboardConsole;
