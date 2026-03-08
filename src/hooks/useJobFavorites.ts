import { useState, useCallback, useEffect } from 'react';
import { toast } from '@/hooks/use-toast';

const STORAGE_KEY = 'dental-job-favorites';

export function useJobFavorites() {
  const [favorites, setFavorites] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...favorites]));
  }, [favorites]);

  const toggleFavorite = useCallback((jobId: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(jobId)) {
        next.delete(jobId);
      } else {
        next.add(jobId);
      }
      return next;
    });
  }, []);

  const isFavorite = useCallback((jobId: string) => favorites.has(jobId), [favorites]);

  return { favorites, toggleFavorite, isFavorite, count: favorites.size };
}
