import { useState, useEffect } from 'react';
import { loadInitialState } from '../utils/localStorage';

export function useThemeAndLayout() {
  const [theme, setTheme] = useState(() => loadInitialState('dashboard_theme', 'obsidian'));
  const [layout, setLayout] = useState(() => loadInitialState('dashboard_layout', 'grid'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('dashboard_theme', JSON.stringify(theme));
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('dashboard_layout', JSON.stringify(layout));
    document.documentElement.setAttribute('data-layout', layout);
    setDrawerOpen(false);
  }, [layout]);

  return {
    theme,
    setTheme,
    layout,
    setLayout,
    drawerOpen,
    setDrawerOpen,
    settingsOpen,
    setSettingsOpen
  };
}
