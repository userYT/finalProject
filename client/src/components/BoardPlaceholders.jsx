import { BoardIcon, SearchIcon, PlusIcon } from './Icons';
import './BoardPlaceholders.css';

// Shown while the season's applications load: the shape of the board,
// so the page does not jump when the real cards arrive.
export function BoardSkeleton({ columns }) {
  return (
    <div className="board skeleton-board" role="status" aria-label="Loading applications">
      {columns.map((status, i) => (
        <div key={status} className="board-column">
          <div className="skeleton-line skeleton-header" />
          {Array.from({ length: 3 - (i % 3) }).map((_, j) => (
            <div key={j} className="skeleton-card">
              <div className="skeleton-row">
                <div className="skeleton-avatar" />
                <div className="skeleton-lines">
                  <div className="skeleton-line" style={{ width: '70%' }} />
                  <div className="skeleton-line" style={{ width: '45%' }} />
                </div>
              </div>
              <div className="skeleton-line" style={{ width: '55%', marginTop: 12 }} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// Shown when the season has no applications yet: tells new users what to do first.
export function EmptyBoard({ seasonName, onAdd }) {
  return (
    <div className="empty-board">
      <div className="empty-icon"><BoardIcon size={28} /></div>
      <h3>Start your {seasonName || 'season'} board</h3>
      <p>
        Add the first company you are applying to. Drag its card across the columns as you
        move from Wishlist to Offer, and anything due in the next 7 days shows up in This Week.
      </p>
      <button className="btn-primary" onClick={onAdd}>
        <PlusIcon size={16} /> Add your first application
      </button>
    </div>
  );
}

// Shown when filters hide every application.
export function NoMatches({ onClear }) {
  return (
    <div className="empty-board compact">
      <div className="empty-icon"><SearchIcon size={24} /></div>
      <h3>No applications match these filters</h3>
      <p>Try another search, or show every application again.</p>
      <button className="btn-secondary" onClick={onClear}>Clear filters</button>
    </div>
  );
}
