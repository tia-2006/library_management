import React, { useState } from 'react';
import './LandingPage.css';

const LandingPage = ({ onNavigateToLogin, isLoggedIn }) => {
  const [formData, setFormData] = useState({ name: '', email: '', role: 'Student', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API request
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setFormData({ name: '', email: '', role: 'Student', message: '' });
    }, 1200);
  };

  const handleScroll = (id) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="landing-wrapper">
      {/* NAVBAR */}
      <header className="landing-navbar">
        <div className="landing-logo" onClick={() => handleScroll('hero')}>
          <div className="logo-svg-wrapper">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
          <span>Bibliotheca</span>
        </div>

        {/* Mobile Navigation Trigger */}
        <button 
          className="landing-mobile-toggle" 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Navigation Menu"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            {mobileMenuOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </>
            ) : (
              <>
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </>
            )}
          </svg>
        </button>

        {/* Navigation Links */}
        <nav className={`landing-nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <button className="nav-link-btn" onClick={() => handleScroll('features')}>Features</button>
          <button className="nav-link-btn" onClick={() => handleScroll('stats')}>Statistics</button>
          <button className="nav-link-btn" onClick={() => handleScroll('contact')}>Contact</button>
          <button 
            className="btn btn-primary landing-nav-cta" 
            onClick={onNavigateToLogin}
          >
            {isLoggedIn ? 'Go to Dashboard' : 'Sign In'}
          </button>
        </nav>
      </header>

      {/* HERO SECTION */}
      <section id="hero" className="landing-hero-section">
        <div className="hero-content">
          <div className="badge-promo">Next-Gen Library Management</div>
          <h1 className="hero-title">
            The Modern Operating System for <span className="gradient-text">Academic Libraries</span>
          </h1>
          <p className="hero-subtitle">
            Streamline cataloging, student registrations, book issues, and automated fine collections inside a single, unified database dashboard.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary btn-hero" onClick={() => handleScroll('features')}>
              Explore Features
            </button>
            <button className="btn btn-secondary btn-hero" onClick={onNavigateToLogin}>
              {isLoggedIn ? 'Access Console' : 'Sign In to Console'}
            </button>
          </div>
        </div>

        {/* ILLUSTRATIVE HERO GRAPHIC */}
        <div className="hero-visual">
          <div className="visual-card-preview">
            <div className="visual-header">
              <span className="dot dot-red"></span>
              <span className="dot dot-yellow"></span>
              <span className="dot dot-green"></span>
              <span className="visual-title">bibliotheca-dashboard.app</span>
            </div>
            <div className="visual-body">
              <div className="visual-sidebar">
                <div className="sidebar-line active"></div>
                <div className="sidebar-line"></div>
                <div className="sidebar-line"></div>
                <div className="sidebar-line"></div>
              </div>
              <div className="visual-main">
                <div className="visual-grid-row">
                  <div className="visual-block-card">
                    <span className="lbl">Books</span>
                    <span className="val">12,842</span>
                  </div>
                  <div className="visual-block-card">
                    <span className="lbl">Issued</span>
                    <span className="val">1,120</span>
                  </div>
                  <div className="visual-block-card warning">
                    <span className="lbl">Overdue</span>
                    <span className="val">48</span>
                  </div>
                </div>
                <div className="visual-chart-box">
                  <div className="chart-bar-line" style={{ height: '60%' }}></div>
                  <div className="chart-bar-line" style={{ height: '85%' }}></div>
                  <div className="chart-bar-line" style={{ height: '45%' }}></div>
                  <div className="chart-bar-line" style={{ height: '70%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="landing-features-section">
        <div className="section-title-wrapper">
          <h2>Engineered for Modern Librarians</h2>
          <p className="subtitle">Powerful features designed to automate workflows and enhance book circulation speeds.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon bg-indigo">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
              </svg>
            </div>
            <h3>Catalog Inventory</h3>
            <p>Maintain titles, authors, categories, available quantities, ISBN details, and physical shelf coordinates in a clean layout.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon bg-green">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <h3>Student Directories</h3>
            <p>Track academic registration numbers, contact detail logs, department classifications, and active borrow counts in real-time.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon bg-blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
              </svg>
            </div>
            <h3>Borrowing Transactions</h3>
            <p>Issue checkout requests, verify quantities, monitor due dates, and update returned items dynamically with one-click return actions.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon bg-red">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </div>
            <h3>Automated Fines</h3>
            <p>Configure standard daily late charges. System automatically calculates fines for overdue books when returning collections.</p>
          </div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section id="stats" className="landing-stats-section">
        <div className="stats-inner-grid">
          <div className="stats-text-block">
            <h2>Trusted by Academic Circles</h2>
            <p>Bibliotheca integrates departments together, removing paperwork from book circulations. See the live catalog overview metrics.</p>
          </div>
          <div className="stats-numerical-block">
            <div className="stat-pill-item">
              <span className="stat-num">12K+</span>
              <span className="stat-lbl">Titles Tracked</span>
            </div>
            <div className="stat-pill-item">
              <span className="stat-num">3.2K</span>
              <span className="stat-lbl">Active Readers</span>
            </div>
            <div className="stat-pill-item">
              <span className="stat-num">99.8%</span>
              <span className="stat-lbl">Database Uptime</span>
            </div>
            <div className="stat-pill-item animate-pulse">
              <span className="stat-num">48</span>
              <span className="stat-lbl">Overdue Today</span>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT / JOIN FORM */}
      <section id="contact" className="landing-contact-section">
        <div className="contact-card">
          <div className="contact-header">
            <h2>Get Started Today</h2>
            <p>Request console credentials or register interest in adopting Bibliotheca for your campus.</p>
          </div>

          {isSubmitted ? (
            <div className="form-success-banner animate-slide-up">
              <div className="success-icon-wrapper">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <h3>Request Submitted!</h3>
              <p>Thank you for your interest. Bibliotheca support will reach out to your registered email soon.</p>
              <button className="btn btn-secondary btn-sm" onClick={() => setIsSubmitted(false)}>Submit another request</button>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-row-grid">
                <div className="form-input-group-col">
                  <label htmlFor="user-name">Full Name</label>
                  <input 
                    type="text" 
                    id="user-name" 
                    required 
                    placeholder="Namitha Tony"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="form-input-group-col">
                  <label htmlFor="user-email">Email Address</label>
                  <input 
                    type="email" 
                    id="user-email" 
                    required 
                    placeholder="namitha@college.edu"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-input-group-col">
                <label htmlFor="user-role">Your Role</label>
                <select 
                  id="user-role"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                >
                  <option value="Student">Student</option>
                  <option value="Librarian">Chief Librarian</option>
                  <option value="Admin">System Administrator</option>
                  <option value="Institution">Academic Institution Head</option>
                </select>
              </div>

              <div className="form-input-group-col">
                <label htmlFor="user-message">Institution Details & Message</label>
                <textarea 
                  id="user-message" 
                  rows="4" 
                  required 
                  placeholder="Tell us about your campus library size or requests..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                ></textarea>
              </div>

              <button type="submit" className="btn btn-primary btn-submit-form" disabled={isSubmitting}>
                {isSubmitting ? 'Sending Request...' : 'Send Inquiry Request'}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="footer-top-row">
          <div className="footer-brand">
            <div className="logo-svg-wrapper small">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>
            <span>Bibliotheca Library Management</span>
          </div>
          <div className="footer-links-grid">
            <div className="footer-col">
              <h4>Product</h4>
              <button onClick={() => handleScroll('features')}>Console Features</button>
              <button onClick={() => handleScroll('stats')}>Data Reports</button>
            </div>
            <div className="footer-col">
              <h4>Support</h4>
              <button onClick={() => handleScroll('contact')}>Contact Campus Help</button>
              <button onClick={onNavigateToLogin}>Staff Login</button>
            </div>
          </div>
        </div>
        <div className="footer-bottom-row">
          <p>© 2026 Bibliotheca Systems Inc. All rights reserved.</p>
          <p className="italic">Designed for next-gen academic circles.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
