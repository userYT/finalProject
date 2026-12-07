// Date helpers shared by the board, This Week and the details view.
//
// The API sends DATE columns as ISO strings at UTC midnight ("2026-12-09T00:00:00.000Z").
// new Date() on that string shifts it into the user's time zone, so in the US a
// Dec 9 deadline would show as Dec 8. parseDate reads only the calendar day.

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function parseDate(value) {
  if (!value) return null;
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function startOfToday() {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t;
}

// Whole days from today: 0 = today, 1 = tomorrow, -2 = two days ago.
export function daysUntil(value) {
  const d = value instanceof Date ? value : parseDate(value);
  if (!d) return null;
  return Math.round((d - startOfToday()) / DAY_MS);
}

export function formatShort(value) {
  const d = value instanceof Date ? value : parseDate(value);
  return d ? `${MONTHS[d.getMonth()]} ${d.getDate()}` : '';
}

export function relativeDay(days) {
  if (days === null) return '';
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  if (days < 0) return `${-days} days ago`;
  return `In ${days} days`;
}

// How urgent a date is. Colour is used only for this and for the stage.
export function urgency(days) {
  if (days === null) return 'none';
  if (days < 0) return 'overdue';
  if (days <= 2) return 'urgent';
  if (days <= 7) return 'soon';
  return 'later';
}

// "2026-12-09" for <input type="date">.
export function toInputValue(value) {
  return value ? String(value).slice(0, 10) : '';
}
