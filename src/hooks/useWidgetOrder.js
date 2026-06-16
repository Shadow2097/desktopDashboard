import { useState, useEffect, useCallback } from 'react';
import { loadInitialState } from '../utils/localStorage';

export function useWidgetOrder() {
  const [visibleWidgets, setVisibleWidgets] = useState(() =>
    loadInitialState('dashboard_visible_widgets', {
      calendar: true,
      system: true,
      todo: true,
      weather: true,
      pomodoro: true,
      email: true
    })
  );

  const [widgetOrder, setWidgetOrder] = useState(() =>
    loadInitialState('dashboard_widget_order', [
      'calendar',
      'system',
      'todo',
      'weather',
      'pomodoro',
      'email'
    ])
  );

  const [draggedKey, setDraggedKey] = useState(null);

  useEffect(() => {
    localStorage.setItem('dashboard_visible_widgets', JSON.stringify(visibleWidgets));
  }, [visibleWidgets]);

  useEffect(() => {
    localStorage.setItem('dashboard_widget_order', JSON.stringify(widgetOrder));
  }, [widgetOrder]);

  const handleToggleWidgetVisibility = useCallback((widgetKey) => {
    setVisibleWidgets((prev) => ({
      ...prev,
      [widgetKey]: !prev[widgetKey]
    }));
  }, []);

  const handleDragStart = useCallback((e, key) => {
    setDraggedKey(key);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', key);
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedKey(null);
  }, []);

  const handleDrop = useCallback((e, targetKey) => {
    e.preventDefault();
    setWidgetOrder((prevOrder) => {
      if (!draggedKey || draggedKey === targetKey) return prevOrder;
      const newOrder = [...prevOrder];
      const draggedIdx = newOrder.indexOf(draggedKey);
      const targetIdx = newOrder.indexOf(targetKey);
      if (draggedIdx !== -1 && targetIdx !== -1) {
        newOrder[draggedIdx] = targetKey;
        newOrder[targetIdx] = draggedKey;
      }
      return newOrder;
    });
    setDraggedKey(null);
  }, [draggedKey]);

  return {
    visibleWidgets,
    handleToggleWidgetVisibility,
    widgetOrder,
    setWidgetOrder,
    draggedKey,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleDrop
  };
}
