import { useState } from 'react';
import { useToast } from './Toast';
import useEscape from '../hooks/useEscape';
import { XIcon } from './Icons';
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
          <button className="modal-close" onClick={onClose} aria-label="Close"><XIcon size={18} /></button>
        </div>
        <p className="modal-subtitle">Fields marked * are required. You can add the rest later.</p>

        <form onSubmit={handleSubmit} className="add-form">
          <div className="form-row">
            <div className="form-group">
              <label>Company *</label>
              <input
                type="text"
                placeholder="e.g. Stripe"
                value={form.company}
                onChange={(e) => handleChange('company', e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Position *</label>
              <input
                type="text"
                placeholder="e.g. Software Engineer Intern"
                value={form.position}
                onChange={(e) => handleChange('position', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Deadline</label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => handleChange('deadline', e.target.value)}
              />
              <span className="form-hint">Application, OA or interview date</span>
            </div>
            <div className="form-group">
              <label>Column</label>
              <select value={form.status} onChange={(e) => handleChange('status', e.target.value)}>
                <option>Wishlist</option>
                <option>Applied</option>
                <option>OA / Assessment</option>
                <option>Interviewing</option>
                <option>Offer</option>
                <option>Rejected</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Type</label>
              <select value={form.type} onChange={(e) => handleChange('type', e.target.value)}>
                <option>Internship</option>
                <option>New grad</option>
                <option>Co-op</option>
              </select>
            </div>
            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                placeholder="e.g. Chicago, IL or Remote"
                value={form.location}
                onChange={(e) => handleChange('location', e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Recruiting season</label>
            <input type="text" value={season?.name || ''} disabled className="disabled-input" />
          </div>

          <div className="form-group">
            <label>Job posting link</label>
            <input
              type="url"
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
