import CompanyAvatar from './CompanyAvatar';
import { PinIcon, ClockIcon, CalendarIcon, FileIcon, BellIcon } from './Icons';
import { daysUntil, formatShort, relativeDay, urgency } from '../utils/dates';
import { dateLabel } from '../stages';
import './ApplicationCard.css';

export default function ApplicationCard({ app, onClick }) {
  const rejected = app.status === 'Rejected';
  // A rejected application has nothing left to do, so its date is not shown.
  const days = !rejected && app.deadline ? daysUntil(app.deadline) : null;
  const level = urgency(days);

  const fileCount = app.documents?.length || 0;
  const reminderCount = app.reminders?.filter((r) => !r.is_done).length || 0;
  const roundCount = app.rounds?.length || 0;
  const hasMeta = fileCount > 0 || reminderCount > 0 || roundCount > 0;

  return (
    <div className={`app-card ${rejected ? 'is-rejected' : ''}`} onClick={onClick}>
      <div className="app-card-header">
        <CompanyAvatar name={app.company} />
        <div className="app-card-title">
          <span className="app-card-company">{app.company}</span>
          <span className="app-card-position" title={app.position}>{app.position}</span>
        </div>
      </div>

      <div className="app-card-tags">
        <span className="chip">{app.type}</span>
        {app.location && (
          <span className="app-card-location" title={app.location}>
            <PinIcon size={12} className="loc-icon" />
            <span className="truncate">{app.location}</span>
          </span>
        )}
        {hasMeta && (
          <span className="app-card-meta">
            {roundCount > 0 && <span title={`${roundCount} interview round${roundCount !== 1 ? 's' : ''}`}><CalendarIcon size={12} />{roundCount}</span>}
            {fileCount > 0 && <span title={`${fileCount} file${fileCount !== 1 ? 's' : ''}`}><FileIcon size={12} />{fileCount}</span>}
            {reminderCount > 0 && <span title={`${reminderCount} open reminder${reminderCount !== 1 ? 's' : ''}`}><BellIcon size={12} />{reminderCount}</span>}
          </span>
        )}
      </div>

      {/* Date on the left in neutral text; how soon it is on the right, coloured by urgency. */}
      {days !== null && (
        <div className="app-card-footer">
          <span className="app-card-date">
            <ClockIcon size={12} className="deadline-icon" />
            <span className="truncate">{dateLabel(app.status)} {formatShort(app.deadline)}</span>
          </span>
          <span className={`due due-${level}`}>
            {level === 'overdue' ? 'Overdue' : relativeDay(days)}
          </span>
        </div>
      )}
    </div>
  );
}
