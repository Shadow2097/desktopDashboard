import { useState } from 'react';
import Card from '../Card';

function TodoWidget({ todos, onToggleTodo, onAddTodo, onDeleteTodo, dragProps }) {
  const [newText, setNewText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newText.trim()) return;
    onAddTodo(newText.trim());
    setNewText('');
  };

  return (
    <Card id="card-todo" title="📝 Project To-Do List" dragProps={dragProps}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {todos.map((todo) => (
          <div
            className="todo-item"
            key={todo.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                className={`todo-checkbox ${todo.completed ? 'checked' : ''}`}
                onClick={() => onToggleTodo(todo.id)}
              ></div>
              <span className={`todo-text ${todo.completed ? 'checked' : ''}`}>
                {todo.text}
              </span>
            </div>
            <button
              onClick={() => onDeleteTodo(todo.id)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                fontSize: '1.2rem',
                padding: '0 6px',
                transition: 'color 0.2s',
                lineHeight: 1
              }}
              onMouseEnter={(e) => (e.target.style.color = '#ef4444')}
              onMouseLeave={(e) => (e.target.style.color = 'var(--text-secondary)')}
              title="Delete task"
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} style={{ display: 'flex', marginTop: '10px', gap: '8px' }}>
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Add task..."
          style={{
            flex: 1,
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid var(--panel-border)',
            borderRadius: '6px',
            color: 'var(--text-primary)',
            padding: '6px 10px',
            fontSize: '0.85rem',
            outline: 'none',
          }}
        />
        <button
          type="submit"
          style={{
            background: 'var(--panel-bg)',
            border: '1px solid var(--panel-border)',
            borderRadius: '6px',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            padding: '4px 10px',
            fontSize: '0.85rem',
          }}
        >
          Add
        </button>
      </form>
    </Card>
  );
}

export default TodoWidget;
