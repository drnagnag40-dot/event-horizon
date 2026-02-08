import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Sparkles } from 'lucide-react';
import { DentalEvent, EventCategory, CATEGORY_COLORS } from '@/data/events';
import { getEventThumbnail } from '@/data/eventThumbnails';

const ALL_CATEGORIES: EventCategory[] = [
  'Orthodontics', 'Implants', 'Cosmetic', 'Endodontics',
  'Pediatric', 'Surgery', 'Radiology', 'General',
];

interface SearchFilterProps {
  events: DentalEvent[];
  onFilter: (filtered: DentalEvent[]) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function SearchFilter({ events, onFilter, isOpen, onClose }: SearchFilterProps) {
  const [query, setQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<EventCategory[]>([]);

  const filtered = useMemo(() => {
    let result = events;
    if (query) {
      const q = query.toLowerCase();
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.city.toLowerCase().includes(q) ||
          e.country.toLowerCase().includes(q) ||
          e.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (selectedCategories.length > 0) {
      result = result.filter((e) => selectedCategories.includes(e.category));
    }
    return result;
  }, [events, query, selectedCategories]);

  const handleApply = () => {
    onFilter(filtered);
    onClose();
  };

  const toggleCategory = (cat: EventCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-background/80 backdrop-blur-xl"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Search panel */}
          <motion.div
            className="relative z-10 w-full max-w-2xl mx-6"
            initial={{ opacity: 0, y: -30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {/* Search input */}
            <div className="relative glass-heavy rounded-2xl overflow-hidden">
              <div className="flex items-center gap-3 px-6 py-5">
                <Search className="w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search events, cities, speakers..."
                  className="flex-1 bg-transparent border-none outline-none text-foreground text-lg placeholder:text-muted-foreground"
                  autoFocus
                />
                <span className="text-xs text-muted-foreground px-2 py-1 rounded-md bg-muted">ESC</span>
                <button onClick={onClose} className="p-1 hover:bg-muted/50 rounded-lg transition-colors">
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>

              {/* Category bubbles */}
              <div className="px-6 pb-5 border-t border-border pt-4">
                <p className="text-xs text-muted-foreground mb-3 tracking-widest uppercase flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3" /> Categories
                </p>
                <div className="flex flex-wrap gap-2">
                  {ALL_CATEGORIES.map((cat) => {
                    const isSelected = selectedCategories.includes(cat);
                    const color = CATEGORY_COLORS[cat];
                    return (
                      <motion.button
                        key={cat}
                        onClick={() => toggleCategory(cat)}
                        className="text-xs font-medium px-4 py-2 rounded-full transition-all duration-300"
                        style={{
                          background: isSelected ? `${color}30` : 'hsl(var(--muted))',
                          color: isSelected ? color : 'hsl(var(--muted-foreground))',
                          border: `1px solid ${isSelected ? `${color}50` : 'transparent'}`,
                          boxShadow: isSelected ? `0 0 20px ${color}20` : 'none',
                        }}
                        whileTap={{ scale: 0.95 }}
                        layout
                      >
                        {cat}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Results preview */}
              <div className="px-6 pb-5 border-t border-border pt-4">
                <p className="text-xs text-muted-foreground mb-2">
                  {filtered.length} event{filtered.length !== 1 ? 's' : ''} found
                </p>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {filtered.slice(0, 5).map((event, i) => (
                    <motion.div
                      key={event.id}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors cursor-pointer"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <div className="w-12 h-8 rounded-md overflow-hidden shrink-0 relative">
                        <img
                          src={getEventThumbnail(event.id)}
                          alt={event.title}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{event.title}</p>
                        <p className="text-xs text-muted-foreground">{event.city} · {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{event.price}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Apply */}
              <div className="px-6 pb-5 flex justify-end">
                <button
                  onClick={handleApply}
                  className="btn-magnetic text-primary-foreground px-6 py-2.5 rounded-full text-sm font-medium relative overflow-hidden"
                >
                  <span className="relative z-10">Show {filtered.length} results</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
