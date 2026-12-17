import { useCallback, useEffect, useRef, useState } from 'react';

interface ApiState<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
  /** Ma'lumot oxirgi marta olingan vaqt (ms) — jonli sanash uchun */
  fetchedAt: number;
  reload: () => void;
}

/**
 * Ma'lumotni yuklaydi va `intervalMs` > 0 bo'lsa davriy yangilaydi.
 * Sahifa yashirin (boshqa tab) bo'lsa yangilash to'xtab turadi.
 * `key` o'zgarsa (masalan, boshqa bekat) holat noldan boshlanadi;
 * key = null bo'lsa hech narsa yuklanmaydi.
 */
export function useApi<T>(
  key: string | null,
  fetcher: (signal: AbortSignal) => Promise<T>,
  intervalMs = 0,
): ApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(key !== null);
  const [fetchedAt, setFetchedAt] = useState(0);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const loadRef = useRef<() => void>(() => {});

  useEffect(() => {
    setData(null);
    setError(null);
    setFetchedAt(0);
    if (key === null) {
      setLoading(false);
      return;
    }
    setLoading(true);

    let cancelled = false;
    let controller: AbortController | null = null;

    const load = async () => {
      controller?.abort();
      controller = new AbortController();
      try {
        const result = await fetcherRef.current(controller.signal);
        if (cancelled) return;
        setData(result);
        setFetchedAt(Date.now());
        setError(null);
      } catch (err) {
        if (cancelled || (err instanceof DOMException && err.name === 'AbortError')) return;
        setError(err instanceof Error ? err.message : 'Noma\'lum xato');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadRef.current = () => void load();

    void load();

    const timer =
      intervalMs > 0
        ? window.setInterval(() => {
            if (!document.hidden) void load();
          }, intervalMs)
        : undefined;

    const onVisible = () => {
      if (!document.hidden && intervalMs > 0) void load();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      cancelled = true;
      controller?.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [key, intervalMs]);

  const reload = useCallback(() => loadRef.current(), []);

  return { data, error, loading, fetchedAt, reload };
}
