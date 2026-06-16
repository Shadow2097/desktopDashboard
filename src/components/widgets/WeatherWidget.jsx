import Card from '../Card';

function WeatherWidget({ weatherData, fallbackCity, dragProps }) {
  const data = weatherData || {
    temp: '72°F',
    description: 'Partly Cloudy',
    city: fallbackCity || 'New York, USA',
    icon: '🌤️'
  };

  return (
    <Card id="card-weather" title="🌤️ Weather" dragProps={dragProps}>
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
    </Card>
  );
}

export default WeatherWidget;
