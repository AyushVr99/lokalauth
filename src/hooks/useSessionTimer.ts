import { useEffect, useRef, useState } from 'react';

function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds
    .toString()
    .padStart(2, '0')}`;
}

export function useSessionTimer() {
  const startTimeRef = useRef<number>(Date.now());
  const [formattedDuration, setFormattedDuration] = useState('00:00');

  useEffect(() => {
    const intervalId = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      setFormattedDuration(formatDuration(elapsed));
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  return {
    startTime: new Date(startTimeRef.current),
    formattedDuration,
  };
}
