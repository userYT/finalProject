import { useMemo, useState } from 'react';
import CompanyAvatar from './CompanyAvatar';
import { CalendarIcon, BellIcon, ClockIcon } from './Icons';
import { daysUntil, formatShort, relativeDay, urgency, parseDate } from '../utils/dates';
import { dateLabel } from '../stages';
import './ThisWeek.css';

const KIND_ICONS = { Deadline: ClockIcon, Interview: CalendarIcon, Reminder: BellIcon };
const COLLAPSED_COUNT = 4;

// Everything that needs attention in the next 7 days, soonest first.
// Unfinished reminders that are already late are included, marked Overdue.
export default function ThisWeek({ applications, onSelectApp }) {
  const [showAll, setShowAll] = useState(false);

  const items = useMemo(() => {
    const result = [];
    const add = (dateValue, kind, title, app, allowOverdue = false) => {
      const days = daysUntil(dateValue);
      if (days === null || days > 7 || (days < 0 && !allowOverdue)) return;
      result.push({ date: parseDate(dateValue), days, kind, title, app });
    };

    applications.forEach((app) => {
      // Rejected applications need no action, so they never appear here.
      if (app.status === 'Rejected') return;
      if (app.deadline) add(app.deadline, 'Deadline', `${dateLabel(app.status)} · ${app.position}`, app);
      (app.rounds || []).forEach((r) => r.date && add(r.date, 'Interview', `${r.name} · ${app.position}`, app));
      (app.reminders || []).forEach((r) => r.date && !r.is_done && add(r.date, 'Reminder', r.text, app, true));
    });

    return result.sort((a, b) => a.days - b.days);
  }, [applications]);

  if (items.length === 0) return null;

  const urgentCount = items.filter((i) => i.days <= 2).length;
  const visible = showAll ? items : items.slice(0, COLLAPSED_COUNT);

  return (
    <section className="this-week" aria-labelledby="this-week-title">
      <div className="this-week-header">
        <h2 id="this-week-title">This week</h2>
        <span className="this-week-summary">
          {items.length} item{items.length !== 1 ? 's' : ''} in the next 7 days
          {urgentCount > 0 && (
            <span className="this-week-urgent"> · {urgentCount} due within 2 days</span>
          )}
        </span>
        {items.length > COLLAPSED_COUNT && (
          <button className="btn-ghost this-week-toggle" onClick={() => setShowAll((s) => !s)}>
            {showAll ? 'Show less' : `Show all ${items.length}`}
          </button>
        )}
      </div>

      <ul className="this-week-list">
        {visible.map((item, i) => {
          const level = urgency(item.days);
          const Icon = KIND_ICONS[item.kind];
          return (
            <li key={`${item.app.id}-${item.kind}-${i}`}>
              <button className={`week-item week-${level}`} onClick={() => onSelectApp(item.app)}>
                <span className="week-date tabular">
                  <span className="week-month">{formatShort(item.date).split(' ')[0]}</span>
                  <span className="week-day">{item.date.getDate()}</span>
                </span>
                <span className="week-body">
                  <span className="week-top">
                    <CompanyAvatar name={item.app.company} size="sm" />
                    <span className="week-company">{item.app.company}</span>
                  </span>
                  <span className="week-title">{item.title}</span>
                  <span className="week-meta">
                    <span className="week-kind"><Icon size={12} /> {item.kind}</span>
                    <span className={`due due-${level}`}>
                      {level === 'overdue' ? 'Overdue' : relativeDay(item.days)}
                    </span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
