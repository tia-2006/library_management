import React, { useState } from 'react';
import Login from './Components/Login';
import ForgotPassword from './Components/ForgotPassword';
import ResetPassword from './Components/ResetPassword';

function App() {
  const getPageFromUrl = () => {
    const path = window.location.pathname;
    if (path.startsWith('/reset-password/')) {
      return 'reset-password';
    }
    return 'login';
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

  const navigateToForgot = () => {
    setSuccessMessage('');
    setPage('forgot-password');
  };

  const navigateToLogin = (msg = '') => {
    setSuccessMessage(msg);
    setPage('login');
    setResetToken('');
  };

  return (
    <div>
      {page === 'login' && (
        <Login
          onNavigateToForgot={navigateToForgot}
          initialSuccessMessage={successMessage}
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
    </div>
  );
}

export default App;

