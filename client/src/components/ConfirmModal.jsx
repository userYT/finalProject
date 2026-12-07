import { useId } from 'react';
import useEscape from '../hooks/useEscape';
import './ConfirmModal.css';

export default function ConfirmModal({ title, message, confirmLabel = 'Delete', cancelLabel = 'Cancel', danger = false, onConfirm, onCancel }) {
  const titleId = useId();
  useEscape(onCancel);

  return (
    <div className="confirm-overlay" onClick={onCancel}>
      <div
        className="confirm-box"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id={titleId} className="confirm-title">{title}</h3>
        <p className="confirm-message">{message}</p>
        <div className="confirm-actions">
          {/* Focus starts on Cancel so pressing Enter by mistake never deletes anything. */}
          <button className="btn-secondary" onClick={onCancel} autoFocus>{cancelLabel}</button>
          <button className={`btn-confirm ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
