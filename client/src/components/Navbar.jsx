import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import ChangePasswordModal from './ChangePasswordModal';
import Logo from './Logo';
import { PlusIcon, KeyIcon, LogOutIcon } from './Icons';
import './Navbar.css';

export default function Navbar({ user, seasons, activeSeason, onSeasonChange, onAddSeason, onAddApplication }) {
  const { logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const menuRef = useRef(null);

  // Close the account menu on an outside click or Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : '?';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="nav-brand">
          <Logo />
          <span>Fika</span>
        </div>

        <nav className="season-tabs" aria-label="Recruiting seasons">
          {seasons.map((s) => (
            <button
              key={s.id}
              className={`season-tab ${activeSeason?.id === s.id ? 'active' : ''}`}
              onClick={() => onSeasonChange(s)}
              aria-pressed={activeSeason?.id === s.id}
            >
              {s.name}
            </button>
          ))}
          <button className="season-tab season-add" onClick={onAddSeason} aria-label="Add season" title="Add season">
            <PlusIcon size={14} />
          </button>
        </nav>

        <div className="navbar-right">
          <button className="btn-primary add-app-btn" onClick={onAddApplication}>
            <PlusIcon size={16} />
            <span className="add-app-label">Add application</span>
            <span className="add-app-label-short">Add</span>
          </button>

          <div className="account" ref={menuRef}>
            <button
              className="account-btn"
              onClick={() => setMenuOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={`Account: ${user?.name || 'user'}`}
            >
              {initial}
            </button>
            {menuOpen && (
              <div className="account-menu" role="menu">
                <div className="account-info">
                  <span className="account-name">{user?.name}</span>
                  <span className="account-email">{user?.email}</span>
                </div>
                <button
                  role="menuitem"
                  className="menu-item"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowPassword(true);
                  }}
                >
                  <KeyIcon size={15} /> Change password
                </button>
                <button role="menuitem" className="menu-item" onClick={logout}>
                  <LogOutIcon size={15} /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {showPassword && <ChangePasswordModal onClose={() => setShowPassword(false)} />}
    </header>
  );
}
