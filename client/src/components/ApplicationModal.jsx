import { useState } from 'react';
import api from '../api';
import { useToast } from './Toast';
import useEscape from '../hooks/useEscape';
import CompanyAvatar from './CompanyAvatar';
import { XIcon, UploadIcon, BellIcon, TrashIcon, FileIcon, CheckIcon, ExternalIcon, CalendarIcon } from './Icons';
import { PIPELINE, SHORT_NAMES, STAGE_COLORS, dateLabel } from '../stages';
import { daysUntil, formatShort, relativeDay, urgency, toInputValue } from '../utils/dates';
import './Modal.css';

export default function ApplicationModal({ application, seasonName, onClose, onUpdate, onDelete, onRefresh }) {
  useEscape(onClose);
  const app = application;
  const [jobUrl, setJobUrl] = useState(app.job_posting_url || '');

  const [roundName, setRoundName] = useState('');
  const [roundDate, setRoundDate] = useState('');
  const [roundNotes, setRoundNotes] = useState('');
  const [reminderText, setReminderText] = useState('');
  const [reminderDate, setReminderDate] = useState('');
  const [uploading, setUploading] = useState(false);

  const { addToast } = useToast();
  const status = app.status;
  const rejected = status === 'Rejected';
  const stageIndex = PIPELINE.indexOf(status);
  const deadlineDays = app.deadline ? daysUntil(app.deadline) : null;

  const handleStatusChange = async (newStatus) => {
    if (newStatus === status) return;
    if (await onUpdate(app.id, { status: newStatus })) addToast(`Moved to ${newStatus}`);
  };

  const handleDeadlineChange = (val) => onUpdate(app.id, { deadline: val || null });

  const handleJobUrlBlur = async () => {
    const url = jobUrl.trim();
    if (url !== (app.job_posting_url || '')) {
      if (await onUpdate(app.id, { job_posting_url: url })) addToast(url ? 'Link saved' : 'Link removed');
    }
  };

  const handleAddRound = async (e) => {
    e.preventDefault();
    if (!roundName.trim()) return;
    try {
      const { data } = await api.post(`/applications/${app.id}/rounds`, {
        name: roundName.trim(), date: roundDate || null, notes: roundNotes,
      });
      onRefresh({ ...app, rounds: [...(app.rounds || []), data] });
      setRoundName('');
      setRoundDate('');
      setRoundNotes('');
      addToast('Round added');
    } catch {
      addToast('Failed to add round', { type: 'error' });
    }
  };

  const handleDeleteRound = async (roundId) => {
    try {
      await api.delete(`/applications/${app.id}/rounds/${roundId}`);
      onRefresh({ ...app, rounds: app.rounds.filter((r) => r.id !== roundId) });
      addToast('Round removed');
    } catch {
      addToast('Failed to delete round', { type: 'error' });
    }
  };

  const handleAddReminder = async (e) => {
    e.preventDefault();
    if (!reminderText.trim()) return;
    try {
      const { data } = await api.post(`/applications/${app.id}/reminders`, {
        text: reminderText.trim(), date: reminderDate || null,
      });
      onRefresh({ ...app, reminders: [...(app.reminders || []), data] });
      setReminderText('');
      setReminderDate('');
      addToast('Reminder set');
    } catch {
      addToast('Failed to add reminder', { type: 'error' });
    }
  };

  const handleToggleReminder = async (rem) => {
    try {
      await api.put(`/applications/${app.id}/reminders/${rem.id}`, { is_done: !rem.is_done });
      onRefresh({
        ...app,
        reminders: app.reminders.map((r) => (r.id === rem.id ? { ...r, is_done: !r.is_done } : r)),
      });
    } catch {
      addToast('Failed to update reminder', { type: 'error' });
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      addToast('Files can be up to 10 MB', { type: 'error' });
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    try {
      const { data } = await api.post(`/applications/${app.id}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onRefresh({ ...app, documents: [...(app.documents || []), data] });
      addToast('File uploaded');
    } catch {
      addToast('Failed to upload file', { type: 'error' });
    }
    setUploading(false);
  };

  // Downloads go through the API with the user's token, so they cannot be plain links.
  const handleDownload = async (doc) => {
    try {
      const { data } = await api.get(`/applications/${app.id}/documents/${doc.id}/download`, { responseType: 'blob' });
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.original_name;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      addToast('Could not download this file', { type: 'error' });
    }
  };

  const handleDeleteDoc = async (docId) => {
    try {
      await api.delete(`/applications/${app.id}/documents/${docId}`);
      onRefresh({ ...app, documents: app.documents.filter((d) => d.id !== docId) });
      addToast('Document removed');
    } catch {
      addToast('Failed to delete document', { type: 'error' });
    }
  };

  const rounds = app.rounds || [];
  const documents = app.documents || [];
  const reminders = app.reminders || [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title" onClick={(e) => e.stopPropagation()}>
        <div className="detail-header">
          <CompanyAvatar name={app.company} size="lg" />
          <div className="detail-heading">
            <h2 id="detail-title" className="detail-company">{app.company}</h2>
            <p className="detail-position">{app.position}</p>
            <div className="detail-tags">
              <span className="chip">{app.type}</span>
              {app.location && <span className="chip">{app.location}</span>}
              {seasonName && <span className="chip">{seasonName}</span>}
            </div>
          </div>
          <button className="icon-btn modal-close" onClick={onClose} aria-label="Close"><XIcon size={18} /></button>
        </div>

        {/* Stage bar: where this application is in the pipeline. Click a step to move it. */}
        <div className="stage-section">
          <div className="stage-bar" role="radiogroup" aria-label="Stage">
            {PIPELINE.map((stage, i) => {
              const state = rejected ? 'idle' : i < stageIndex ? 'done' : i === stageIndex ? 'current' : 'idle';
              return (
                <button
                  key={stage}
                  role="radio"
                  aria-checked={status === stage}
                  className={`stage-step stage-${state}`}
                  style={{ '--stage-color': STAGE_COLORS[stage] }}
                  onClick={() => handleStatusChange(stage)}
                >
                  <span className="stage-marker">{state === 'done' ? <CheckIcon size={11} /> : i + 1}</span>
                  <span className="stage-name">{SHORT_NAMES[stage] || stage}</span>
                </button>
              );
            })}
          </div>
          {rejected ? (
            <div className="stage-rejected-note">
              <span className="stage-reject active">Rejected</span>
              <button className="btn-ghost stage-restore" onClick={() => handleStatusChange('Applied')}>
                Move back to Applied
              </button>
            </div>
          ) : (
            <button className="stage-reject" onClick={() => handleStatusChange('Rejected')}>
              Mark rejected
            </button>
          )}
        </div>

        <div className="detail-fields">
          <div className="field">
            <label className="field-label" htmlFor="detail-deadline">{dateLabel(status)}</label>
            <input
              id="detail-deadline"
              className="input"
              type="date"
              value={toInputValue(app.deadline)}
              onChange={(e) => handleDeadlineChange(e.target.value)}
            />
            {deadlineDays !== null && !rejected && (
              <span className={`due due-${urgency(deadlineDays)}`}>
                {deadlineDays < 0 ? 'Overdue' : relativeDay(deadlineDays)}
              </span>
            )}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="detail-url">Job posting</label>
            <div className="url-field">
              <input
                id="detail-url"
                className="input"
                type="url"
                inputMode="url"
                placeholder="Paste the link to the posting"
                value={jobUrl}
                onChange={(e) => setJobUrl(e.target.value)}
                onBlur={handleJobUrlBlur}
              />
              {app.job_posting_url && (
                <a
                  className="icon-btn url-open"
                  href={app.job_posting_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open job posting in a new tab"
                  title="Open posting"
                >
                  <ExternalIcon size={16} />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="detail-body">
          <section className="detail-section">
            <h3>Interview notes</h3>
            {rounds.length === 0 ? (
              <p className="empty-text">No rounds yet. Add notes after each interview so you are ready for the next one.</p>
            ) : (
              <ol className="timeline">
                {rounds.map((round) => {
                  const d = round.date ? daysUntil(round.date) : null;
                  return (
                    <li key={round.id} className="timeline-item">
                      <div className="timeline-head">
                        <strong>{round.name}</strong>
                        {round.date && (
                          <span className="timeline-date">
                            {formatShort(round.date)} · {relativeDay(d)}
                          </span>
                        )}
                        <button className="icon-btn item-delete" onClick={() => handleDeleteRound(round.id)} aria-label={`Delete round ${round.name}`}>
                          <XIcon size={14} />
                        </button>
                      </div>
                      {round.notes && <p className="timeline-notes">{round.notes}</p>}
                    </li>
                  );
                })}
              </ol>
            )}

            <form className="inline-form" onSubmit={handleAddRound}>
              <div className="inline-row">
                <input
                  className="input"
                  type="text"
                  placeholder="Round, e.g. Technical interview"
                  aria-label="Round name"
                  value={roundName}
                  onChange={(e) => setRoundName(e.target.value)}
                />
                <input className="input date-input" type="date" aria-label="Round date" value={roundDate} onChange={(e) => setRoundDate(e.target.value)} />
              </div>
              <textarea
                className="input"
                placeholder="What did they ask? What would you do differently next time?"
                aria-label="Round notes"
                value={roundNotes}
                onChange={(e) => setRoundNotes(e.target.value)}
                rows={3}
              />
              <button type="submit" className="btn-secondary" disabled={!roundName.trim()}>Add round</button>
            </form>
          </section>

          <div className="detail-side">
            <section className="detail-section">
              <h3>Documents</h3>
              {documents.length > 0 && (
                <ul className="item-list">
                  {documents.map((doc) => (
                    <li key={doc.id} className="list-item">
                      <FileIcon size={15} />
                      <button className="doc-name" onClick={() => handleDownload(doc)} title="Download">
                        {doc.original_name}
                      </button>
                      <button className="icon-btn item-delete" onClick={() => handleDeleteDoc(doc.id)} aria-label={`Delete ${doc.original_name}`}>
                        <XIcon size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <label className={`upload-zone ${uploading ? 'is-busy' : ''}`}>
                <UploadIcon size={16} />
                <span>{uploading ? 'Uploading…' : documents.length ? 'Upload another file' : 'Upload the resume you sent'}</span>
                <span className="upload-hint">PDF or any file, up to 10 MB</span>
                <input type="file" onChange={handleFileUpload} className="visually-hidden" disabled={uploading} />
              </label>
            </section>

            <section className="detail-section">
              <h3>Reminders</h3>
              {reminders.length > 0 && (
                <ul className="item-list">
                  {reminders.map((rem) => {
                    const d = rem.date ? daysUntil(rem.date) : null;
                    return (
                      <li key={rem.id} className={`list-item reminder ${rem.is_done ? 'done' : ''}`}>
                        <button
                          className={`check ${rem.is_done ? 'checked' : ''}`}
                          onClick={() => handleToggleReminder(rem)}
                          aria-label={rem.is_done ? `Mark "${rem.text}" as not done` : `Mark "${rem.text}" as done`}
                          aria-pressed={rem.is_done}
                        >
                          {rem.is_done && <CheckIcon size={12} />}
                        </button>
                        <span className="reminder-body">
                          <span className="reminder-text">{rem.text}</span>
                          {rem.date && (
                            <span className={`due ${rem.is_done ? '' : `due-${urgency(d)}`}`}>
                              <BellIcon size={11} /> {formatShort(rem.date)} · {d < 0 && !rem.is_done ? 'Overdue' : relativeDay(d)}
                            </span>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
              <form className="inline-form" onSubmit={handleAddReminder}>
                <input
                  className="input"
                  type="text"
                  placeholder="e.g. Email the recruiter for an update"
                  aria-label="Reminder"
                  value={reminderText}
                  onChange={(e) => setReminderText(e.target.value)}
                />
                <div className="inline-row">
                  <input className="input date-input" type="date" aria-label="Reminder date" value={reminderDate} onChange={(e) => setReminderDate(e.target.value)} />
                  <button type="submit" className="btn-secondary" disabled={!reminderText.trim()}>
                    <CalendarIcon size={14} /> Set reminder
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>

        <div className="detail-footer">
          <button className="btn-ghost btn-delete" onClick={() => onDelete(app.id)}>
            <TrashIcon size={15} /> Delete
          </button>
          <button className="btn-primary" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}
