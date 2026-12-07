import { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import ApplicationCard from './ApplicationCard';
import { PlusIcon } from './Icons';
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

export default function Board({ applications, statuses, onStatusChange, onSelectApp, onAddToColumn }) {
  // On phones the board is one vertical page with one section per stage.
  const isPhone = useMediaQuery('(max-width: 768px)');
  // While a card is being dragged, empty stages say "Drop here".
  const [dragging, setDragging] = useState(false);

  const columns = statuses.map((status) => ({
    status,
    apps: applications.filter((a) => a.status === status),
  }));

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
          return (
            <section key={status} className="board-column" aria-label={status}>
              <div className="column-header">
                <span className="column-dot" style={{ background: STATUS_COLORS[status] }} />
                <span className="column-title">{status}</span>
                <span className="column-count">{apps.length}</span>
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
                    className={`column-cards ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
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
