import { useEffect, useState } from 'react';

/** Har `intervalMs` da yangilanadigan joriy vaqt — ETA ni soniyama-soniya sanash uchun */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(t);
  }, [intervalMs]);
  return now;
}
