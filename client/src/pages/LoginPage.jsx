import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { CalendarIcon, BoardIcon, FileIcon } from '../components/Icons';
import './LoginPage.css';

export default function LoginPage() {
  const [isSignIn, setIsSignIn] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(true);
  const [notice, setNotice] = useState('');
  const { login, register } = useAuth();

  // Show why the user was sent back here (e.g. the session expired).
  useEffect(() => {
    const msg = sessionStorage.getItem('authMessage');
    if (msg) {
      setNotice(msg);
      sessionStorage.removeItem('authMessage');
    }
  }, []);

  const switchMode = (signIn) => {
    setIsSignIn(signIn);
    setError('');
    setNotice('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!isSignIn) {
      if (!name.trim()) {
        setError('Please enter your name.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
    }
    setLoading(true);
    try {
      if (isSignIn) {
        await login(email.trim(), password, remember);
      } else {
        await register(email.trim(), password, name.trim(), remember);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-brand">
          <div className="brand-icon">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="6" fill="#2D4F3F"/>
              <circle cx="10" cy="12" r="2" fill="#F5F0E8"/>
              <circle cx="18" cy="12" r="2" fill="#F5F0E8"/>
              <path d="M8 18 C8 14, 20 14, 20 18" stroke="#F5F0E8" strokeWidth="1.5" fill="none"/>
              <line x1="10" y1="8" x2="10" y2="6" stroke="#F5F0E8" strokeWidth="1.5"/>
              <line x1="18" y1="8" x2="18" y2="6" stroke="#F5F0E8" strokeWidth="1.5"/>
            </svg>
          </div>
          <span className="brand-name">Fika</span>
        </div>
        <h1 className="login-headline">
          Every application.<br />
          One board.
        </h1>
        <p className="login-subtext">
          Track deadlines, online assessments and interviews{' '}<br />
          for the whole recruiting season. Free, with no setup.
        </p>
        <div className="login-features">
          <div className="feature">
            <span className="feature-icon"><CalendarIcon size={18} /></span>
            <span>See what is due this week at a glance</span>
          </div>
          <div className="feature">
            <span className="feature-icon"><BoardIcon size={18} /></span>
            <span>Drag cards as you move through each round</span>
          </div>
          <div className="feature">
            <span className="feature-icon"><FileIcon size={18} /></span>
            <span>Keep notes and files for every interview</span>
          </div>
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <div className="login-tabs">
            <button
              className={`login-tab ${isSignIn ? 'active' : ''}`}
              type="button"
              onClick={() => switchMode(true)}
            >
              Sign in
            </button>
            <button
              className={`login-tab ${!isSignIn ? 'active' : ''}`}
              type="button"
              onClick={() => switchMode(false)}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {notice && <p className="login-notice" role="status">{notice}</p>}
            {!isSignIn && (
              <div className="form-group">
                <label htmlFor="login-name">Name</label>
                <input
                  id="login-name"
                  autoComplete="name"
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}
            <div className="form-group">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                autoComplete="email"
                type="email"
                placeholder="netid@illinois.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                autoComplete={isSignIn ? 'current-password' : 'new-password'}
                minLength={isSignIn ? undefined : 8}
                placeholder={isSignIn ? 'Your password' : 'At least 8 characters'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {!isSignIn && <span className="login-hint">At least 8 characters.</span>}
            </div>

            <label className="login-remember">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Keep me signed in
            </label>

            {error && <p className="login-error" role="alert">{error}</p>}

            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? 'Please wait...' : isSignIn ? 'Sign in' : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
