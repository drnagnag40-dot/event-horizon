import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { useSearchHistory } from '@/hooks/useSearchHistory';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, MapPin, Search, Sparkles, Tag, Trash2, X } from 'lucide-react';
import { MOCK_EVENTS } from '@/data/events';

import type { DentalEvent } from '@/data/events';

interface ConferenceSearchBarProps {
  value: string;
  onChange: (value: string) => void;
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
  const { history, addEntry, removeEntry, clearHistory } = useSearchHistory();

  // Build autocomplete suggestions from categories + locations
  const autocompleSuggestions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q || q.length < 2) return [];

    const seen = new Set<string>();
    const suggestions: { label: string; type: 'category' | 'location' }[] = [];

    // Categories
    const categories = [...new Set(MOCK_EVENTS.map((e) => e.category))];
    for (const cat of categories) {
      if (cat.toLowerCase().includes(q) && !seen.has(cat.toLowerCase())) {
        seen.add(cat.toLowerCase());
        suggestions.push({ label: cat, type: 'category' });
      }
    }

    // Cities & countries
    const locations = [...new Set(MOCK_EVENTS.flatMap((e) => [e.city, e.country]))];
    for (const loc of locations) {
      if (loc.toLowerCase().includes(q) && !seen.has(loc.toLowerCase())) {
        seen.add(loc.toLowerCase());
        suggestions.push({ label: loc, type: 'location' });
      }
    }

    return suggestions.slice(0, 5);
  }, [value]);

  const topResults = useMemo(() => {
    if (!value.trim()) return [];
    return previewEvents.slice(0, 6);
  }, [previewEvents, value]);

  const showHistory = panelOpen && !value.trim() && history.length > 0;
  const showAutocomplete = panelOpen && value.trim() && autocompleSuggestions.length > 0;
  const showResults = panelOpen && value.trim();

  // Total navigable items for keyboard
  const totalAutocomplete = showAutocomplete ? autocompleSuggestions.length : 0;
  const navigableCount = showHistory ? history.length : totalAutocomplete + topResults.length;

  const handleClear = () => {
    onChange('');
    setPanelOpen(false);
  };

  const handleSelectHistory = (term: string) => {
    onChange(term);
    addEntry(term);
    setPanelOpen(true);
    setActiveIndex(-1);
  };

  const handleSubmitSearch = () => {
    if (value.trim()) {
      addEntry(value);
    }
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
          {/* Glass background */}
          <div className="absolute inset-0 bg-background/80 backdrop-blur-xl rounded-2xl border border-border/50 shadow-2xl" />

          {/* Search icon */}
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-foreground transition-colors">
            <Search className="w-5 h-5" />
          </div>

          {/* Input */}
          <input
            type="text"
            value={value}
            onChange={(e) => {
              const next = e.target.value;
              onChange(next);
              setPanelOpen(true);
              setActiveIndex(-1);
            }}
            onFocus={() => setPanelOpen(true)}
            onKeyDown={(e) => {
              if (!panelOpen || navigableCount === 0) return;

              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((prev) => (prev < navigableCount - 1 ? prev + 1 : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((prev) => (prev > 0 ? prev - 1 : navigableCount - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                if (showHistory && activeIndex >= 0) {
                  handleSelectHistory(history[activeIndex]);
                } else if (showAutocomplete && activeIndex >= 0 && activeIndex < totalAutocomplete) {
                  const suggestion = autocompleSuggestions[activeIndex];
                  onChange(suggestion.label);
                  addEntry(suggestion.label);
                  setPanelOpen(true);
                  setActiveIndex(-1);
                } else if (showResults && activeIndex >= 0) {
                  const resultIndex = activeIndex - totalAutocomplete;
                  if (resultIndex >= 0 && resultIndex < topResults.length) {
                    onEventClick?.(topResults[resultIndex]);
                    addEntry(value);
                    setPanelOpen(false);
                    setActiveIndex(-1);
                  }
                } else {
                  handleSubmitSearch();
                }
              } else if (e.key === 'Escape') {
                setPanelOpen(false);
                setActiveIndex(-1);
              }
            }}
            onBlur={() => {
              // Save search when user leaves the input
              if (value.trim()) addEntry(value);
            }}
            placeholder={isMobile ? 'Search conferences...' : 'Search conferences by name, location, specialty...'}
            className="relative w-full pl-12 pr-20 py-4 bg-transparent rounded-2xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all duration-200"
            aria-label="Search conferences"
            aria-activedescendant={activeIndex >= 0 ? `search-item-${activeIndex}` : undefined}
            autoComplete="off"
            role="combobox"
            aria-expanded={panelOpen && navigableCount > 0}
            aria-controls="search-panel"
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

          {/* Dropdown panel */}
          <AnimatePresence>
            {(showHistory || (showResults && true)) && (
              <motion.div
                className="absolute left-0 right-0 top-full mt-3"
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              >
                <div
                  id="search-panel"
                  className="bg-background/90 backdrop-blur-xl rounded-2xl border border-border/50 shadow-2xl overflow-hidden"
                >
                  {/* Recent search history */}
                  {showHistory && (
                    <div>
                      <div className="flex items-center justify-between px-4 pt-3 pb-1">
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Recent searches</span>
                        <button
                          type="button"
                          onClick={clearHistory}
                          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                        >
                          Clear all
                        </button>
                      </div>
                      <ul role="listbox">
                        {history.map((term, index) => (
                          <li key={term} id={`search-item-${index}`} role="option" aria-selected={index === activeIndex}>
                             <div
                               className={`group/item flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors ${
                                 index === activeIndex ? 'bg-muted/60' : 'hover:bg-muted/40'
                              }`}
                              onClick={() => handleSelectHistory(term)}
                              onMouseEnter={() => setActiveIndex(index)}
                            >
                              <Clock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                              <span className="text-sm text-foreground truncate flex-1">{term}</span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeEntry(term);
                                }}
                                className="p-1 text-muted-foreground hover:text-foreground transition-colors opacity-100 sm:opacity-0 sm:group-hover/item:opacity-100 sm:hover:!opacity-100"
                                aria-label={`Remove "${term}" from history`}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Autocomplete suggestions */}
                  {showAutocomplete && (
                    <div>
                      <div className="px-4 pt-3 pb-1">
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                          <Sparkles className="w-3 h-3" /> Suggestions
                        </span>
                      </div>
                      <ul role="listbox">
                        {autocompleSuggestions.map((suggestion, index) => (
                          <li key={`${suggestion.type}-${suggestion.label}`} id={`search-item-${index}`} role="option" aria-selected={index === activeIndex}>
                            <button
                              type="button"
                              className={`w-full text-left flex items-center gap-3 px-4 py-2.5 transition-colors ${
                                index === activeIndex ? 'bg-muted/60' : 'hover:bg-muted/40'
                              }`}
                              onClick={() => {
                                onChange(suggestion.label);
                                addEntry(suggestion.label);
                                setPanelOpen(true);
                                setActiveIndex(-1);
                              }}
                              onMouseEnter={() => setActiveIndex(index)}
                            >
                              {suggestion.type === 'category' ? (
                                <Tag className="w-3.5 h-3.5 text-primary shrink-0" />
                              ) : (
                                <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                              )}
                              <span className="text-sm text-foreground">{suggestion.label}</span>
                              <span className="ml-auto text-xs text-muted-foreground capitalize">{suggestion.type}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Separator between suggestions and results */}
                  {showAutocomplete && showResults && topResults.length > 0 && (
                    <div className="mx-4 border-t border-border/50" />
                  )}

                  {/* Live search results */}
                  {showResults && (
                    <>
                      {topResults.length > 0 ? (
                        <ul className="divide-y divide-border/50" role="listbox">
                          {topResults.map((event, index) => {
                            const itemIndex = totalAutocomplete + index;
                            return (
                              <li key={event.id} id={`search-item-${itemIndex}`} role="option" aria-selected={itemIndex === activeIndex}>
                                <button
                                  type="button"
                                  className={`w-full text-left px-4 py-3 transition-colors ${
                                    itemIndex === activeIndex ? 'bg-muted/60' : 'hover:bg-muted/40'
                                  }`}
                                  onClick={() => {
                                    onEventClick?.(event);
                                    addEntry(value);
                                    setPanelOpen(false);
                                    setActiveIndex(-1);
                                  }}
                                  onMouseEnter={() => setActiveIndex(itemIndex)}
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
                            );
                          })}
                        </ul>
                      ) : (
                        <div className="px-4 py-5 text-sm text-muted-foreground">No matches — try a broader keyword.</div>
                      )}
                    </>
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
