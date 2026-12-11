import { useCallback, useEffect, useState } from 'react';

/** Page state for server-side pagination. `totalPages` comes from the API response. */
export function usePagination(totalPages: number, initialPage = 1) {
  const [page, setPage] = useState(initialPage);

  // If the last item on the last page is deleted, step back to a page that exists.
  useEffect(() => {
    if (page > totalPages) setPage(Math.max(1, totalPages));
  }, [page, totalPages]);

  const next = useCallback(() => setPage((p) => Math.min(p + 1, totalPages)), [totalPages]);
  const prev = useCallback(() => setPage((p) => Math.max(p - 1, 1)), []);
  const reset = useCallback(() => setPage(1), []);

  return { page, setPage, next, prev, reset, canPrev: page > 1, canNext: page < totalPages };
}
