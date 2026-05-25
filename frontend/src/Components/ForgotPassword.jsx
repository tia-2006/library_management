import React, { useState } from 'react';
import './ForgotPassword.css';

const ForgotPassword = ({ onBackToLogin }) => {
  const [step, setStep] = useState('email'); // 'email' | 'otp' | 'reset'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      let data = {};
      try { data = await response.json(); } catch (jsonErr) {}

      if (response.ok) {
        setSuccess('OTP sent successfully to your email.');
        setStep('otp');
      } else {
        setError(data.message || 'Failed to send OTP. Please try again.');
      }
    } catch (err) {
      setError('Cannot connect to the server. Is the backend running?');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/verify-reset-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });

      let data = {};
      try { data = await response.json(); } catch (jsonErr) {}

      if (response.ok) {
        setSuccess('OTP verified! Please set your new password.');
        setStep('reset');
      } else {
        setError(data.message || 'Invalid OTP. Please try again.');
      }
    } catch (err) {
      setError('Cannot connect to the server. Is the backend running?');
    } finally {
      setIsLoading(false);
    }
  };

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
      const response = await fetch('http://localhost:5000/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, password: newPassword }),
      });

      let data = {};
      try { data = await response.json(); } catch (jsonErr) {}

      if (response.ok) {
        onBackToLogin('Password reset successful! You can now sign in with your new password.');
      } else {
        setError(data.message || 'Failed to reset password. Please try again.');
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

  const stepTitles = {
    email: { title: 'Forgot Password', subtitle: 'Enter your email to receive a one-time reset code.' },
    otp: { title: 'Verify OTP', subtitle: `We've sent a 6-digit code to ${email}. Please check your inbox.` },
    reset: { title: 'New Password', subtitle: 'Create a strong new password for your account.' },
  };

  return (
    <div className="fp-container">
      <div className="fp-card">

        {/* Step indicator */}
        <div className="fp-steps">
          {['email', 'otp', 'reset'].map((s, i) => (
            <React.Fragment key={s}>
              <div className={`fp-step-dot ${step === s ? 'active' : (['otp', 'reset'].indexOf(step) > ['otp', 'reset'].indexOf(s) || (step === 'otp' && i === 0) || (step === 'reset')) && i < ['email', 'otp', 'reset'].indexOf(step) ? 'done' : ''}`}>
                {i < ['email', 'otp', 'reset'].indexOf(step) ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                ) : i + 1}
              </div>
              {i < 2 && <div className={`fp-step-line ${['email', 'otp', 'reset'].indexOf(step) > i ? 'done' : ''}`}></div>}
            </React.Fragment>
          ))}
        </div>

        <div className="fp-header">
          <h2>{stepTitles[step].title}</h2>
          <p>{stepTitles[step].subtitle}</p>
        </div>

        {error && <div className="fp-message fp-error">{error}</div>}
        {success && <div className="fp-message fp-success">{success}</div>}

        {/* Step 1: Email */}
        {step === 'email' && (
          <form className="fp-form" onSubmit={handleSendOtp}>
            <div className="fp-input-group">
              <div className="fp-input-wrapper">
                <span className="fp-input-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                    <polyline points="22,6 12,13 2,6"></polyline>
                  </svg>
                </span>
                <input
                  type="email"
                  id="fp-email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <button type="submit" className="fp-button" disabled={isLoading}>
              {isLoading ? 'Sending OTP...' : 'Send Reset Code'}
            </button>
          </form>
        )}

        {/* Step 2: OTP */}
        {step === 'otp' && (
          <form className="fp-form" onSubmit={handleVerifyOtp}>
            <div className="fp-input-group">
              <div className="fp-input-wrapper fp-otp-wrapper">
                <span className="fp-input-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                  </svg>
                </span>
                <input
                  type="text"
                  id="fp-otp"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                  required
                />
              </div>
            </div>
            <button type="submit" className="fp-button" disabled={isLoading}>
              {isLoading ? 'Verifying...' : 'Verify OTP'}
            </button>
            <button type="button" className="fp-resend-btn" onClick={handleSendOtp} disabled={isLoading}>
              Didn't receive the code? <span>Resend OTP</span>
            </button>
          </form>
        )}

        {/* Step 3: New Password */}
        {step === 'reset' && (
          <form className="fp-form" onSubmit={handleResetPassword}>
            <div className="fp-input-group">
              <div className="fp-input-wrapper">
                <span className="fp-input-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                  </svg>
                </span>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  id="fp-new-password"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                <button type="button" className="fp-toggle-btn" onClick={() => setShowNewPassword(!showNewPassword)} tabIndex="-1" aria-label="Toggle password visibility">
                  {showNewPassword ? <EyeOpenIcon /> : <EyeClosedIcon />}
                </button>
              </div>
            </div>
            <div className="fp-input-group">
              <div className="fp-input-wrapper">
                <span className="fp-input-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                  </svg>
                </span>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="fp-confirm-password"
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button type="button" className="fp-toggle-btn" onClick={() => setShowConfirmPassword(!showConfirmPassword)} tabIndex="-1" aria-label="Toggle confirm password visibility">
                  {showConfirmPassword ? <EyeOpenIcon /> : <EyeClosedIcon />}
                </button>
              </div>
            </div>
            <button type="submit" className="fp-button" disabled={isLoading}>
              {isLoading ? 'Resetting Password...' : 'Reset Password'}
            </button>
          </form>
        )}

        <button type="button" className="fp-back-btn" onClick={() => onBackToLogin()}>
          ← Back to Sign In
        </button>
      </div>
    </div>
  );
};

export default ForgotPassword;
