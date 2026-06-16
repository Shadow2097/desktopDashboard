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
      <div className="todo-widget-content">
        {todos.map((todo) => (
          <div className="todo-item todo-item-row" key={todo.id}>
            <div className="todo-item-inner">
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
              className="todo-delete-btn"
              title="Delete task"
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="todo-form">
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Add task..."
          className="todo-input"
        />
        <button type="submit" className="todo-add-btn">
          Add
        </button>
      </form>
    </Card>
  );
}

export default TodoWidget;
