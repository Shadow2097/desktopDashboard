import { useState, useEffect } from 'react';

export function useWeatherData(weatherCity, weatherApiKey, isDecrypted) {
  const [weatherData, setWeatherData] = useState(null);

  useEffect(() => {
    if (!isDecrypted) return;
    const fetchWeather = async () => {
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
  }, [weatherCity, weatherApiKey, isDecrypted]);

  return weatherData;
}
