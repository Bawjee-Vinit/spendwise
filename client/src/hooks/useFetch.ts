import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../api/client';

type Params = Record<string, string | number | undefined>;

/**
 * Generic GET hook with loading/error state, request cancellation and refetch.
 * Pass `deps` to re-run the request when something outside the URL/params changes.
 */
export function useFetch<T>(url: string, params?: Params, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const paramsKey = JSON.stringify(params ?? {});

  const run = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get<T>(url, { params: JSON.parse(paramsKey), signal });
        if (signal?.aborted) return;
        setData(res.data);
        setLoading(false);
      } catch (e) {
        if (axios.isCancel(e) || signal?.aborted) return;
        setError(errorMessage(e));
        setLoading(false);
      }
    },
    [url, paramsKey]
  );

  useEffect(() => {
    const controller = new AbortController();
    run(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, ...deps]);

  const refetch = useCallback(() => run(), [run]);
  return { data, loading, error, refetch };
}
