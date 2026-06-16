import { useState, useEffect, useCallback } from 'react';
import { loadInitialState } from '../utils/localStorage';

export function useTodos() {
  const [todos, setTodos] = useState(() =>
    loadInitialState('dashboard_todos', [
      { id: 1, text: 'Write dashboard project objectives', completed: true },
      { id: 2, text: 'Create mockup layout templates', completed: false },
      { id: 3, text: 'Setup local Electron app template', completed: false }
    ])
  );

  useEffect(() => {
    localStorage.setItem('dashboard_todos', JSON.stringify(todos));
  }, [todos]);

  const toggleTodo = useCallback((id) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }, []);

  const addTodo = useCallback((text) => {
    setTodos((prev) => [...prev, { id: Date.now(), text, completed: false }]);
  }, []);

  const deleteTodo = useCallback((id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { todos, toggleTodo, addTodo, deleteTodo };
}
