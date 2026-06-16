import Card from '../Card';
import { mockWeatherData } from '../../utils/mockData';

function WeatherWidget({ weatherData, fallbackCity, error, loading, dragProps }) {
  const data = weatherData || {
    ...mockWeatherData,
    city: fallbackCity || mockWeatherData.city
  };

  return (
    <Card
      id="card-weather"
      title="🌤️ Weather"
      subtitle={loading ? 'Updating...' : ''}
      dragProps={dragProps}
    >
      {error === 'unauthorized' ? (
        <div className="widget-auth-error">
          <div className="widget-auth-error-title">⚠️ Invalid API Key</div>
          <div className="widget-auth-error-desc">
            OpenWeatherMap API Key is invalid or expired. Open Settings and enter a valid OpenWeatherMap key.
          </div>
        </div>
      ) : (
        <div className="weather-info">
          <div className="weather-temp" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>{data.icon}</span>
            <span>{data.temp}</span>
          </div>
          <div>
            <div style={{ fontWeight: 500, fontSize: '0.95rem' }}>{data.description}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{data.city}</div>
          </div>
        </div>
      )}
    </Card>
  );
}

export default WeatherWidget;
