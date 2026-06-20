import { useState, useEffect, useCallback, useMemo, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/Navbar';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import SEO, { eventJsonLd, eventListJsonLd, faqJsonLd, breadcrumbJsonLd } from '@/components/SEO';
import { DENTAL_FAQS } from '@/components/FAQSection';
import TrackingPixels from '@/components/TrackingPixels';
import ConferenceSearchBar from '@/components/ConferenceSearchBar';
import { MOCK_EVENTS, DentalEvent } from '@/data/events';
import { useDiscoveredEvents } from '@/hooks/useDiscoveredContent';
import { SponsoredAd, DEFAULT_ADS } from '@/data/sponsoredAds';

// Fallback ad images (used when no custom image uploaded)
import adDentalEquipment from '@/assets/ads/ad-dental-equipment.jpg';
import adPartnership from '@/assets/ads/ad-partnership.jpg';
import adDentalImaging from '@/assets/ads/ad-dental-imaging.jpg';

// Lazy load heavy components
const HeroSection = lazy(() => import('@/components/HeroSection'));
const TagBubbles = lazy(() => import('@/components/TagBubbles'));
const EventCards = lazy(() => import('@/components/EventCards'));
const CalendarView = lazy(() => import('@/components/CalendarView'));
const TimelineCalendar = lazy(() => import('@/components/TimelineCalendar'));
const SearchFilter = lazy(() => import('@/components/SearchFilter'));
const MapView = lazy(() => import('@/components/MapView'));
const EventDetailModal = lazy(() => import('@/components/EventDetailModal'));
const EventMarquee = lazy(() => import('@/components/EventMarquee'));
const AdBanner = lazy(() => import('@/components/AdBanner'));
const RotatingAdSlot = lazy(() => import('@/components/RotatingAdSlot'));
const CinematicFooter = lazy(() => import('@/components/CinematicFooter'));
const ArticleSlider = lazy(() => import('@/components/ArticleSlider'));
const NewsletterModal = lazy(() => import('@/components/NewsletterModal'));
const NewsletterCTA = lazy(() => import('@/components/NewsletterCTA'));
const TrustedPartners = lazy(() => import('@/components/TrustedPartners'));
const FeaturedSpeakers = lazy(() => import('@/components/FeaturedSpeakers'));
const FeaturedJobs = lazy(() => import('@/components/FeaturedJobs'));
const InstallPromptBanner = lazy(() => import('@/components/InstallPromptBanner'));
const FAQSection = lazy(() => import('@/components/FAQSection'));

const sectionVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

const Index = () => {
  const [loading, setLoading] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const discovered = useDiscoveredEvents();
  const allEvents = useMemo(() => [...MOCK_EVENTS, ...discovered], [discovered]);
  const [searchFiltered, setSearchFiltered] = useState<DentalEvent[]>(MOCK_EVENTS);
  useEffect(() => { setSearchFiltered(allEvents); }, [allEvents]);
  const [detailEvent, setDetailEvent] = useState<DentalEvent | null>(null);
  const [newsletterOpen, setNewsletterOpen] = useState(false);

  // Load dynamic ads from localStorage (managed by admin dashboard)
  const FALLBACK_IMAGES: Record<string, string> = {
    'mid-feed-1': adDentalEquipment,
    'pre-timeline': adPartnership,
    'post-timeline': adDentalImaging,
  };

  const ads = useMemo(() => {
    try {
      const stored = localStorage.getItem('admin-ads');
      const all: SponsoredAd[] = stored ? JSON.parse(stored) : DEFAULT_ADS;
      return all.filter((a) => a.isActive);
    } catch {
      return DEFAULT_ADS;
    }
  }, []);

  const getAdsForSlot = (slotId: string) => ads.filter((a) => a.slotId === slotId);

  const filteredEvents = useMemo(() => {
    let events = searchFiltered;
    
    // Apply search query filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      events = events.filter((event) =>
        event.title.toLowerCase().includes(query) ||
        event.city.toLowerCase().includes(query) ||
        event.country.toLowerCase().includes(query) ||
        event.category.toLowerCase().includes(query) ||
        event.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    }
    
    // Apply tag filter
    if (selectedTags.length > 0) {
      events = events.filter((event) =>
        selectedTags.some((tag) =>
          event.category === tag || event.tags.some((t) => t.toLowerCase().includes(tag.toLowerCase()))
        )
      );
    }
    
    return events;
  }, [searchFiltered, searchQuery, selectedTags]);

  // Quick load — no artificial delay
  useEffect(() => {
    // Use requestIdleCallback or fallback to rAF for fastest paint
    const id = requestAnimationFrame(() => setLoading(false));
    return () => cancelAnimationFrame(id);
  }, []);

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
    <AnimatePresence mode="wait">
      {loading ? (
        <LoadingSkeleton key="skeleton" />
      ) : (
        <motion.div
          key="content"
          className="min-h-screen bg-background relative"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <TrackingPixels />
          <SEO
            title={detailEvent ? detailEvent.title : undefined}
            description={detailEvent ? detailEvent.description : 'Discover 500+ dental conferences, workshops, and summits worldwide. Compare events, browse speakers, and find dental jobs — all in one platform.'}
            canonical="https://eventadent.lovable.app/"
            jsonLd={detailEvent
              ? [eventJsonLd(detailEvent), breadcrumbJsonLd([{ name: 'Home', url: 'https://eventadent.lovable.app' }, { name: detailEvent.title, url: `https://eventadent.lovable.app/?event=${detailEvent.id}` }])]
              : [eventListJsonLd(allEvents), faqJsonLd(DENTAL_FAQS), breadcrumbJsonLd([{ name: 'Home', url: 'https://eventadent.lovable.app' }])]
            }
          />
          <Navbar onSearchClick={() => setSearchOpen(true)} onMapClick={() => setMapOpen(true)} onLogoClick={() => { setMapOpen(false); setDetailEvent(null); }} onGetStartedClick={() => setNewsletterOpen(true)} />

          <Suspense fallback={null}>
            <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <HeroSection onSearchClick={() => setSearchOpen(true)} onMapClick={() => setMapOpen(true)} />
            </motion.div>

            <ConferenceSearchBar 
              value={searchQuery}
              onChange={setSearchQuery}
              previewEvents={filteredEvents}
              resultCount={filteredEvents.length}
              totalCount={allEvents.length}
              onEventClick={setDetailEvent}
            />

            <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <TagBubbles onTagSelect={setSelectedTags} />
            </motion.div>

            <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <EventCards events={filteredEvents} onEventClick={setDetailEvent} searchQuery={searchQuery} />
            </motion.div>

            {/* Ad slot 1 — split layout between cards and marquee */}
            {(() => { const slotAds = getAdsForSlot('mid-feed-1'); return slotAds.length > 0 ? (
              <RotatingAdSlot ads={slotAds} fallbackImage={FALLBACK_IMAGES['mid-feed-1']} />
            ) : null; })()}

            <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <EventMarquee onEventClick={setDetailEvent} />
            </motion.div>

            {/* Ad slot 2 — slim banner between marquee and timeline */}
            {(() => { const slotAds = getAdsForSlot('pre-timeline'); return slotAds.length > 0 ? (
              <RotatingAdSlot ads={slotAds} fallbackImage={FALLBACK_IMAGES['pre-timeline']} />
            ) : null; })()}

            <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <NewsletterCTA />
            </motion.div>

            <motion.div id="calendar-section" variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <CalendarView onEventClick={setDetailEvent} />
            </motion.div>

            <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <TimelineCalendar onEventClick={setDetailEvent} />
            </motion.div>

            <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <TrustedPartners />
            </motion.div>

            <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <FeaturedSpeakers />
            </motion.div>

            <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <FeaturedJobs />
            </motion.div>

            {/* Ad slot 3 — showcase after timeline */}
            {(() => { const slotAds = getAdsForSlot('post-timeline'); return slotAds.length > 0 ? (
              <RotatingAdSlot ads={slotAds} fallbackImage={FALLBACK_IMAGES['post-timeline']} />
            ) : null; })()}

            <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <ArticleSlider />
            </motion.div>

            <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <FAQSection />
            </motion.div>

            <SearchFilter
              events={allEvents}
              onFilter={setSearchFiltered}
              isOpen={searchOpen}
              onClose={() => setSearchOpen(false)}
            />

            <AnimatePresence>
              {mapOpen && <MapView onClose={() => setMapOpen(false)} onEventClick={(event) => { setMapOpen(false); setDetailEvent(event); }} />}
            </AnimatePresence>

            <AnimatePresence>
              {detailEvent && <EventDetailModal event={detailEvent} onClose={() => setDetailEvent(null)} onBackToGlobe={() => { setDetailEvent(null); setMapOpen(true); }} />}
            </AnimatePresence>
            <NewsletterModal externalOpen={newsletterOpen} onExternalClose={() => setNewsletterOpen(false)} />
            <InstallPromptBanner />
          </Suspense>

            <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <CinematicFooter />
            </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Index;
