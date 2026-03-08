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

  const toggleFavorite = useCallback((jobId: string, jobTitle?: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      const removing = next.has(jobId);
      if (removing) {
        next.delete(jobId);
      } else {
        next.add(jobId);
      }
      const label = jobTitle ? `"${jobTitle}"` : 'Job';
      toast({
        title: removing ? '💔 Removed from saved' : '❤️ Saved!',
        description: removing
          ? `${label} removed from your saved jobs.`
          : `${label} added to your saved jobs.`,
        duration: 2500,
      });
      return next;
    });
  }, []);

  const isFavorite = useCallback((jobId: string) => favorites.has(jobId), [favorites]);

  return { favorites, toggleFavorite, isFavorite, count: favorites.size };
}
