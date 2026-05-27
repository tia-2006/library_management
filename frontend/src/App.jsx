import React, { useState, useEffect } from 'react';
import Login from './Components/Login';
import ForgotPassword from './Components/ForgotPassword';
import ResetPassword from './Components/ResetPassword';
import DashboardConsole from './Components/DashboardConsole';
import LandingPage from './Components/LandingPage';

function App() {
  const getPageFromUrl = () => {
    const path = window.location.pathname;
    if (path.startsWith('/reset-password/')) {
      return 'reset-password';
    }
    // Check if token exists in localStorage
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      return 'dashboard';
    }
    return 'landing';
  };

  const getResetTokenFromUrl = () => {
    const path = window.location.pathname;
    if (path.startsWith('/reset-password/')) {
      return path.split('/reset-password/')[1];
    }
    return '';
  };

  const [page, setPage] = useState(getPageFromUrl());
  const [successMessage, setSuccessMessage] = useState('');
  const [resetToken, setResetToken] = useState(getResetTokenFromUrl());
  const [token, setToken] = useState(localStorage.getItem('token') || '');

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      setToken(savedToken);
      setPage('dashboard');
    }
  }, []);

  const handleLoginSuccess = (authToken) => {
    localStorage.setItem('token', authToken);
    setToken(authToken);
    setPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setToken('');
    setPage('landing');
  };

  const navigateToForgot = () => {
    setSuccessMessage('');
    setPage('forgot-password');
  };

  const navigateToLogin = (msg = '') => {
    setSuccessMessage(msg);
    setPage('login');
    setResetToken('');
  };

  const navigateToLanding = () => {
    setPage('landing');
  };

  return (
    <div>
      {page === 'landing' && (
        <LandingPage
          onNavigateToLogin={() => setPage(token ? 'dashboard' : 'login')}
          isLoggedIn={!!token}
        />
      )}
      {page === 'login' && (
        <Login
          onNavigateToForgot={navigateToForgot}
          initialSuccessMessage={successMessage}
          onLoginSuccess={handleLoginSuccess}
          onBackToHome={navigateToLanding}
        />
      )}
      {page === 'forgot-password' && (
        <ForgotPassword
          onBackToLogin={navigateToLogin}
        />
      )}
      {page === 'reset-password' && (
        <ResetPassword
          token={resetToken}
          onBackToLogin={navigateToLogin}
        />
      )}
      {page === 'dashboard' && (
        <DashboardConsole
          token={token}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

export default App;


