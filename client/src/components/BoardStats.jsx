import { useMemo } from 'react';
import './BoardStats.css';

// A one-line summary of the whole season, so students can see their progress
// without counting cards. Uses every application in the season, not only the
// filtered ones, because the numbers describe the search as a whole.
export default function BoardStats({ applications }) {
  const stats = useMemo(() => {
    const count = (s) => applications.filter((a) => a.status === s).length;
    const applied = applications.length - count('Wishlist');
    const heardBack = count('OA / Assessment') + count('Interviewing') + count('Offer') + count('Rejected');
    return [
      { label: 'Applied', value: applied },
      { label: 'Interviewing', value: count('Interviewing') },
      { label: 'Offers', value: count('Offer') },
      {
        label: 'Response rate',
        value: applied > 0 ? `${Math.round((heardBack / applied) * 100)}%` : '—',
        hint: 'Share of submitted applications that got an OA, an interview, an offer or a rejection',
      },
    ];
  }, [applications]);

  return (
    <dl className="board-stats" aria-label="Season summary">
      {stats.map(({ label, value, hint }) => (
        <div key={label} className="stat" title={hint}>
          {/* dt must come first in the markup; CSS shows the value on top. */}
          <dt className="stat-label">{label}</dt>
          <dd className="stat-value tabular">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
