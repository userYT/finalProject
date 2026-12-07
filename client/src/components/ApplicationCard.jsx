import { PinIcon, ClockIcon } from './Icons';
import './ApplicationCard.css';

const TYPE_COLORS = {
  'Internship': { bg: '#fef3c7', text: '#92400e' },
  'New grad': { bg: '#dbeafe', text: '#1e40af' },
  'Co-op': { bg: '#e0e7ff', text: '#3730a3' },
};

export default function ApplicationCard({ app, onClick }) {
  const initial = app.company.charAt(0).toUpperCase();
  const typeStyle = TYPE_COLORS[app.type] || { bg: '#f3f4f6', text: '#374151' };

  const getDeadlineText = () => {
    // A rejected application has nothing left to do, so its date is not shown.
    if (!app.deadline || app.status === 'Rejected') return null;
    const d = new Date(app.deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.ceil((d - today) / (1000 * 60 * 60 * 24));
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    let prefix = 'Apply by';
    if (app.status === 'OA / Assessment') prefix = 'OA due';
    else if (app.status === 'Interviewing') prefix = 'Final interview';
    else if (app.status === 'Offer') prefix = 'Decide by';

    const dateStr = `${months[d.getMonth()]} ${d.getDate()}`;
    const daysStr = diff === 0 ? 'today' : diff === 1 ? 'tomorrow' : `in ${diff} days`;
    return `${prefix} ${dateStr} · ${daysStr}`;
  };

  const fileCount = app.documents?.length || 0;
  const reminderCount = app.reminders?.filter((r) => !r.is_done).length || 0;
  const roundCount = app.rounds?.length || 0;
  const deadlineText = getDeadlineText();

  return (
    <div className="app-card" onClick={onClick}>
      <div className="app-card-header">
        <div className="app-card-avatar" style={{ backgroundColor: getAvatarColor(app.company) }}>
          {initial}
        </div>
        <div className="app-card-title">
          <span className="app-card-company">{app.company}</span>
          <span className="app-card-position">{app.position}</span>
        </div>
      </div>
      <div className="app-card-tags">
        <span className="app-card-type" style={{ backgroundColor: typeStyle.bg, color: typeStyle.text }}>
          {app.type}
        </span>
        {app.location && (
          <span className="app-card-location">
            <PinIcon size={12} className="loc-icon" /> {app.location}
          </span>
        )}
      </div>
      {deadlineText && (
        <div className="app-card-deadline">
          <ClockIcon size={12} className="deadline-icon" /> {deadlineText}
        </div>
      )}
      {(fileCount > 0 || reminderCount > 0 || roundCount > 0) && (
        <div className="app-card-meta">
          {roundCount > 0 && <span>{roundCount} round{roundCount !== 1 ? 's' : ''}</span>}
          {fileCount > 0 && <span>{fileCount} file{fileCount !== 1 ? 's' : ''}</span>}
          {reminderCount > 0 && <span>{reminderCount} reminder{reminderCount !== 1 ? 's' : ''}</span>}
        </div>
      )}
    </div>
  );
}

function getAvatarColor(name) {
  const colors = ['#dc7c5a', '#5b8a72', '#7c6faa', '#c4915e', '#5a7fb8', '#b85a7f', '#5aacb8', '#8b7355'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}
