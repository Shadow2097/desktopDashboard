import { useMemo } from 'react';
import CalendarWidget from './components/widgets/CalendarWidget';
import SystemWidget from './components/widgets/SystemWidget';
import TodoWidget from './components/widgets/TodoWidget';
import WeatherWidget from './components/widgets/WeatherWidget';
import PomodoroWidget from './components/widgets/PomodoroWidget';
import EmailWidget from './components/widgets/EmailWidget';
import SettingsPanel from './components/SettingsPanel';

// Custom state and lifecycle hooks
import { useThemeAndLayout } from './hooks/useThemeAndLayout';
import { useWidgetOrder } from './hooks/useWidgetOrder';
import { useCredentials } from './hooks/useCredentials';
import { useClock } from './hooks/useClock';
import { useSystemMetrics } from './hooks/useSystemMetrics';
import { useTodos } from './hooks/useTodos';
import { usePomodoro } from './hooks/usePomodoro';
import { useWeatherData } from './hooks/useWeatherData';
import { useGithubData } from './hooks/useGithubData';
import { useGoogleData } from './hooks/useGoogleData';

function App() {
  // 1. Theme, Layout, and Drawer States
  const {
    theme,
    setTheme,
    layout,
    setLayout,
    drawerOpen,
    setDrawerOpen,
    settingsOpen,
    setSettingsOpen
  } = useThemeAndLayout();

  // 2. Widget Customizer & Drag-and-Drop state
  const {
    visibleWidgets,
    toggleWidgetVisibility,
    widgetOrder,
    draggedKey,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleDrop
  } = useWidgetOrder();

  // 3. Encrypted safeStorage credentials
  const { credentials, setCredentials, isDecrypted } = useCredentials();

  // 4. Date & Time ticking ticker
  const { timeStr, dateStr } = useClock();

  // 5. System metrics polling
  const metrics = useSystemMetrics();

  // 6. To-Do tasks CRUD operations
  const { todos, toggleTodo, addTodo, deleteTodo } = useTodos();

  // 7. Pomodoro Timer
  const { pomoSeconds, pomoActive, handlePomoStartStop, handlePomoReset } = usePomodoro();

  // 8. Integrations and API fetch states
  const weatherData = useWeatherData(credentials.weatherCity, credentials.weatherApiKey, isDecrypted);
  const githubIssues = useGithubData(credentials.githubToken, isDecrypted);
  const { calendarEvents, gmailEmails } = useGoogleData(credentials.googleToken, isDecrypted);

  // Combine notifications data dynamically
  const notificationsData = useMemo(() => {
    if (!credentials.googleToken && !credentials.githubToken) {
      return null;
    }
    return [...(gmailEmails || []), ...(githubIssues || [])];
  }, [credentials.googleToken, credentials.githubToken, gmailEmails, githubIssues]);

  // Render widget components dynamically
  const renderWidget = (key) => {
    if (!visibleWidgets[key]) return null;

    const dragProps = {
      draggable: true,
      isDragging: draggedKey === key,
      onDragStart: (e) => handleDragStart(e, key),
      onDragOver: handleDragOver,
      onDragEnd: handleDragEnd,
      onDrop: (e) => handleDrop(e, key)
    };

    switch (key) {
      case 'calendar':
        return <CalendarWidget key="calendar" layout={layout} events={calendarEvents} dragProps={dragProps} />;
      case 'system':
        return <SystemWidget key="system" metrics={metrics} dragProps={dragProps} />;
      case 'todo':
        return (
          <TodoWidget
            key="todo"
            todos={todos}
            onToggleTodo={toggleTodo}
            onAddTodo={addTodo}
            onDeleteTodo={deleteTodo}
            dragProps={dragProps}
          />
        );
      case 'weather':
        return <WeatherWidget key="weather" weatherData={weatherData} fallbackCity={credentials.weatherCity} dragProps={dragProps} />;
      case 'pomodoro':
        return (
          <PomodoroWidget
            key="pomodoro"
            seconds={pomoSeconds}
            active={pomoActive}
            onStartStop={handlePomoStartStop}
            onReset={handlePomoReset}
            dragProps={dragProps}
          />
        );
      case 'email':
        return <EmailWidget key="email" items={notificationsData} dragProps={dragProps} />;
      default:
        return null;
    }
  };

  // Helper to render widget layouts dynamically
  const renderLayoutContent = () => {
    if (layout === 'grid') {
      return (
        <div className="dashboard-layout">
          {widgetOrder
            .map((key) => renderWidget(key))
            .filter(Boolean)}
        </div>
      );
    } else if (layout === 'split') {
      const focusKeys = ['calendar', 'todo', 'pomodoro'];
      const feedKeys = ['system', 'weather', 'email'];

      // Filter and order based on widgetOrder
      const orderedFocusKeys = widgetOrder.filter(key => focusKeys.includes(key));
      const orderedFeedKeys = widgetOrder.filter(key => feedKeys.includes(key));

      const focusZoneWidgets = orderedFocusKeys.map((key) => renderWidget(key)).filter(Boolean);
      const feedZoneWidgets = orderedFeedKeys.map((key) => renderWidget(key)).filter(Boolean);

      return (
        <div className="dashboard-layout">
          {focusZoneWidgets.length > 0 && (
            <div className="split-focus-zone">{focusZoneWidgets}</div>
          )}
          {feedZoneWidgets.length > 0 && (
            <div className="split-feed-zone">{feedZoneWidgets}</div>
          )}
        </div>
      );
    } else if (layout === 'canvas') {
      return <div className="dashboard-layout"></div>;
    }
  };

  return (
    <>
      {/* 1. CONTROL PANEL */}
      <header className="control-panel">
        <div className="panel-title">🎛️ Dashboard Customizer</div>

        <div className="toggles-group">
          {/* Layout Switcher */}
          <div>
            <span className="toggle-label">Layout:</span>
            <div className="btn-group">
              <button
                className={`btn-toggle ${layout === 'grid' ? 'active' : ''}`}
                onClick={() => setLayout('grid')}
              >
                Modular Grid
              </button>
              <button
                className={`btn-toggle ${layout === 'split' ? 'active' : ''}`}
                onClick={() => setLayout('split')}
              >
                Focus Split
              </button>
              <button
                className={`btn-toggle ${layout === 'canvas' ? 'active' : ''}`}
                onClick={() => setLayout('canvas')}
              >
                Canvas Mode
              </button>
            </div>
          </div>

          {/* Theme Switcher */}
          <div>
            <span className="toggle-label">Theme:</span>
            <div className="btn-group">
              <button
                className={`btn-toggle ${theme === 'obsidian' ? 'active' : ''}`}
                onClick={() => setTheme('obsidian')}
              >
                Obsidian
              </button>
              <button
                className={`btn-toggle ${theme === 'forest' ? 'active' : ''}`}
                onClick={() => setTheme('forest')}
              >
                Forest
              </button>
              <button
                className={`btn-toggle ${theme === 'cyberpunk' ? 'active' : ''}`}
                onClick={() => setTheme('cyberpunk')}
              >
                Cyberpunk
              </button>
              <button
                className={`btn-toggle ${theme === 'aurora' ? 'active' : ''}`}
                onClick={() => setTheme('aurora')}
              >
                Aurora
              </button>
            </div>
          </div>

          {/* Settings Trigger */}
          <button
            className="btn-toggle"
            onClick={() => setSettingsOpen(true)}
            style={{ fontSize: '1rem', padding: '6px 12px' }}
            title="Open Settings"
          >
            ⚙️ Settings
          </button>
        </div>
      </header>

      {/* 2. MAIN DASHBOARD CONTENT */}
      <main className="dashboard-container">
        <div className="dashboard-header">
          <div className="clock-widget">
            <div className="clock-time">{timeStr}</div>
            <div className="clock-date">{dateStr}</div>
          </div>

          {layout === 'canvas' && (
            <button className="drawer-toggle-btn" onClick={() => setDrawerOpen(true)}>
              📊 Open Widgets Drawer
            </button>
          )}
        </div>

        {renderLayoutContent()}
      </main>

      {/* 3. WIDGET DRAWER (Canvas Mode Only) */}
      <div className={`widget-drawer ${layout === 'canvas' && drawerOpen ? 'open' : ''}`}>
        <button className="drawer-close-btn" onClick={() => setDrawerOpen(false)}>
          ×
        </button>
        <div className="drawer-content">
          {widgetOrder
            .map((key) => renderWidget(key))
            .filter(Boolean)}
        </div>
      </div>

      {/* 4. SETTINGS OVERLAY PANEL */}
      <SettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        visibleWidgets={visibleWidgets}
        onToggleWidget={toggleWidgetVisibility}
        credentials={credentials}
        onChangeCredentials={setCredentials}
      />
    </>
  );
}

export default App;
