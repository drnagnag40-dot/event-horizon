import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';

import type { DentalEvent } from '@/data/events';

interface ConferenceSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  /** Events currently visible in the feed (already filtered by tags/search). */
  previewEvents: DentalEvent[];
  resultCount: number;
  totalCount: number;
  onEventClick?: (event: DentalEvent) => void;
}

export default function ConferenceSearchBar({
  value,
  onChange,
  previewEvents,
  resultCount,
  totalCount,
  onEventClick,
}: ConferenceSearchBarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const isMobile = useIsMobile();

  const topResults = useMemo(() => {
    if (!value.trim()) return [];
    return previewEvents.slice(0, 6);
  }, [previewEvents, value]);

  const handleClear = () => {
    onChange('');
    setPanelOpen(false);
  };

  const scrollToEvent = (eventId: string) => {
    const el = document.getElementById(`event-${eventId}`);
    if (!el) return;

    const top = el.getBoundingClientRect().top + window.scrollY - 96; // offset for fixed navbar
    window.scrollTo({ top, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (!containerRef.current) return;
      if (containerRef.current.contains(e.target as Node)) return;
      setPanelOpen(false);
    };

    window.addEventListener('pointerdown', handlePointerDown);
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  return (
    <motion.div
      ref={containerRef}
      className="relative z-50 -mt-6 sm:-mt-10 lg:-mt-12 px-4 sm:px-6 lg:px-8 mb-10"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="max-w-2xl mx-auto">
        <div className="relative group">
          {/* Glass background with border */}
          <div className="absolute inset-0 bg-background/80 backdrop-blur-xl rounded-2xl border border-border/50 shadow-2xl" />

          {/* Search icon */}
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-foreground transition-colors">
            <Search className="w-5 h-5" />
          </div>

          {/* Input field */}
          <input
            type="text"
            value={value}
            onChange={(e) => {
              const next = e.target.value;
              onChange(next);
              setPanelOpen(Boolean(next.trim()));
              setActiveIndex(-1);
            }}
            onFocus={() => setPanelOpen(Boolean(value.trim()))}
            onKeyDown={(e) => {
              if (!panelOpen || topResults.length === 0) return;
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((prev) => (prev < topResults.length - 1 ? prev + 1 : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((prev) => (prev > 0 ? prev - 1 : topResults.length - 1));
              } else if (e.key === 'Enter' && activeIndex >= 0) {
                e.preventDefault();
                onEventClick?.(topResults[activeIndex]);
                setPanelOpen(false);
                setActiveIndex(-1);
              } else if (e.key === 'Escape') {
                setPanelOpen(false);
                setActiveIndex(-1);
              }
            }}
            placeholder={isMobile ? "Search conferences..." : "Search conferences by name, location, specialty..."}
            className="relative w-full pl-12 pr-20 py-4 bg-transparent rounded-2xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all duration-200"
            aria-label="Search conferences"
            aria-activedescendant={activeIndex >= 0 ? `search-result-${activeIndex}` : undefined}
            autoComplete="off"
            role="combobox"
            aria-expanded={panelOpen && topResults.length > 0}
            aria-controls="search-results-listbox"
          />

          {/* Clear button */}
          {value && (
            <motion.button
              onClick={handleClear}
              className="absolute right-12 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              aria-label="Clear search"
              type="button"
            >
              <X className="w-4 h-4" />
            </motion.button>
          )}

          {/* Results counter */}
          {value && (
            <motion.div
              className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {resultCount}/{totalCount}
            </motion.div>
          )}

          {/* Instant results panel */}
          <AnimatePresence>
            {panelOpen && value.trim() && (
              <motion.div
                className="absolute left-0 right-0 top-full mt-3"
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              >
                <div className="bg-background/90 backdrop-blur-xl rounded-2xl border border-border/50 shadow-2xl overflow-hidden">
                  {topResults.length > 0 ? (
                    <ul className="divide-y divide-border/50" id="search-results-listbox" role="listbox">
                      {topResults.map((event, index) => (
                        <li key={event.id} id={`search-result-${index}`} role="option" aria-selected={index === activeIndex}>
                          <button
                            type="button"
                            className={`w-full text-left px-4 py-3 transition-colors ${index === activeIndex ? 'bg-muted/60' : 'hover:bg-muted/40'}`}
                            onClick={() => {
                              onEventClick?.(event);
                              setPanelOpen(false);
                              setActiveIndex(-1);
                            }}
                            onMouseEnter={() => setActiveIndex(index)}
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="min-w-0">
                                <p className="font-medium text-foreground truncate">{event.title}</p>
                                <p className="text-sm text-muted-foreground truncate">
                                  {event.city}, {event.country} •{' '}
                                  {new Date(event.date).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                  })}
                                </p>
                              </div>
                              <span className="shrink-0 text-xs text-muted-foreground">{event.category}</span>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="px-4 py-5 text-sm text-muted-foreground">No matches — try a broader keyword.</div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Search hint when empty */}
        {!value && (
          <motion.p
            className="text-center text-sm text-muted-foreground mt-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Try searching for "orthodontics", "New York", or "implants"
          </motion.p>
        )}
      </div>
    </motion.div>
  );
}
