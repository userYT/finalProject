import { useState } from 'react';
import api from '../api';
import { useToast } from './Toast';
import useEscape from '../hooks/useEscape';
import { XIcon, UploadIcon, BellIcon, TrashIcon } from './Icons';
import './Modal.css';

const STATUSES = ['Wishlist', 'Applied', 'OA / Assessment', 'Interviewing', 'Offer', 'Rejected'];

export default function ApplicationModal({ application, seasonName, onClose, onUpdate, onDelete, onRefresh }) {
  useEscape(onClose);
  const [status, setStatus] = useState(application.status);
  const [deadline, setDeadline] = useState(application.deadline ? application.deadline.substring(0, 10) : '');
  const [jobUrl, setJobUrl] = useState(application.job_posting_url || '');

  const [roundName, setRoundName] = useState('');
  const [roundDate, setRoundDate] = useState('');
  const [roundNotes, setRoundNotes] = useState('');

  const [reminderText, setReminderText] = useState('');
  const [reminderDate, setReminderDate] = useState('');

  const { addToast } = useToast();
  const app = application;

  const handleStatusChange = async (newStatus) => {
    setStatus(newStatus);
    await onUpdate(app.id, { status: newStatus });
  };

  const handleDeadlineChange = async (val) => {
    setDeadline(val);
    await onUpdate(app.id, { deadline: val || null });
  };

  const handleJobUrlBlur = async () => {
    if (jobUrl !== (app.job_posting_url || '')) {
      await onUpdate(app.id, { job_posting_url: jobUrl });
    }
  };

  const handleAddRound = async () => {
    if (!roundName.trim()) return;
    try {
      const { data } = await api.post(`/applications/${app.id}/rounds`, {
        name: roundName, date: roundDate || null, notes: roundNotes,
      });
      const updated = { ...app, rounds: [...(app.rounds || []), data] };
      onRefresh(updated);
      setRoundName('');
      setRoundDate('');
      setRoundNotes('');
      addToast('Round added');
    } catch (err) {
      addToast('Failed to add round', { type: 'error' });
    }
  };

  const handleDeleteRound = async (roundId) => {
    try {
      await api.delete(`/applications/${app.id}/rounds/${roundId}`);
      const updated = { ...app, rounds: app.rounds.filter((r) => r.id !== roundId) };
      onRefresh(updated);
      addToast('Round removed');
    } catch (err) {
      addToast('Failed to delete round', { type: 'error' });
    }
  };

  const handleAddReminder = async () => {
    if (!reminderText.trim()) return;
    try {
      const { data } = await api.post(`/applications/${app.id}/reminders`, {
        text: reminderText, date: reminderDate || null,
      });
      const updated = { ...app, reminders: [...(app.reminders || []), data] };
      onRefresh(updated);
      setReminderText('');
      setReminderDate('');
      addToast('Reminder set');
    } catch (err) {
      addToast('Failed to add reminder', { type: 'error' });
    }
  };

  const handleToggleReminder = async (rem) => {
    try {
      await api.put(`/applications/${app.id}/reminders/${rem.id}`, { is_done: !rem.is_done });
      const updated = {
        ...app,
        reminders: app.reminders.map((r) => r.id === rem.id ? { ...r, is_done: !r.is_done } : r),
      };
      onRefresh(updated);
    } catch (err) {
      addToast('Failed to update reminder', { type: 'error' });
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const { data } = await api.post(`/applications/${app.id}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const updated = { ...app, documents: [...(app.documents || []), data] };
      onRefresh(updated);
      addToast('File uploaded');
    } catch (err) {
      addToast('Failed to upload file', { type: 'error' });
    }
  };

  const handleDeleteDoc = async (docId) => {
    try {
      await api.delete(`/applications/${app.id}/documents/${docId}`);
      const updated = { ...app, documents: app.documents.filter((d) => d.id !== docId) };
      onRefresh(updated);
      addToast('Document removed');
    } catch (err) {
      addToast('Failed to delete document', { type: 'error' });
    }
  };

  const deadlineLabel = () => {
    if (status === 'Interviewing') return 'TECHNICAL INTERVIEW';
    if (status === 'OA / Assessment') return 'OA DUE';
    if (status === 'Offer') return 'DECIDE BY';
    if (status === 'Rejected') return 'DATE';
    return 'APPLY BY';
  };

  const daysFromNow = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.ceil((d - today) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    if (diff < 0) return `${Math.abs(diff)} days ago`;
    return `in ${diff} days`;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close"><XIcon size={18} /></button>

        <div className="detail-header">
          <div className="detail-avatar" style={{ backgroundColor: getAvatarColor(app.company) }}>
            {app.company.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 id="detail-title" className="detail-company">{app.company}</h2>
            <p className="detail-position">{app.position}</p>
            <div className="detail-tags">
              <span className="detail-tag">{app.type}</span>
              {app.location && <span className="detail-tag">{app.location}</span>}
              {seasonName && <span className="detail-tag">{seasonName}</span>}
            </div>
          </div>
        </div>

        <div className="detail-fields">
          <div className="detail-field">
            <label>STATUS</label>
            <select value={status} onChange={(e) => handleStatusChange(e.target.value)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="detail-field">
            <label>{deadlineLabel()}</label>
            <input type="date" value={deadline} onChange={(e) => handleDeadlineChange(e.target.value)} />
          </div>
          <div className="detail-field">
            <label>JOB POSTING</label>
            {jobUrl ? (
              <a href={jobUrl} target="_blank" rel="noreferrer" className="job-link">{jobUrl}</a>
            ) : (
              <span className="no-link">No link saved</span>
            )}
          </div>
        </div>

        <div className="detail-body">
          <div className="detail-left">
            <h3>Interview notes</h3>
            {(!app.rounds || app.rounds.length === 0) ? (
              <p className="empty-text">No rounds yet. Add notes after each interview so you are ready for the next one.</p>
            ) : (
              <div className="rounds-list">
                {app.rounds.map((round) => (
                  <div key={round.id} className="round-item">
                    <div className="round-header">
                      <strong>{round.name}</strong>
                      {round.date && <span className="round-date">{new Date(round.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {daysFromNow(round.date)}</span>}
                      <button className="round-delete" onClick={() => handleDeleteRound(round.id)}>&times;</button>
                    </div>
                    {round.notes && <p className="round-notes">{round.notes}</p>}
                  </div>
                ))}
              </div>
            )}

            <div className="add-round-form">
              <h4>Add a round</h4>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Round name, e.g. Technical interview 2"
                  value={roundName}
                  onChange={(e) => setRoundName(e.target.value)}
                />
                <input type="date" value={roundDate} onChange={(e) => setRoundDate(e.target.value)} />
              </div>
              <textarea
                placeholder="What did they ask? What would you do differently next time?"
                value={roundNotes}
                onChange={(e) => setRoundNotes(e.target.value)}
                rows={3}
              />
              <button className="btn-primary" onClick={handleAddRound}>Save round</button>
            </div>
          </div>

          <div className="detail-right">
            <h3>Documents</h3>
            {(!app.documents || app.documents.length === 0) ? (
              <p className="empty-text">No files yet. Attach the resume version you sent.</p>
            ) : (
              <div className="docs-list">
                {app.documents.map((doc) => (
                  <div key={doc.id} className="doc-item">
                    <span>{doc.original_name}</span>
                    <button className="doc-delete" onClick={() => handleDeleteDoc(doc.id)}>&times;</button>
                  </div>
                ))}
              </div>
            )}
            <label className="upload-btn">
              <span className="icon-label"><UploadIcon size={15} /> Upload resume or file</span>
              <input type="file" onChange={handleFileUpload} hidden />
            </label>

            <h3>Reminders</h3>
            {(!app.reminders || app.reminders.length === 0) ? (
              <p className="empty-text">No reminders set.</p>
            ) : (
              <div className="reminders-list">
                {app.reminders.map((rem) => (
                  <div key={rem.id} className={`reminder-item ${rem.is_done ? 'done' : ''}`}>
                    <div className="reminder-content">
                      <span className="reminder-icon"><BellIcon size={15} /></span>
                      <div>
                        <span className="reminder-text">{rem.text}</span>
                        {rem.date && <span className="reminder-date">{new Date(rem.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {daysFromNow(rem.date)}</span>}
                      </div>
                    </div>
                    <button
                      className={`reminder-done-btn ${rem.is_done ? 'is-done' : ''}`}
                      onClick={() => handleToggleReminder(rem)}
                    >
                      {rem.is_done ? 'Done' : 'Mark done'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="add-reminder-form">
              <input
                type="text"
                placeholder="e.g. Email recruiter for an update"
                value={reminderText}
                onChange={(e) => setReminderText(e.target.value)}
              />
              <div className="reminder-actions">
                <input type="date" value={reminderDate} onChange={(e) => setReminderDate(e.target.value)} />
                <button className="btn-primary" onClick={handleAddReminder}>Set reminder</button>
              </div>
            </div>
          </div>
        </div>

        <div className="detail-footer">
          <button className="btn-delete" onClick={() => onDelete(app.id)}>
            <TrashIcon size={15} /> Delete application
          </button>
          <button className="btn-primary" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}

function getAvatarColor(name) {
  const colors = ['#dc7c5a', '#5b8a72', '#7c6faa', '#c4915e', '#5a7fb8', '#b85a7f', '#5aacb8', '#8b7355'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}
