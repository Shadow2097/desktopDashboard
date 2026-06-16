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
          <div className="weather-temp-display weather-temp">
            <span>{data.icon}</span>
            <span>{data.temp}</span>
          </div>
          <div>
            <div className="weather-condition-title">{data.description}</div>
            <div className="weather-city-subtitle">{data.city}</div>
          </div>
        </div>
      )}
    </Card>
  );
}

export default WeatherWidget;
