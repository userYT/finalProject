import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';
import useEscape from '../hooks/useEscape';
import './ConfirmModal.css';

const MIN_PASSWORD = 8;

export default function ChangePasswordModal({ onClose }) {
  const { changePassword } = useAuth();
  const { addToast } = useToast();
  useEscape(onClose);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (next.length < MIN_PASSWORD) {
      setError(`New password must be at least ${MIN_PASSWORD} characters.`);
      return;
    }
    if (next !== confirm) {
      setError('The new passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      await changePassword(current, next);
      addToast('Password updated');
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not update the password.');
      setSaving(false);
    }
  };

  return (
    <div className="confirm-overlay" onClick={onClose}>
      <div className="confirm-box" role="dialog" aria-modal="true" aria-labelledby="cp-title" onClick={(e) => e.stopPropagation()}>
        <h3 id="cp-title" className="confirm-title">Change password</h3>
        <form onSubmit={handleSubmit} className="cp-form">
          <label htmlFor="cp-current" className="cp-label">Current password</label>
          <input id="cp-current" type="password" className="prompt-input" autoComplete="current-password"
            value={current} onChange={(e) => setCurrent(e.target.value)} autoFocus required />

          <label htmlFor="cp-new" className="cp-label">New password</label>
          <input id="cp-new" type="password" className="prompt-input" autoComplete="new-password"
            value={next} onChange={(e) => setNext(e.target.value)} required />
          <span className="cp-hint">At least {MIN_PASSWORD} characters.</span>

          <label htmlFor="cp-confirm" className="cp-label">Confirm new password</label>
          <input id="cp-confirm" type="password" className="prompt-input" autoComplete="new-password"
            value={confirm} onChange={(e) => setConfirm(e.target.value)} required />

          {error && <p className="cp-error" role="alert">{error}</p>}

          <div className="confirm-actions" style={{ marginTop: 20 }}>
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Update password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
