import { useState, useEffect } from 'react';
import { mockSystemMetrics } from '../utils/mockData';

export function useSystemMetrics() {
  const [metrics, setMetrics] = useState(mockSystemMetrics);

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
