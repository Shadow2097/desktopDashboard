import { useState, useEffect, useCallback } from 'react';

export function usePomodoro() {
  const [pomoSeconds, setPomoSeconds] = useState(1500); // 25 minutes
  const [pomoActive, setPomoActive] = useState(false);

  useEffect(() => {
    let interval = null;
    if (pomoActive && pomoSeconds > 0) {
      interval = setInterval(() => {
        setPomoSeconds((prev) => prev - 1);
      }, 1000);
    } else if (pomoSeconds === 0) {
      setPomoActive(false);
    }
    return () => clearInterval(interval);
  }, [pomoActive, pomoSeconds]);

  const handlePomoStartStop = useCallback(() => {
    setPomoActive((prev) => !prev);
  }, []);

  const handlePomoReset = useCallback(() => {
    setPomoActive(false);
    setPomoSeconds(1500);
  }, []);

  return { pomoSeconds, pomoActive, handlePomoStartStop, handlePomoReset };
}
