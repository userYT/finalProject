import { useState } from 'react';
import { useToast } from './Toast';
import useEscape from '../hooks/useEscape';
import { XIcon } from './Icons';
import { STATUSES, TYPES } from '../stages';
import './Modal.css';


export default function AddApplicationModal({ onClose, onSave, season, initialStatus = 'Wishlist' }) {
  useEscape(onClose);
  const [form, setForm] = useState({
    company: '',
    position: '',
    deadline: '',
    status: initialStatus,
    type: 'Internship',
    location: '',
    job_posting_url: '',
  });

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const { addToast } = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.position.trim()) {
      addToast('Company and Position are required', { type: 'error' });
      return;
    }
    onSave(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content add-modal" role="dialog" aria-modal="true" aria-labelledby="add-app-title" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="add-app-title">Add application</h2>
          <button className="icon-btn modal-close" onClick={onClose} aria-label="Close"><XIcon size={18} /></button>
        </div>
        <p className="modal-subtitle">
          Adding to <strong>{season?.name || 'this season'}</strong>. Fields marked * are required; you can add the rest later.
        </p>

        <form onSubmit={handleSubmit} className="add-form">
          <div className="form-row">
            <div className="field">
              <label className="field-label" htmlFor="add-company">Company *</label>
              <input
                className="input"
                id="add-company"
                type="text"
                placeholder="e.g. Stripe"
                value={form.company}
                onChange={(e) => handleChange('company', e.target.value)}
                autoComplete="organization"
                autoFocus
                required
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="add-position">Position *</label>
              <input
                className="input"
                id="add-position"
                type="text"
                placeholder="e.g. Software Engineer Intern"
                value={form.position}
                onChange={(e) => handleChange('position', e.target.value)}
                required
              />
            </div>
          </div>

          {/* Short fields stay side by side on phones too, so the form is shorter. */}
          <div className="form-row keep-row">
            <div className="field">
              <label className="field-label" htmlFor="add-deadline">Deadline</label>
              <input
                className="input"
                id="add-deadline"
                type="date"
                value={form.deadline}
                onChange={(e) => handleChange('deadline', e.target.value)}
                aria-describedby="add-deadline-hint"
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="add-status">Column</label>
              <select className="input" id="add-status" value={form.status} onChange={(e) => handleChange('status', e.target.value)}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <span id="add-deadline-hint" className="field-hint form-hint-row">
            The deadline can be the application, OA or interview date.
          </span>

          <div className="form-row keep-row">
            <div className="field">
              <label className="field-label" htmlFor="add-type">Type</label>
              <select className="input" id="add-type" value={form.type} onChange={(e) => handleChange('type', e.target.value)}>
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="add-location">Location</label>
              <input
                className="input"
                id="add-location"
                type="text"
                placeholder="e.g. Chicago, IL"
                value={form.location}
                onChange={(e) => handleChange('location', e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="add-url">Job posting link</label>
            <input
                className="input"
              id="add-url"
              type="url"
              inputMode="url"
              placeholder="https://"
              value={form.job_posting_url}
              onChange={(e) => handleChange('job_posting_url', e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Save application</button>
          </div>
        </form>
      </div>
    </div>
  );
}
