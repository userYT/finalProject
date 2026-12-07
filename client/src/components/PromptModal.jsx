import { useId, useState } from 'react';
import useEscape from '../hooks/useEscape';
import './ConfirmModal.css';

export default function PromptModal({ title, message, placeholder, confirmLabel = 'Save', onConfirm, onCancel }) {
  const [value, setValue] = useState('');
  const titleId = useId();
  useEscape(onCancel);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!value.trim()) return;
    onConfirm(value.trim());
  };

  return (
    <div className="confirm-overlay" onClick={onCancel}>
      <div className="confirm-box" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={(e) => e.stopPropagation()}>
        <h3 id={titleId} className="confirm-title">{title}</h3>
        {message && <p className="confirm-message">{message}</p>}
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            className="prompt-input"
            aria-labelledby={titleId}
            placeholder={placeholder}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoFocus
          />
          <div className="confirm-actions" style={{ marginTop: 20 }}>
            <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={!value.trim()}>{confirmLabel}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
