import { useState, useEffect } from 'react';
import CalendarWidget from './components/widgets/CalendarWidget';
import SystemWidget from './components/widgets/SystemWidget';
import TodoWidget from './components/widgets/TodoWidget';
import WeatherWidget from './components/widgets/WeatherWidget';
import PomodoroWidget from './components/widgets/PomodoroWidget';
import EmailWidget from './components/widgets/EmailWidget';
import SettingsPanel from './components/SettingsPanel';

// Helper to load state from localStorage
const loadInitialState = (key, defaultValue) => {
  try {
    const saved = localStorage.getItem(key);
    if (saved !== null) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error(`Failed to load ${key} from localStorage`, e);
  }
  return defaultValue;
};

function App() {
  // 1. Theme, Layout, and Drawer States
  const [theme, setTheme] = useState(() => loadInitialState('dashboard_theme', 'obsidian'));
  const [layout, setLayout] = useState(() => loadInitialState('dashboard_layout', 'grid'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // 2. Widget Configuration States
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

  // Widget Order & Drag States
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
  
  // Start with encrypted credentials from localStorage on mount.
  // The mount effect will decrypt them asynchronously.
  const [credentials, setCredentials] = useState(() =>
    loadInitialState('dashboard_credentials', {
      weatherCity: 'New York, USA',
      weatherApiKey: '',
      githubToken: '',
      googleToken: ''
    })
  );
  const [isDecrypted, setIsDecrypted] = useState(false);

  // 3. Date & Time States
  const [timeStr, setTimeStr] = useState('00:00');
  const [dateStr, setDateStr] = useState('Loading date...');

  // 4. System Resources IPC Polling
  const [metrics, setMetrics] = useState({
    cpuLoad: 24,
    memUsedPercent: 62,
    memUsedGB: '9.9',
    memTotalGB: '16.0'
  });

  // 5. To-Do Tasks State
  const [todos, setTodos] = useState(() =>
    loadInitialState('dashboard_todos', [
      { id: 1, text: 'Write dashboard project objectives', completed: true },
      { id: 2, text: 'Create mockup layout templates', completed: false },
      { id: 3, text: 'Setup local Electron app template', completed: false }
    ])
  );

  // 6. Pomodoro Timer State & Logic
  const [pomoSeconds, setPomoSeconds] = useState(1500); // 25 minutes
  const [pomoActive, setPomoActive] = useState(false);

  // 7. Dynamic API Fetch States
  const [weatherData, setWeatherData] = useState(null);
  const [eventsData, setEventsData] = useState(null);
  const [notificationsData, setNotificationsData] = useState(null);

  // --------------------------------------------------------------------------
  // Persistence Hooks
  // --------------------------------------------------------------------------
  useEffect(() => {
    localStorage.setItem('dashboard_theme', JSON.stringify(theme));
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('dashboard_layout', JSON.stringify(layout));
    document.documentElement.setAttribute('data-layout', layout);
    setDrawerOpen(false);
  }, [layout]);

  useEffect(() => {
    localStorage.setItem('dashboard_visible_widgets', JSON.stringify(visibleWidgets));
  }, [visibleWidgets]);

  useEffect(() => {
    localStorage.setItem('dashboard_widget_order', JSON.stringify(widgetOrder));
  }, [widgetOrder]);

  // Decrypt saved credentials on mount
  useEffect(() => {
    const decryptSavedCredentials = async () => {
      const savedCreds = loadInitialState('dashboard_credentials', {
        weatherCity: 'New York, USA',
        weatherApiKey: '',
        githubToken: '',
        googleToken: ''
      });

      if (window.electronAPI) {
        try {
          const decrypted = { ...savedCreds };
          if (decrypted.weatherApiKey) {
            decrypted.weatherApiKey = await window.electronAPI.decryptToken(decrypted.weatherApiKey);
          }
          if (decrypted.githubToken) {
            decrypted.githubToken = await window.electronAPI.decryptToken(decrypted.githubToken);
          }
          if (decrypted.googleToken) {
            decrypted.googleToken = await window.electronAPI.decryptToken(decrypted.googleToken);
          }
          setCredentials(decrypted);
        } catch (e) {
          console.error('Failed to decrypt loaded credentials:', e);
        }
      } else {
        setCredentials(savedCreds);
      }
      setIsDecrypted(true);
    };

    decryptSavedCredentials();
  }, []);

  // Save credentials in encrypted format in localStorage
  useEffect(() => {
    if (!isDecrypted) return;

    const saveCredentials = async () => {
      if (window.electronAPI) {
        try {
          const encrypted = { ...credentials };
          if (encrypted.weatherApiKey) {
            encrypted.weatherApiKey = await window.electronAPI.encryptToken(encrypted.weatherApiKey);
          }
          if (encrypted.githubToken) {
            encrypted.githubToken = await window.electronAPI.encryptToken(encrypted.githubToken);
          }
          if (encrypted.googleToken) {
            encrypted.googleToken = await window.electronAPI.encryptToken(encrypted.googleToken);
          }
          localStorage.setItem('dashboard_credentials', JSON.stringify(encrypted));
        } catch (e) {
          console.error('Failed to encrypt credentials for saving:', e);
        }
      } else {
        localStorage.setItem('dashboard_credentials', JSON.stringify(credentials));
      }
    };

    saveCredentials();
  }, [credentials, isDecrypted]);

  useEffect(() => {
    localStorage.setItem('dashboard_todos', JSON.stringify(todos));
  }, [todos]);

  // Clock Ticker
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      let hours = now.getHours();
      let minutes = now.getMinutes();
      minutes = minutes < 10 ? '0' + minutes : minutes;
      hours = hours < 10 ? '0' + hours : hours;
      setTimeStr(`${hours}:${minutes}`);

      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      setDateStr(now.toLocaleDateString('en-US', options));
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Poll system resources (IPC if in Electron)
  useEffect(() => {
    if (window.electronAPI) {
      const fetchMetrics = () => {
        window.electronAPI.getSystemMetrics().then((data) => {
          if (data) setMetrics(data);
        });
      };
      fetchMetrics();
      const interval = setInterval(fetchMetrics, 3000);
      return () => clearInterval(interval);
    }
  }, []);

  // Pomodoro Ticker
  useEffect(() => {
    let interval = null;
    if (pomoActive && pomoSeconds > 0) {
      interval = setInterval(() => {
        setPomoSeconds((prev) => prev - 1);
      }, 1000);
    } else if (pomoSeconds === 0) {
      setPomoActive(false);
    }
    return () => clearInterval(interval);
  }, [pomoActive, pomoSeconds]);

  // --------------------------------------------------------------------------
  // Weather API Fetch
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!isDecrypted) return;
    const fetchWeather = async () => {
      const { weatherCity, weatherApiKey } = credentials;
      if (!weatherApiKey || !weatherCity) {
        setWeatherData(null);
        return;
      }
      try {
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
            weatherCity
          )}&units=imperial&appid=${weatherApiKey}`
        );
        if (res.ok) {
          const data = await res.json();
          const temp = `${Math.round(data.main.temp)}°F`;
          const description = data.weather[0].main;
          const city = data.name;

          let icon = '🌤️';
          const cond = description.toLowerCase();
          if (cond.includes('clear')) icon = '☀️';
          else if (cond.includes('cloud')) icon = '☁️';
          else if (cond.includes('rain') || cond.includes('drizzle')) icon = '🌧️';
          else if (cond.includes('thunderstorm')) icon = '⛈️';
          else if (cond.includes('snow')) icon = '❄️';
          else if (cond.includes('mist') || cond.includes('fog') || cond.includes('haze')) icon = '🌫️';

          setWeatherData({ temp, description, city, icon });
        } else {
          console.error('Weather fetch failed:', res.status);
          setWeatherData(null);
        }
      } catch (err) {
        console.error('Weather API error:', err);
        setWeatherData(null);
      }
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 15 * 60 * 1000); // 15 mins
    return () => clearInterval(interval);
  }, [credentials.weatherCity, credentials.weatherApiKey, isDecrypted]);

  // --------------------------------------------------------------------------
  // GitHub Integration Fetch
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!isDecrypted) return;
    const fetchGithub = async () => {
      const { githubToken } = credentials;
      if (!githubToken) {
        // Clear GitHub items, retain Gmail if available
        setNotificationsData((prev) => (prev ? prev.filter((i) => i.type === 'email') : null));
        return;
      }
      try {
        const res = await fetch('https://api.github.com/issues?filter=all&state=open&per_page=5', {
          headers: {
            Authorization: `token ${githubToken}`,
            Accept: 'application/vnd.github.v3+json'
          }
        });
        if (res.ok) {
          const data = await res.json();
          const items = data.map((issue) => ({
            title: issue.title,
            sender: issue.repository.full_name,
            type: 'github'
          }));

          setNotificationsData((prev) => {
            const emailItems = prev ? prev.filter((i) => i.type === 'email') : [];
            return [...emailItems, ...items];
          });
        }
      } catch (err) {
        console.error('GitHub API error:', err);
      }
    };

    fetchGithub();
    const interval = setInterval(fetchGithub, 5 * 60 * 1000); // 5 mins
    return () => clearInterval(interval);
  }, [credentials.githubToken, isDecrypted]);

  // --------------------------------------------------------------------------
  // Google API Fetch (Calendar & Gmail)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!isDecrypted) return;
    const fetchGoogleData = async () => {
      const { googleToken } = credentials;
      if (!googleToken) {
        setEventsData(null);
        // Clear Email items, retain GitHub if available
        setNotificationsData((prev) => (prev ? prev.filter((i) => i.type === 'github') : null));
        return;
      }

      // Fetch Google Calendar Today's Events
      try {
        const timeMin = new Date().toISOString();
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);
        const timeMax = todayEnd.toISOString();

        const resCal = await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${timeMin}&timeMax=${timeMax}&singleEvents=true&orderBy=startTime`,
          {
            headers: { Authorization: `Bearer ${googleToken}` }
          }
        );

        if (resCal.ok) {
          const data = await resCal.json();
          const events = data.items.map((item) => {
            const startStr = item.start.dateTime || item.start.date;
            const start = new Date(startStr);
            const time = start.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false
            });
            return {
              time,
              title: item.summary,
              desc: item.description || 'No description',
              color: 'var(--accent-color)'
            };
          });
          setEventsData(events);
        }
      } catch (err) {
        console.error('Google Calendar error:', err);
      }

      // Fetch Gmail Unread messages
      try {
        const resMail = await fetch(
          'https://gmail.googleapis.com/gmail/v1/users/me/messages?q=is:unread&maxResults=3',
          {
            headers: { Authorization: `Bearer ${googleToken}` }
          }
        );
        if (resMail.ok) {
          const data = await resMail.json();
          if (data.messages && data.messages.length > 0) {
            const detailsPromises = data.messages.map(async (msg) => {
              const resMsg = await fetch(
                `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}`,
                {
                  headers: { Authorization: `Bearer ${googleToken}` }
                }
              );
              if (resMsg.ok) {
                const msgData = await resMsg.json();
                const subjectHeader = msgData.payload.headers.find(
                  (h) => h.name.toLowerCase() === 'subject'
                );
                const fromHeader = msgData.payload.headers.find(
                  (h) => h.name.toLowerCase() === 'from'
                );
                return {
                  title: subjectHeader ? subjectHeader.value : 'No Subject',
                  sender: fromHeader ? fromHeader.value.split('<')[0].trim() : 'Unknown',
                  type: 'email'
                };
              }
              return null;
            });
            const emailItems = (await Promise.all(detailsPromises)).filter(Boolean);

            setNotificationsData((prev) => {
              const githubItems = prev ? prev.filter((i) => i.type === 'github') : [];
              return [...emailItems, ...githubItems];
            });
          }
        }
      } catch (err) {
        console.error('Gmail API error:', err);
      }
    };

    fetchGoogleData();
    const interval = setInterval(fetchGoogleData, 10 * 60 * 1000); // 10 mins
    return () => clearInterval(interval);
  }, [credentials.googleToken]);

  // --------------------------------------------------------------------------
  // Todo & Pomodoro handlers
  // --------------------------------------------------------------------------
  const toggleTodo = (id) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const addTodo = (text) => {
    setTodos((prev) => [...prev, { id: Date.now(), text, completed: false }]);
  };

  const deleteTodo = (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const handlePomoStartStop = () => {
    setPomoActive(!pomoActive);
  };

  const handlePomoReset = () => {
    setPomoActive(false);
    setPomoSeconds(1500);
  };

  const toggleWidgetVisibility = (widgetKey) => {
    setVisibleWidgets((prev) => ({
      ...prev,
      [widgetKey]: !prev[widgetKey]
    }));
  };

  const handleSaveCredentials = (newCredentials) => {
    setCredentials(newCredentials);
  };

  // Drag and drop event handlers
  const handleDragStart = (e, key) => {
    setDraggedKey(key);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', key);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnd = () => {
    setDraggedKey(null);
  };

  const handleDrop = (e, targetKey) => {
    e.preventDefault();
    if (!draggedKey || draggedKey === targetKey) return;

    setWidgetOrder((prevOrder) => {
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
  };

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
        return <CalendarWidget key="calendar" layout={layout} events={eventsData} dragProps={dragProps} />;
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
        onChangeCredentials={handleSaveCredentials}
      />
    </>
  );
}

export default App;
