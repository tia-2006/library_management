import React, { useState } from 'react';
import './ResetPassword.css';

const ResetPassword = ({ token, onBackToLogin }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match. Please try again.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`http://localhost:5000/api/auth/reset-password/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword, confirmPassword }),
      });

      let data = {};
      try { data = await response.json(); } catch (jsonErr) {}

      if (response.ok) {
        setSuccess('Password reset successful! Redirecting to login...');
        setTimeout(() => {
          onBackToLogin('Password reset successful! You can now sign in with your new password.');
          // Clear URL pathname to avoid staying on the reset path
          window.history.replaceState({}, document.title, "/");
        }, 2000);
      } else {
        setError(data.message || 'Failed to reset password. The link may be invalid or expired.');
      }
    } catch (err) {
      setError('Cannot connect to the server. Is the backend running?');
    } finally {
      setIsLoading(false);
    }
  };

  const EyeOpenIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
      <circle cx="12" cy="12" r="3"></circle>
    </svg>
  );

  const EyeClosedIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
      <line x1="1" y1="1" x2="23" y2="23"></line>
    </svg>
  );

  return (
    <div className="rp-container">
      <div className="rp-card">
        <div className="rp-header">
          <h2>Reset Password</h2>
          <p>Create a strong new password for your account.</p>
        </div>

        {error && <div className="rp-message rp-error">{error}</div>}
        {success && <div className="rp-message rp-success">{success}</div>}

        <form className="rp-form" onSubmit={handleResetPassword}>
          <div className="rp-input-group">
            <div className="rp-input-wrapper">
              <span className="rp-input-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
              </span>
              <input
                type={showNewPassword ? 'text' : 'password'}
                id="rp-new-password"
                placeholder="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button type="button" className="rp-toggle-btn" onClick={() => setShowNewPassword(!showNewPassword)} tabIndex="-1" aria-label="Toggle password visibility">
                {showNewPassword ? <EyeOpenIcon /> : <EyeClosedIcon />}
              </button>
            </div>
          </div>

          <div className="rp-input-group">
            <div className="rp-input-wrapper">
              <span className="rp-input-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
              </span>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="rp-confirm-password"
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button type="button" className="rp-toggle-btn" onClick={() => setShowConfirmPassword(!showConfirmPassword)} tabIndex="-1" aria-label="Toggle confirm password visibility">
                {showConfirmPassword ? <EyeOpenIcon /> : <EyeClosedIcon />}
              </button>
            </div>
          </div>

          <button type="submit" className="rp-button" disabled={isLoading}>
            {isLoading ? 'Resetting Password...' : 'Reset Password'}
          </button>
        </form>

        <button type="button" className="rp-back-btn" onClick={() => {
          window.history.replaceState({}, document.title, "/");
          onBackToLogin();
        }}>
          ← Back to Sign In
        </button>
      </div>
    </div>
  );
};

export default ResetPassword;
