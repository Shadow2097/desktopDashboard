import { useState, useEffect } from 'react';

export function useSystemMetrics() {
  const [metrics, setMetrics] = useState({
    cpuLoad: 24,
    memUsedPercent: 62,
    memUsedGB: '9.9',
    memTotalGB: '16.0'
  });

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

  return metrics;
}
