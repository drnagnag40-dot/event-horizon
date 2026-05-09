import { useState, useMemo, useRef, useCallback } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { MapPin, Calendar, Users, Heart, ExternalLink, ArrowUpDown, CalendarDays, DollarSign, TrendingUp, ChevronDown, Loader2 } from 'lucide-react';
import { DentalEvent, CATEGORY_COLORS } from '@/data/events';
import { getEventThumbnail } from '@/data/eventThumbnails';
import { useFavorites } from '@/hooks/useFavorites';
import { highlightText } from '@/lib/highlightText';

/** Shared Netflix-style hover expand wrapper */
function NetflixHoverWrapper({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative group/netflix h-full ${className}`}>
      <div className="transition-all duration-500 ease-out group-hover/netflix:scale-[1.05] group-hover/netflix:z-30 group-hover/netflix:shadow-[0_24px_80px_-12px_rgba(0,0,0,0.7)] relative z-10 h-full">
        {children}
      </div>
    </div>
  );
}

/** Animated thumbnail with Ken Burns + play indicator */
function AnimatedThumbnail({
  eventId,
  title,
  isFeatured,
  categoryColor,
  height = 'h-40',
  roundedTop = false,
}: {
  eventId: string;
  title: string;
  isFeatured?: boolean;
  categoryColor: string;
  height?: string;
  roundedTop?: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className={`${height} relative overflow-hidden ${roundedTop ? '-mx-6 -mt-6 mb-4' : 'rounded-xl mb-4'}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.img
        src={getEventThumbnail(eventId)}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover"
        animate={{
          scale: isHovered ? [1, 1.08, 1.15] : 1,
          filter: isHovered ? 'brightness(1.1)' : 'brightness(0.85)',
        }}
        transition={{
          scale: isHovered
            ? { duration: 8, ease: 'linear', repeat: Infinity, repeatType: 'reverse' }
            : { duration: 0.6, ease: 'easeOut' },
          filter: { duration: 0.4 },
        }}
        style={{ transformOrigin: isHovered ? 'center top' : 'center center' }}
      />

      {/* Cinematic gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent opacity-90" />
      
      {/* Animated shimmer sweep on hover */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ x: '-100%' }}
            animate={{ x: '200%' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
            style={{
              background: `linear-gradient(90deg, transparent, ${categoryColor}15, transparent)`,
              width: '50%',
            }}
          />
        )}
      </AnimatePresence>


      {isFeatured && (
        <span className="absolute top-3 left-3 text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full bg-glow-gold/20 text-glow-gold border border-glow-gold/30 backdrop-blur-sm z-10">
          Featured
        </span>
      )}
    </div>
  );
}

/** Expanded info bar that slides in on card hover */
function HoverExpandInfo({ event, categoryColor }: { event: DentalEvent; categoryColor: string }) {
  return (
    <motion.div
      className="absolute bottom-0 left-0 right-0 z-20 px-4 pb-3 pt-6 pointer-events-none"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    >
      <div className="flex items-center gap-2 flex-wrap">
        {event.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="text-[9px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-sm"
            style={{ background: `${categoryColor}30`, color: categoryColor }}
          >
            {tag}
          </span>
        ))}
        <span className="text-[10px] text-muted-foreground ml-auto">
          {event.attendees.toLocaleString()} attending
        </span>
      </div>
    </motion.div>
  );
}

function HolographicCard({ event, index, onClick, isSaved, onToggleSave, searchQuery }: { event: DentalEvent; index: number; onClick: () => void; isSaved: boolean; onToggleSave: () => void; searchQuery?: string }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), { stiffness: 200, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setHovered(false);
  };

  const categoryColor = CATEGORY_COLORS[event.category];

  return (
    <motion.div
      id={`event-${event.id}`}
      ref={cardRef}
      className="group relative cursor-pointer h-full"
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
    >
      <NetflixHoverWrapper>
        <div className="holo-border rounded-2xl overflow-hidden h-full">
          <div className="relative bg-card p-6 rounded-2xl h-full flex flex-col">
            {/* Frosted glass header strip */}
            <div className="absolute top-0 left-0 right-0 h-16 glass rounded-t-2xl pointer-events-none z-[1] border-0" style={{ borderRadius: 0, borderTopLeftRadius: '1rem', borderTopRightRadius: '1rem' }} />
            <div className="flex items-center justify-between mb-4 relative z-[2]">
              <span
                className="text-xs font-medium tracking-wider uppercase px-3 py-1 rounded-full backdrop-blur-md"
                style={{ background: `${categoryColor}20`, color: categoryColor, border: `1px solid ${categoryColor}40` }}
              >
                {event.category}
              </span>
              <button onClick={(e) => { e.stopPropagation(); onToggleSave(); }} className="p-2 rounded-full glass hover:bg-muted/50 transition-colors">
                <Heart className={`w-4 h-4 transition-all ${isSaved ? 'fill-glow-accent text-glow-accent scale-110' : 'text-muted-foreground'}`} />
              </button>
            </div>

            <AnimatedThumbnail eventId={event.id} title={event.title} isFeatured={event.isFeatured} categoryColor={categoryColor} />

            <h3 className="font-display text-lg font-bold text-foreground mb-2 leading-tight">
              {searchQuery ? highlightText(event.title, searchQuery) : event.title}
            </h3>
            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
              {searchQuery ? highlightText(event.description, searchQuery) : event.description}
            </p>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                <span>{new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="w-3.5 h-3.5 text-glow-accent" />
                <span>{searchQuery ? highlightText(`${event.city}, ${event.country}`, searchQuery) : `${event.city}, ${event.country}`}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="w-3.5 h-3.5 text-glow-cyan" />
                <span>{event.attendees.toLocaleString()} attending</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-4 flex-1">
              {event.tags.slice(0, 3).map((tag) => (
                <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground h-fit">{tag}</span>
              ))}
            </div>

            <div className="flex items-center justify-between mt-5 pt-4 border-t border-border">
              <span className="font-display font-bold text-foreground">{event.price}</span>
              <button onClick={(e) => { e.stopPropagation(); onClick(); }} className="flex items-center gap-1.5 text-sm text-primary hover:text-glow-secondary transition-colors group/btn">
                <span>Details</span>
                <ExternalLink className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
              </button>
            </div>

            <AnimatePresence>
              {hovered && <HoverExpandInfo event={event} categoryColor={categoryColor} />}
            </AnimatePresence>
          </div>
        </div>
      </NetflixHoverWrapper>
    </motion.div>
  );
}

function LiquidCard({ event, index, onClick, isSaved, onToggleSave, searchQuery }: { event: DentalEvent; index: number; onClick: () => void; isSaved: boolean; onToggleSave: () => void; searchQuery?: string }) {
  const [hovered, setHovered] = useState(false);
  const categoryColor = CATEGORY_COLORS[event.category];

  return (
    <motion.div
      id={`event-${event.id}`}
      className="group relative cursor-pointer h-full"
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
    >
      <NetflixHoverWrapper>
        <div className="relative rounded-2xl overflow-hidden glass glass-card hover:border-primary/30 transition-all duration-500 h-full flex flex-col">
          <div className="absolute inset-0 overflow-hidden">
            <div
              className="absolute -top-1/2 -right-1/2 w-full h-full rounded-full animate-morph opacity-20 blur-3xl"
              style={{ background: `linear-gradient(135deg, ${categoryColor}, transparent)` }}
            />
          </div>

          <div className="relative p-6 flex flex-col flex-1">
            <AnimatedThumbnail eventId={event.id} title={event.title} categoryColor={categoryColor} height="h-36" roundedTop />

            <div className="flex items-center justify-between mb-4 relative">
              <span className="text-xs font-medium tracking-wider uppercase px-3 py-1 rounded-full backdrop-blur-md" style={{ background: `${categoryColor}20`, color: categoryColor }}>
                {event.category}
              </span>
              <button onClick={(e) => { e.stopPropagation(); onToggleSave(); }} className="p-2 rounded-full glass hover:bg-muted/50 transition-colors">
                <Heart className={`w-4 h-4 transition-all ${isSaved ? 'fill-glow-accent text-glow-accent' : 'text-muted-foreground'}`} />
              </button>
            </div>

            <h3 className="font-display text-lg font-bold text-foreground mb-2">
              {searchQuery ? highlightText(event.title, searchQuery) : event.title}
            </h3>
            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
              {searchQuery ? highlightText(event.description, searchQuery) : event.description}
            </p>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                <span>{new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="w-3.5 h-3.5 text-glow-accent" />
                <span>{searchQuery ? highlightText(`${event.city}, ${event.country}`, searchQuery) : `${event.city}, ${event.country}`}</span>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>{event.attendees.toLocaleString()} registered</span>
                <span>{Math.round((event.attendees / event.maxAttendees) * 100)}%</span>
              </div>
              <div className="h-1 rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${categoryColor}, ${categoryColor}80)` }}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(event.attendees / event.maxAttendees) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5, duration: 1, ease: 'easeOut' }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
              <span className="font-display font-bold text-foreground">{event.price}</span>
              <button onClick={(e) => { e.stopPropagation(); onClick(); }} className="text-sm text-primary hover:text-glow-secondary transition-colors">
                Learn more →
              </button>
            </div>

            <AnimatePresence>
              {hovered && <HoverExpandInfo event={event} categoryColor={categoryColor} />}
            </AnimatePresence>
          </div>
        </div>
      </NetflixHoverWrapper>
    </motion.div>
  );
}

function PortalCard({ event, index, onClick, isSaved, onToggleSave, searchQuery }: { event: DentalEvent; index: number; onClick: () => void; isSaved: boolean; onToggleSave: () => void; searchQuery?: string }) {
  const [hovered, setHovered] = useState(false);
  const categoryColor = CATEGORY_COLORS[event.category];

  return (
    <motion.div
      id={`event-${event.id}`}
      className="group relative cursor-pointer h-full"
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
    >
      <NetflixHoverWrapper>
        <div className="relative rounded-2xl overflow-hidden glass glass-card transition-all duration-500 h-full flex flex-col border border-glass-border/30">
          <div className="absolute top-4 right-4 w-24 h-24 rounded-full overflow-hidden opacity-60 group-hover/netflix:opacity-100 group-hover/netflix:scale-110 transition-all duration-500 z-20">
            <div className="w-full h-full animate-spin-slow" style={{ background: `conic-gradient(from 0deg, ${categoryColor}, transparent, ${categoryColor})` }} />
          </div>

          <div className="relative p-6 flex flex-col flex-1">
            <AnimatedThumbnail eventId={event.id} title={event.title} categoryColor={categoryColor} height="h-36" roundedTop />

            <span className="text-xs font-medium tracking-wider uppercase px-3 py-1 rounded-full mb-4 inline-block" style={{ background: `${categoryColor}20`, color: categoryColor }}>
              {event.category}
            </span>

            <h3 className="font-display text-lg font-bold text-foreground mb-2 pr-20">
              {searchQuery ? highlightText(event.title, searchQuery) : event.title}
            </h3>
            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
              {searchQuery ? highlightText(event.description, searchQuery) : event.description}
            </p>

            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-glow-accent" />
                {searchQuery ? highlightText(event.city, searchQuery) : event.city}
              </span>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-foreground">{event.price}</span>
                <button onClick={(e) => { e.stopPropagation(); onToggleSave(); }} className="p-1.5 rounded-full hover:bg-muted/50 transition-colors">
                  <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-glow-accent text-glow-accent' : 'text-muted-foreground'}`} />
                </button>
              </div>
              <button onClick={(e) => { e.stopPropagation(); onClick(); }} className="text-sm text-primary hover:text-glow-secondary transition-colors">
                Explore →
              </button>
            </div>

            <AnimatePresence>
              {hovered && <HoverExpandInfo event={event} categoryColor={categoryColor} />}
            </AnimatePresence>
          </div>
        </div>
      </NetflixHoverWrapper>
    </motion.div>
  );
}

type SortOption = 'date' | 'price' | 'popularity';

const SORT_OPTIONS: { value: SortOption; label: string; icon: React.ReactNode }[] = [
  { value: 'date', label: 'Date', icon: <CalendarDays className="w-3.5 h-3.5" /> },
  { value: 'price', label: 'Price', icon: <DollarSign className="w-3.5 h-3.5" /> },
  { value: 'popularity', label: 'Popularity', icon: <TrendingUp className="w-3.5 h-3.5" /> },
];

function parsePrice(price: string): number {
  return parseInt(price.replace(/[^0-9]/g, ''), 10) || 0;
}

export default function EventCards({ events, onEventClick, searchQuery }: { events: DentalEvent[]; onEventClick?: (event: DentalEvent) => void; searchQuery?: string }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [sortAsc, setSortAsc] = useState(true);

  const sortedEvents = useMemo(() => {
    const sorted = [...events].sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'price':
          return parsePrice(a.price) - parsePrice(b.price);
        case 'popularity':
          return b.attendees - a.attendees;
      }
    });
    return sortAsc ? sorted : sorted.reverse();
  }, [events, sortBy, sortAsc]);

  const INITIAL_COUNT = 9;
  const LOAD_MORE_COUNT = 6;
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const visibleEvents = useMemo(() => sortedEvents.slice(0, visibleCount), [sortedEvents, visibleCount]);
  const hasMore = visibleCount < sortedEvents.length;
  const remaining = sortedEvents.length - visibleCount;

  const handleLoadMore = useCallback(() => {
    setIsLoadingMore(true);
    // Brief delay for visual feedback
    setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + LOAD_MORE_COUNT, sortedEvents.length));
      setIsLoadingMore(false);
    }, 400);
  }, [sortedEvents.length]);

  // Reset visible count when sort changes
  const handleSort = (option: SortOption) => {
    if (sortBy === option) {
      setSortAsc((prev) => !prev);
    } else {
      setSortBy(option);
      setSortAsc(option === 'popularity' ? false : true);
    }
    setVisibleCount(INITIAL_COUNT);
  };

  const renderCard = (event: DentalEvent, i: number) => {
    const handleClick = () => onEventClick?.(event);
    const saved = isFavorite(event.id);
    const onToggle = () => toggleFavorite(event.id);
    const props = { event, index: i, onClick: handleClick, isSaved: saved, onToggleSave: onToggle, searchQuery };

    if (event.cardType === 'holographic') return <HolographicCard {...props} />;
    if (event.cardType === 'liquid') return <LiquidCard {...props} />;
    return <PortalCard {...props} />;
  };

  return (
    <section id="events-section" className="relative py-16 sm:py-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-6 sm:mb-10"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-muted-foreground mb-2 sm:mb-3">Curated Selection</p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold gradient-text">Upcoming Events</h2>
        </motion.div>

        {/* Sort controls */}
        <motion.div
          className="flex items-center justify-center gap-2 mb-8 sm:mb-12 glass rounded-full px-4 py-2 mx-auto w-fit"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <ArrowUpDown className="w-3.5 h-3.5 text-muted-foreground mr-1" />
          <span className="text-xs text-muted-foreground tracking-wider uppercase mr-2">Sort by</span>
          {SORT_OPTIONS.map((opt) => {
            const isActive = sortBy === opt.value;
            return (
              <motion.button
                key={opt.value}
                onClick={() => handleSort(opt.value)}
                className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-all duration-300"
                style={{
                  background: isActive ? 'hsl(var(--primary) / 0.15)' : 'hsl(var(--muted))',
                  color: isActive ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))',
                  border: `1px solid ${isActive ? 'hsl(var(--primary) / 0.3)' : 'transparent'}`,
                }}
                whileTap={{ scale: 0.95 }}
              >
                {opt.icon}
                {opt.label}
                {isActive && (
                  <motion.span
                    className="text-[10px] ml-0.5"
                    initial={{ rotate: 0 }}
                    animate={{ rotate: sortAsc ? 0 : 180 }}
                    transition={{ duration: 0.2 }}
                  >
                    ↑
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </motion.div>

        {/* Mobile: horizontal swipe cards */}
        <div className="md:hidden">
          <div className="flex gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-4 -mx-4 px-4">
            {sortedEvents.map((event, i) => (
              <div key={event.id} className="snap-center flex-shrink-0 w-[85vw] max-w-[340px] h-[420px] [&>*]:h-full [&>*>*]:h-full">
                {renderCard(event, i)}
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-muted-foreground mt-2">← Swipe to browse →</p>
        </div>

        {/* Desktop: Bento grid */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-fr">
          {visibleEvents.map((event, i) => {
            const isFeaturedLarge = event.isFeatured && i < 2;
            return (
              <motion.div
                key={event.id}
                className={`${isFeaturedLarge ? 'md:col-span-2 lg:col-span-1' : ''} [&>*]:h-full [&>*>*]:h-full`}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i >= visibleCount - LOAD_MORE_COUNT ? (i % LOAD_MORE_COUNT) * 0.08 : 0 }}
              >
                {renderCard(event, i)}
              </motion.div>
            );
          })}
        </div>

        {/* Load More button */}
        {hasMore && (
          <motion.div
            className="flex flex-col items-center mt-10 sm:mt-14 gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <p className="text-xs text-muted-foreground">
              Showing {visibleEvents.length} of {sortedEvents.length} events
            </p>
            <motion.button
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className="group flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium transition-all duration-300 border"
              style={{
                background: 'hsl(var(--muted) / 0.5)',
                borderColor: 'hsl(var(--border))',
                color: 'hsl(var(--foreground))',
              }}
              whileHover={{ scale: 1.03, boxShadow: '0 8px 30px -8px hsl(var(--primary) / 0.2)' }}
              whileTap={{ scale: 0.97 }}
            >
              {isLoadingMore ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ChevronDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
              )}
              {isLoadingMore ? 'Loading...' : `Load ${Math.min(remaining, LOAD_MORE_COUNT)} more`}
            </motion.button>
          </motion.div>
        )}

        {/* All loaded message */}
        {!hasMore && sortedEvents.length > INITIAL_COUNT && (
          <motion.p
            className="text-center text-xs text-muted-foreground mt-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            All {sortedEvents.length} events loaded
          </motion.p>
        )}
      </div>
    </section>
  );
}
