import React, { useState } from 'react';
import Login from './Components/Login';
import ForgotPassword from './Components/ForgotPassword';

function App() {
  const [page, setPage] = useState('login');
  const [successMessage, setSuccessMessage] = useState('');

  const navigateToForgot = () => {
    setSuccessMessage('');
    setPage('forgot-password');
  };

  const navigateToLogin = (msg = '') => {
    setSuccessMessage(msg);
    setPage('login');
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
    </div>
  );
}

export default App;
