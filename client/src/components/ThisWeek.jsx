import { useMemo } from 'react';
import './ThisWeek.css';

export default function ThisWeek({ applications, onSelectApp }) {
  const items = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const result = [];

    applications.forEach((app) => {
      // Rejected applications need no action, so they never appear in This Week.
      if (app.status === 'Rejected') return;
      if (app.deadline) {
        const d = new Date(app.deadline);
        if (d >= today && d <= nextWeek) {
          result.push({
            date: d,
            company: app.company,
            type: 'Deadline',
            description: `${app.status === 'OA / Assessment' ? 'OA due' : app.status === 'Interviewing' ? 'Final interview' : 'Apply by'} · ${app.position.substring(0, 20)}...`,
            app,
          });
        }
      }

      if (app.reminders) {
        app.reminders.forEach((rem) => {
          if (rem.date && !rem.is_done) {
            const d = new Date(rem.date);
            if (d >= today && d <= nextWeek) {
              result.push({
                date: d,
                company: app.company,
                type: 'Reminder',
                description: rem.text.substring(0, 30) + (rem.text.length > 30 ? '...' : ''),
                app,
              });
            }
          }
        });
      }

      if (app.rounds) {
        app.rounds.forEach((round) => {
          if (round.date) {
            const d = new Date(round.date);
            if (d >= today && d <= nextWeek) {
              result.push({
                date: d,
                company: app.company,
                type: 'Deadline',
                description: `${round.name} · ${app.position.substring(0, 20)}...`,
                app,
              });
            }
          }
        });
      }
    });

    result.sort((a, b) => a.date - b.date);
    return result;
  }, [applications]);

  if (items.length === 0) return null;

  const deadlines = items.filter((i) => i.type === 'Deadline').length;
  const reminders = items.filter((i) => i.type === 'Reminder').length;

  const formatDate = (d) => {
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    return { month: months[d.getMonth()], day: d.getDate() };
  };

  const daysFromNow = (d) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.ceil((d - today) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    return `In ${diff} days`;
  };

  return (
    <div className="this-week">
      <div className="this-week-header">
        <h2>This week</h2>
        <span className="this-week-summary">
          {deadlines} deadline{deadlines !== 1 ? 's' : ''} and {reminders} reminder{reminders !== 1 ? 's' : ''} in the next 7 days
        </span>
      </div>
      <div className="this-week-cards">
        {items.map((item, i) => {
          const { month, day } = formatDate(item.date);
          return (
            <div key={i} className="week-card" onClick={() => onSelectApp(item.app)}>
              <div className="week-card-date">
                <span className="week-card-month">{month}</span>
                <span className="week-card-day">{day}</span>
              </div>
              <div className="week-card-info">
                <div className="week-card-top">
                  <span className="week-card-company">{item.company}</span>
                  <span className={`week-card-badge ${item.type.toLowerCase()}`}>{item.type}</span>
                </div>
                <div className="week-card-desc">{item.description}</div>
                <div className="week-card-until">{daysFromNow(item.date)}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
