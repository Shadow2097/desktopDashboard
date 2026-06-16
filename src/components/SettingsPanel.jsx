import { useState } from 'react';

function SettingsPanel({
  isOpen,
  onClose,
  visibleWidgets,
  onToggleWidget,
  credentials,
  onChangeCredentials
}) {
  const [localCity, setLocalCity] = useState(credentials.weatherCity || 'New York, USA');
  const [localApiKey, setLocalApiKey] = useState(credentials.weatherApiKey || '');
  const [localGithub, setLocalGithub] = useState(credentials.githubToken || '');
  const [localGoogle, setLocalGoogle] = useState(credentials.googleToken || '');

  // Visibility toggle states
  const [showApiKey, setShowApiKey] = useState(false);
  const [showGithub, setShowGithub] = useState(false);
  const [showGoogle, setShowGoogle] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onChangeCredentials({
      weatherCity: localCity,
      weatherApiKey: localApiKey,
      githubToken: localGithub,
      googleToken: localGoogle
    });
    onClose();
  };

  const widgetLabels = {
    calendar: '📅 Calendar Appointments',
    system: '💻 System Resources',
    todo: '📝 To-Do List',
    weather: '🌤️ Weather Widget',
    pomodoro: '⏱️ Pomodoro Timer',
    email: '✉️ Email Summary'
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
      }}
    >
      <div
        style={{
          background: 'var(--panel-bg)',
          border: '1px solid var(--panel-border)',
          backdropFilter: 'var(--panel-blur)',
          width: '520px',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
          color: 'var(--text-primary)',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            paddingBottom: '12px',
            marginBottom: '20px'
          }}
        >
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--accent-color)' }}>
            ⚙️ Dashboard Settings
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSave}>
          <div style={{ marginBottom: '20px' }}>
            <h3
              style={{
                fontSize: '0.95rem',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: 'var(--text-secondary)',
                marginBottom: '10px'
              }}
            >
              Toggle Widget Visibility
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              {Object.keys(visibleWidgets).map((key) => (
                <label
                  key={key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer',
                    fontSize: '0.9rem'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={visibleWidgets[key]}
                    onChange={() => onToggleWidget(key)}
                    style={{
                      accentColor: 'var(--accent-color)',
                      width: '16px',
                      height: '16px',
                      cursor: 'pointer'
                    }}
                  />
                  {widgetLabels[key]}
                </label>
              ))}
            </div>
          </div>

          <div
            style={{
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              paddingTop: '16px',
              marginBottom: '20px'
            }}
          >
            <h3
              style={{
                fontSize: '0.95rem',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: 'var(--text-secondary)',
                marginBottom: '12px'
              }}
            >
              API Configurations
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px' }}>
                  Weather Location (City, Country)
                </label>
                <input
                  type="text"
                  value={localCity}
                  onChange={(e) => setLocalCity(e.target.value)}
                  style={inputStyle}
                  placeholder="e.g. New York, USA"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px' }}>
                  OpenWeatherMap API Key
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    type={showApiKey ? 'text' : 'password'}
                    value={localApiKey}
                    onChange={(e) => setLocalApiKey(e.target.value)}
                    style={{ ...inputStyle, paddingRight: '40px' }}
                    placeholder="Enter OpenWeatherMap API Key"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    style={eyeButtonStyle}
                    title={showApiKey ? 'Hide Key' : 'Show Key'}
                  >
                    {showApiKey ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px' }}>
                  GitHub Token (PAT)
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    type={showGithub ? 'text' : 'password'}
                    value={localGithub}
                    onChange={(e) => setLocalGithub(e.target.value)}
                    style={{ ...inputStyle, paddingRight: '40px' }}
                    placeholder="Enter GitHub PAT for pull requests"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGithub(!showGithub)}
                    style={eyeButtonStyle}
                    title={showGithub ? 'Hide Token' : 'Show Token'}
                  >
                    {showGithub ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px' }}>
                  Google Calendar/Gmail API Access Token
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    type={showGoogle ? 'text' : 'password'}
                    value={localGoogle}
                    onChange={(e) => setLocalGoogle(e.target.value)}
                    style={{ ...inputStyle, paddingRight: '40px' }}
                    placeholder="Enter Google OAuth Access Token"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGoogle(!showGoogle)}
                    style={eyeButtonStyle}
                    title={showGoogle ? 'Hide Token' : 'Show Token'}
                  >
                    {showGoogle ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              paddingTop: '16px'
            }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'transparent',
                border: '1px solid var(--panel-border)',
                color: 'var(--text-primary)',
                padding: '8px 16px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 600
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                background: 'var(--accent-color)',
                border: 'none',
                color: '#000',
                padding: '8px 20px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 700,
                boxShadow: '0 0 10px var(--accent-glow)'
              }}
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  background: 'rgba(0, 0, 0, 0.2)',
  border: '1px solid var(--panel-border)',
  borderRadius: '8px',
  color: 'var(--text-primary)',
  padding: '8px 12px',
  fontSize: '0.85rem',
  outline: 'none',
  boxSizing: 'border-box'
};

const eyeButtonStyle = {
  position: 'absolute',
  right: '10px',
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  fontSize: '1.1rem',
  color: 'var(--text-secondary)',
  outline: 'none',
  padding: '4px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
};

export default SettingsPanel;
