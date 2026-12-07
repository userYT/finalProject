import { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import ApplicationCard from './ApplicationCard';
import { PlusIcon, ChevronIcon } from './Icons';
import useMediaQuery from '../hooks/useMediaQuery';
import './Board.css';

const STATUS_COLORS = {
  'Wishlist': '#9ca3af',
  'Applied': '#3b82f6',
  'OA / Assessment': '#8b5cf6',
  'Interviewing': '#f59e0b',
  'Offer': '#22c55e',
  'Rejected': '#ef4444',
};

// On phones the board is one vertical page: each stage is a section that can be
// collapsed. Rejected starts collapsed because it needs no action.
const COLLAPSED_BY_DEFAULT = ['Rejected'];

export default function Board({ applications, statuses, onStatusChange, onSelectApp, onAddToColumn }) {
  const isPhone = useMediaQuery('(max-width: 768px)');
  const [collapsed, setCollapsed] = useState(() => new Set(COLLAPSED_BY_DEFAULT));
  // While a card is being dragged, every section opens so it can be dropped anywhere.
  const [dragging, setDragging] = useState(false);

  const columns = statuses.map((status) => ({
    status,
    apps: applications.filter((a) => a.status === status),
  }));

  const toggle = (status) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(status)) next.delete(status);
      else next.add(status);
      return next;
    });
  };

  const handleDragEnd = (result) => {
    setDragging(false);
    if (!result.destination) return;
    const appId = parseInt(result.draggableId);
    const newStatus = result.destination.droppableId;
    onStatusChange(appId, newStatus);
  };

  return (
    <DragDropContext onDragStart={() => setDragging(true)} onDragEnd={handleDragEnd}>
      <div className={`board ${isPhone ? 'board-stacked' : ''}`}>
        {columns.map(({ status, apps }) => {
          const isCollapsed = isPhone && collapsed.has(status) && !dragging;
          const cardsId = `column-cards-${status.replace(/\W+/g, '-')}`;
          const heading = (
            <>
              <span className="column-dot" style={{ background: STATUS_COLORS[status] }} />
              <span className="column-title">{status}</span>
              <span className="column-count">{apps.length}</span>
            </>
          );

          return (
            <section key={status} className={`board-column ${isCollapsed ? 'collapsed' : ''}`} aria-label={status}>
              <div className="column-header">
                {isPhone ? (
                  <button
                    className="column-toggle"
                    onClick={() => toggle(status)}
                    aria-expanded={!isCollapsed}
                    aria-controls={cardsId}
                  >
                    {heading}
                    <ChevronIcon size={16} className="column-chevron" />
                  </button>
                ) : (
                  heading
                )}
                <button
                  className="column-add"
                  onClick={() => onAddToColumn(status)}
                  aria-label={`Add application to ${status}`}
                  title={`Add to ${status}`}
                >
                  <PlusIcon size={14} />
                </button>
              </div>
              <Droppable droppableId={status}>
                {(provided, snapshot) => (
                  <div
                    id={cardsId}
                    className={`column-cards ${snapshot.isDraggingOver ? 'dragging-over' : ''} ${isCollapsed ? 'hidden' : ''}`}
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                  >
                    {apps.length === 0 && !snapshot.isDraggingOver && (
                      <p className="column-empty">{dragging ? 'Drop here' : 'No applications yet'}</p>
                    )}
                    {apps.map((app, index) => (
                      <Draggable key={app.id} draggableId={String(app.id)} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={snapshot.isDragging ? 'dragging' : ''}
                            aria-label={`${app.company}, ${app.position}`}
                            // Space picks the card up (drag and drop); Enter opens its details.
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !snapshot.isDragging) onSelectApp(app);
                            }}
                          >
                            <ApplicationCard app={app} onClick={() => onSelectApp(app)} />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </section>
          );
        })}
      </div>
    </DragDropContext>
  );
}
