import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import HeroSection from '@/components/HeroSection';
import EventCards from '@/components/EventCards';
import SearchFilter from '@/components/SearchFilter';
import Navbar from '@/components/Navbar';
import MapView from '@/components/MapView';
import TagBubbles from '@/components/TagBubbles';
import TimelineCalendar from '@/components/TimelineCalendar';
import EventDetailModal from '@/components/EventDetailModal';
import { MOCK_EVENTS, DentalEvent } from '@/data/events';

const Index = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchFiltered, setSearchFiltered] = useState<DentalEvent[]>(MOCK_EVENTS);
  const [detailEvent, setDetailEvent] = useState<DentalEvent | null>(null);

  const filteredEvents = selectedTags.length === 0
    ? searchFiltered
    : searchFiltered.filter((e) =>
        selectedTags.some((tag) =>
          e.category === tag || e.tags.some((t) => t.toLowerCase().includes(tag.toLowerCase()))
        )
      );

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      setSearchOpen(true);
    }
    if (e.key === 'Escape') {
      setSearchOpen(false);
      setMapOpen(false);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="min-h-screen bg-background relative">
      <Navbar onSearchClick={() => setSearchOpen(true)} onMapClick={() => setMapOpen(true)} />
      <HeroSection onSearchClick={() => setSearchOpen(true)} onMapClick={() => setMapOpen(true)} />
      <TagBubbles onTagSelect={setSelectedTags} />
      <EventCards events={filteredEvents} onEventClick={setDetailEvent} />
      <TimelineCalendar />

      <SearchFilter
        events={MOCK_EVENTS}
        onFilter={setSearchFiltered}
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
      />

      <AnimatePresence>
        {mapOpen && <MapView onClose={() => setMapOpen(false)} />}
      </AnimatePresence>

      <AnimatePresence>
        {detailEvent && <EventDetailModal event={detailEvent} onClose={() => setDetailEvent(null)} />}
      </AnimatePresence>

      <footer className="py-16 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-sm text-muted-foreground">
            © 2026 Smile Events. The future of dental event discovery.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
