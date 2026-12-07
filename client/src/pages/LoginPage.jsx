import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { CalendarIcon, BoardIcon, FileIcon } from '../components/Icons';
import Logo from '../components/Logo';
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
      <section className="login-left" aria-label="About Fika">
        <div className="login-brand">
          <Logo size={30} />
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

        <ProductPreview />

        <ul className="login-features">
          <li><CalendarIcon size={16} /> See what is due this week</li>
          <li><BoardIcon size={16} /> Drag cards through each round</li>
          <li><FileIcon size={16} /> Notes and files for every interview</li>
        </ul>
      </section>

      <section className="login-right">
        <div className="login-card">
          <h2 className="login-card-title">{isSignIn ? 'Welcome back' : 'Create your account'}</h2>
          <p className="login-card-subtitle">
            {isSignIn ? 'Sign in to see your board.' : 'It takes less than a minute.'}
          </p>

          <div className="login-tabs" role="tablist" aria-label="Sign in or create an account">
            <button
              role="tab"
              aria-selected={isSignIn}
              className={`login-tab ${isSignIn ? 'active' : ''}`}
              type="button"
              onClick={() => switchMode(true)}
            >
              Sign in
            </button>
            <button
              role="tab"
              aria-selected={!isSignIn}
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
              <div className="field">
                <label className="field-label" htmlFor="login-name">Name</label>
                <input
                  id="login-name"
                  className="input"
                  autoComplete="name"
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}
            <div className="field">
              <label className="field-label" htmlFor="login-email">Email</label>
              <input
                id="login-email"
                className="input"
                autoComplete="email"
                type="email"
                placeholder="netid@illinois.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="login-password">Password</label>
              <input
                id="login-password"
                className="input"
                type="password"
                autoComplete={isSignIn ? 'current-password' : 'new-password'}
                minLength={isSignIn ? undefined : 8}
                placeholder={isSignIn ? 'Your password' : 'At least 8 characters'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-describedby={!isSignIn ? 'login-password-hint' : undefined}
                required
              />
              {!isSignIn && <span id="login-password-hint" className="field-hint">At least 8 characters.</span>}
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

            <button type="submit" className="btn-primary login-submit" disabled={loading}>
              {loading ? 'Please wait…' : isSignIn ? 'Sign in' : 'Create account'}
            </button>
          </form>
        </div>
        <p className="login-footnote">Your data is private: only you can see your applications and files.</p>
      </section>
    </div>
  );
}

// A small, static picture of the board, so people see the product before signing up.
function ProductPreview() {
  const columns = [
    { name: 'Applied', color: 'var(--stage-applied)', cards: [['Stripe', 'SWE Intern', 'Apply by Dec 12']] },
    { name: 'Interviewing', color: 'var(--stage-interviewing)', cards: [['Notion', 'Frontend Intern', 'Tomorrow', true], ['Figma', 'Design Intern']] },
    { name: 'Offer', color: 'var(--stage-offer)', cards: [['Datadog', 'SWE Intern', 'Decide by Dec 20']] },
  ];
  return (
    <div className="preview" aria-hidden="true">
      <div className="preview-bar">
        <span /><span /><span />
      </div>
      <div className="preview-board">
        {columns.map((col) => (
          <div key={col.name} className="preview-col">
            <div className="preview-col-head">
              <span className="stage-dot" style={{ background: col.color }} />
              {col.name}
            </div>
            {col.cards.map(([company, role, due, urgent]) => (
              <div key={company} className="preview-card">
                <div className="preview-card-top">
                  <span className="preview-avatar">{company[0]}</span>
                  <div>
                    <div className="preview-company">{company}</div>
                    <div className="preview-role">{role}</div>
                  </div>
                </div>
                {due && <div className={`preview-due ${urgent ? 'urgent' : ''}`}>{due}</div>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
