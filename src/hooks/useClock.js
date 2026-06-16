import { useState, useEffect } from 'react';

export function useClock() {
  const [timeStr, setTimeStr] = useState('00:00');
  const [dateStr, setDateStr] = useState('Loading date...');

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

  return { timeStr, dateStr };
}
