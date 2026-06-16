import { useState, useEffect, useCallback } from 'react';
import { loadInitialState } from '../utils/localStorage';
import { mockTodos } from '../utils/mockData';

export function useTodos() {
  const [todos, setTodos] = useState(() =>
    loadInitialState('dashboard_todos', mockTodos)
  );

  useEffect(() => {
    localStorage.setItem('dashboard_todos', JSON.stringify(todos));
  }, [todos]);

  const handleToggleTodo = useCallback((id) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }, []);

  const handleAddTodo = useCallback((text) => {
    setTodos((prev) => [...prev, { id: Date.now(), text, completed: false }]);
  }, []);

  const handleDeleteTodo = useCallback((id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { todos, handleToggleTodo, handleAddTodo, handleDeleteTodo };
}
