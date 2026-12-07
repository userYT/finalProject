import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import ChangePasswordModal from './ChangePasswordModal';
import { PlusIcon } from './Icons';
import './Navbar.css';

export default function Navbar({ user, seasons, activeSeason, onSeasonChange, onAddSeason, onAddApplication }) {
  const { logout } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const getInitial = (name) => (name ? name.charAt(0).toUpperCase() : '?');

  return (
    <nav className="navbar" aria-label="Main">
      <div className="navbar-left">
        <div className="nav-brand">
          <div className="nav-brand-icon">
            <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="6" fill="#2D4F3F"/>
              <circle cx="10" cy="12" r="2" fill="#F5F0E8"/>
              <circle cx="18" cy="12" r="2" fill="#F5F0E8"/>
              <path d="M8 18 C8 14, 20 14, 20 18" stroke="#F5F0E8" strokeWidth="1.5" fill="none"/>
              <line x1="10" y1="8" x2="10" y2="6" stroke="#F5F0E8" strokeWidth="1.5"/>
              <line x1="18" y1="8" x2="18" y2="6" stroke="#F5F0E8" strokeWidth="1.5"/>
            </svg>
          </div>
          <span>Fika</span>
        </div>
        <div className="season-tabs">
          {seasons.map((s) => (
            <button
              key={s.id}
              className={`season-tab ${activeSeason?.id === s.id ? 'active' : ''}`}
              aria-pressed={activeSeason?.id === s.id}
              onClick={() => onSeasonChange(s)}
            >
              {s.name}
              <span className="season-count">{s.app_count || 0}</span>
            </button>
          ))}
          <button className="season-tab add-season" onClick={onAddSeason} aria-label="Add season" title="Add season">
            <PlusIcon size={14} />
          </button>
        </div>
      </div>
      <div className="navbar-right">
        <button className="add-app-btn" onClick={onAddApplication}>
          <PlusIcon size={16} />
          <span className="add-app-label">Add application</span>
          <span className="add-app-label-short">Add</span>
        </button>
        <div className="user-avatar" title={user?.name} role="img" aria-label={`Signed in as ${user?.name || 'user'}`}>
          {getInitial(user?.name)}
        </div>
        <button className="sign-out-btn" onClick={() => setShowPassword(true)}>Change password</button>
        <button className="sign-out-btn" onClick={logout}>Sign out</button>
      </div>
      {showPassword && <ChangePasswordModal onClose={() => setShowPassword(false)} />}
    </nav>
  );
}
