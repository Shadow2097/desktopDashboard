import { useState, useEffect } from 'react';

function SettingsPanel({
  isOpen,
  onClose,
  visibleWidgets,
  onToggleWidget,
  credentials,
  onChangeCredentials,
  encryptionAvailable = true
}) {
  const [localCity, setLocalCity] = useState(credentials.weatherCity || 'New York, USA');
  const [localApiKey, setLocalApiKey] = useState(credentials.weatherApiKey || '');
  const [localGithub, setLocalGithub] = useState(credentials.githubToken || '');
  const [localGoogle, setLocalGoogle] = useState(credentials.googleToken || '');
  const [localGoogleRefreshToken, setLocalGoogleRefreshToken] = useState(credentials.googleRefreshToken || '');
  const [localGoogleClientId, setLocalGoogleClientId] = useState(credentials.googleClientId || '');
  const [localGoogleClientSecret, setLocalGoogleClientSecret] = useState(credentials.googleClientSecret || '');

  // Visibility toggle states
  const [showApiKey, setShowApiKey] = useState(false);
  const [showGithub, setShowGithub] = useState(false);
  const [showGoogle, setShowGoogle] = useState(false);
  const [showGoogleRefreshToken, setShowGoogleRefreshToken] = useState(false);
  const [showGoogleClientId, setShowGoogleClientId] = useState(false);
  const [showGoogleClientSecret, setShowGoogleClientSecret] = useState(false);

  useEffect(() => {
    setLocalCity(credentials.weatherCity || 'New York, USA');
    setLocalApiKey(credentials.weatherApiKey || '');
    setLocalGithub(credentials.githubToken || '');
    setLocalGoogle(credentials.googleToken || '');
    setLocalGoogleRefreshToken(credentials.googleRefreshToken || '');
    setLocalGoogleClientId(credentials.googleClientId || '');
    setLocalGoogleClientSecret(credentials.googleClientSecret || '');
  }, [credentials]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onChangeCredentials({
      weatherCity: localCity,
      weatherApiKey: localApiKey,
      githubToken: localGithub,
      googleToken: localGoogle,
      googleRefreshToken: localGoogleRefreshToken,
      googleClientId: localGoogleClientId,
      googleClientSecret: localGoogleClientSecret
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
    <div className="settings-overlay">
      <div className="settings-panel">
        <div className="settings-header">
          <h2 className="settings-title">
            ⚙️ Dashboard Settings
          </h2>
          <button className="settings-close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSave}>
          <div className="settings-section">
            <h3 className="settings-section-title">
              Toggle Widget Visibility
            </h3>
            <div className="settings-grid">
              {Object.keys(visibleWidgets).map((key) => (
                <label key={key} className="settings-label-checkbox">
                  <input
                    type="checkbox"
                    checked={visibleWidgets[key]}
                    onChange={() => onToggleWidget(key)}
                    className="settings-checkbox"
                  />
                  {widgetLabels[key]}
                </label>
              ))}
            </div>
          </div>

          <div className="settings-section border-top">
            <h3 className="settings-section-title">
              API Configurations
            </h3>

            {!encryptionAvailable && (
              <div className="settings-encryption-warning">
                <span>⚠️</span>
                <div>
                  <strong>Security Notice:</strong> OS-level credential encryption is not available on this host. Tokens will be stored in plaintext.
                </div>
              </div>
            )}

            <div className="settings-form-group">
              <div className="settings-input-group">
                <label className="settings-input-label">
                  Weather Location (City, Country)
                </label>
                <input
                  type="text"
                  value={localCity}
                  onChange={(e) => setLocalCity(e.target.value)}
                  className="settings-input"
                  placeholder="e.g. New York, USA"
                />
              </div>

              <div className="settings-input-group">
                <label className="settings-input-label">
                  OpenWeatherMap API Key
                </label>
                <div className="settings-input-wrapper">
                  <input
                    type={showApiKey ? 'text' : 'password'}
                    value={localApiKey}
                    onChange={(e) => setLocalApiKey(e.target.value)}
                    className="settings-input with-eye"
                    placeholder="Enter OpenWeatherMap API Key"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="settings-eye-btn"
                    title={showApiKey ? 'Hide Key' : 'Show Key'}
                  >
                    {showApiKey ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div className="settings-input-group">
                <label className="settings-input-label">
                  GitHub Token (PAT)
                </label>
                <div className="settings-input-wrapper">
                  <input
                    type={showGithub ? 'text' : 'password'}
                    value={localGithub}
                    onChange={(e) => setLocalGithub(e.target.value)}
                    className="settings-input with-eye"
                    placeholder="Enter GitHub PAT for pull requests"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGithub(!showGithub)}
                    className="settings-eye-btn"
                    title={showGithub ? 'Hide Token' : 'Show Token'}
                  >
                    {showGithub ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div className="settings-input-group">
                <label className="settings-input-label">
                  Google Calendar/Gmail API Access Token
                </label>
                <div className="settings-input-wrapper">
                  <input
                    type={showGoogle ? 'text' : 'password'}
                    value={localGoogle}
                    onChange={(e) => setLocalGoogle(e.target.value)}
                    className="settings-input with-eye"
                    placeholder="Enter Google OAuth Access Token"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGoogle(!showGoogle)}
                    className="settings-eye-btn"
                    title={showGoogle ? 'Hide Token' : 'Show Token'}
                  >
                    {showGoogle ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div className="settings-input-group">
                <label className="settings-input-label">
                  Google OAuth Refresh Token
                </label>
                <div className="settings-input-wrapper">
                  <input
                    type={showGoogleRefreshToken ? 'text' : 'password'}
                    value={localGoogleRefreshToken}
                    onChange={(e) => setLocalGoogleRefreshToken(e.target.value)}
                    className="settings-input with-eye"
                    placeholder="Enter Google OAuth Refresh Token"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGoogleRefreshToken(!showGoogleRefreshToken)}
                    className="settings-eye-btn"
                    title={showGoogleRefreshToken ? 'Hide Token' : 'Show Token'}
                  >
                    {showGoogleRefreshToken ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div className="settings-input-group">
                <label className="settings-input-label">
                  Google OAuth Client ID
                </label>
                <div className="settings-input-wrapper">
                  <input
                    type={showGoogleClientId ? 'text' : 'password'}
                    value={localGoogleClientId}
                    onChange={(e) => setLocalGoogleClientId(e.target.value)}
                    className="settings-input with-eye"
                    placeholder="Enter Google OAuth Client ID"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGoogleClientId(!showGoogleClientId)}
                    className="settings-eye-btn"
                    title={showGoogleClientId ? 'Hide Client ID' : 'Show Client ID'}
                  >
                    {showGoogleClientId ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div className="settings-input-group">
                <label className="settings-input-label">
                  Google OAuth Client Secret
                </label>
                <div className="settings-input-wrapper">
                  <input
                    type={showGoogleClientSecret ? 'text' : 'password'}
                    value={localGoogleClientSecret}
                    onChange={(e) => setLocalGoogleClientSecret(e.target.value)}
                    className="settings-input with-eye"
                    placeholder="Enter Google OAuth Client Secret"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGoogleClientSecret(!showGoogleClientSecret)}
                    className="settings-eye-btn"
                    title={showGoogleClientSecret ? 'Hide Client Secret' : 'Show Client Secret'}
                  >
                    {showGoogleClientSecret ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="settings-actions">
            <button
              type="button"
              onClick={onClose}
              className="settings-btn settings-btn-cancel"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="settings-btn settings-btn-submit"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SettingsPanel;
