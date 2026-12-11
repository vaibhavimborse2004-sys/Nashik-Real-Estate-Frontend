import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '@/api/client';

interface State<T> { data: T | null; loading: boolean; error: string | null }

/**
 * Runs `fetcher` on mount and whenever `deps` change. Stale/aborted requests are ignored.
 * `reload()` refetches without clearing existing data (no flicker).
 */
export function useApi<T>(fetcher: (signal: AbortSignal) => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<State<T>>({ data: null, loading: true, error: null });
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    fetcherRef.current(controller.signal)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((err) => {
        if ((err as Error).name === 'AbortError') return;
        setState((s) => ({ data: s.data, loading: false, error: getErrorMessage(err) }));
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const setData = useCallback((updater: (prev: T | null) => T | null) => setState((s) => ({ ...s, data: updater(s.data) })), []);
  return { ...state, reload, setData };
}
