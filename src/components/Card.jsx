import { useState } from 'react';

function Card({ id, title, subtitle, className = '', children, dragProps = {} }) {
  const [isDraggable, setIsDraggable] = useState(false);

  return (
    <div
      className={`card ${className} ${dragProps.isDragging ? 'dragging' : ''}`}
      id={id}
      draggable={isDraggable}
      onDragStart={dragProps.onDragStart}
      onDragOver={dragProps.onDragOver}
      onDragEnd={(e) => {
        setIsDraggable(false);
        if (dragProps.onDragEnd) dragProps.onDragEnd(e);
      }}
      onDrop={dragProps.onDrop}
    >
      <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        {dragProps.draggable && (
          <span
            className="card-drag-handle"
            title="Drag to reorder"
            onMouseDown={() => setIsDraggable(true)}
            onMouseUp={() => setIsDraggable(false)}
          >
            ⋮⋮
          </span>
        )}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <span>{title}</span>
          {subtitle && <span>{subtitle}</span>}
        </div>
      </div>
      {children}
    </div>
  );
}

export default Card;
