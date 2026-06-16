import { useState, useEffect } from 'react';

export function useWeatherData(weatherCity, weatherApiKey, isDecrypted) {
  const [weatherData, setWeatherData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isDecrypted) return;

    // Reset error/loading on dependency change
    setError(null);
    setLoading(!!weatherApiKey && !!weatherCity);

    let isSubscribed = true;
    let intervalId = null;

    const fetchWeather = async () => {
      if (!weatherApiKey || !weatherCity) {
        if (isSubscribed) {
          setWeatherData(null);
          setError('missing_token');
          setLoading(false);
        }
        return;
      }

      try {
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
            weatherCity
          )}&units=imperial&appid=${weatherApiKey}`
        );

        if (!isSubscribed) return;

        if (res.status === 401 || res.status === 403) {
          setError('unauthorized');
          setLoading(false);
          setWeatherData(null);
          if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
          }
          return;
        }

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
          setError(null);
        } else {
          console.error('Weather fetch failed:', res.status);
          setError('failed');
          setWeatherData(null);
        }
      } catch (err) {
        console.error('Weather API error:', err);
        if (isSubscribed) {
          setError('error');
          setWeatherData(null);
        }
      } finally {
        if (isSubscribed) {
          setLoading(false);
        }
      }
    };

    fetchWeather();

    if (weatherApiKey && weatherCity) {
      intervalId = setInterval(fetchWeather, 15 * 60 * 1000); // 15 mins
    }

    return () => {
      isSubscribed = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [weatherCity, weatherApiKey, isDecrypted]);

  return { weatherData, error, loading };
}
