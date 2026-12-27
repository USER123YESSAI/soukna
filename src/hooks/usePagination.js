import { useState, useCallback } from 'react';

/**
 * Hook réutilisable pour centraliser l'état et les actions de pagination.
 * @param {number} initialPage - Page initiale (1 par défaut)
 */
export function usePagination(initialPage = 1) {
  const [page, setPageState] = useState(initialPage);

  const setPage = useCallback((nextPage) => {
    const parsed = Math.max(1, Number(nextPage) || 1);
    setPageState(parsed);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const resetPage = useCallback(() => {
    setPageState(1);
  }, []);

  return { page, setPage, resetPage };
}
