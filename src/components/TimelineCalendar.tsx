import { useRef, useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MapPin, Users, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { MOCK_EVENTS, DentalEvent, CATEGORY_COLORS } from '@/data/events';
import { getEventThumbnail } from '@/data/eventThumbnails';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function dayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86400000);
}

interface TimelineEvent extends DentalEvent {
  startDay: number;
  endDay: number;
  monthIndex: number;
}

/** Compact event card for the timeline */
function TimelineCard({
  event,
  index,
  isAbove,
  onClick,
}: {
  event: TimelineEvent;
  index: number;
  isAbove: boolean;
  onClick: () => void;
}) {
  const color = CATEGORY_COLORS[event.category];
  const [hovered, setHovered] = useState(false);
  const capacityPercent = Math.round((event.attendees / event.maxAttendees) * 100);

  return (
    <motion.div
      className="relative cursor-pointer"
      initial={{ opacity: 0, y: isAbove ? -30 : 30, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Connector stem to the timeline track */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 w-px ${isAbove ? 'bottom-0 translate-y-full' : 'top-0 -translate-y-full'}`}
        style={{
          height: 24,
          background: `linear-gradient(${isAbove ? '180deg' : '0deg'}, ${color}60, transparent)`,
        }}
      />
      {/* Dot on the stem */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full ${isAbove ? '-bottom-[30px]' : '-top-[30px]'}`}
        style={{
          background: color,
          boxShadow: `0 0 8px ${color}80`,
        }}
      />

      {/* Card */}
      <div
        className="w-[220px] rounded-xl overflow-hidden transition-all duration-300 border backdrop-blur-xl"
        style={{
          background: hovered ? 'hsl(var(--glass) / 0.85)' : 'hsl(var(--glass) / 0.55)',
          borderColor: hovered ? `${color}50` : 'hsl(var(--glass-border) / 0.3)',
          boxShadow: hovered
            ? `0 12px 40px -8px ${color}30, 0 0 0 1px ${color}20, inset 0 1px 0 hsl(0 0% 100% / 0.08)`
            : '0 4px 20px -4px rgba(0,0,0,0.2), inset 0 1px 0 hsl(0 0% 100% / 0.04)',
          transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
        }}
      >
        {/* Thumbnail */}
        <div className="relative h-24 overflow-hidden">
          <motion.img
            src={getEventThumbnail(event.id)}
            alt={event.title}
            className="w-full h-full object-cover"
            animate={{ scale: hovered ? 1.08 : 1 }}
            transition={{ duration: 0.5 }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />

          {/* Category badge */}
          <div className="absolute top-2 left-2">
            <span
              className="text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full glass"
              style={{ background: `${color}30`, color, border: `1px solid ${color}30` }}
            >
              {event.category}
            </span>
          </div>

          {/* Date badge */}
          <div className="absolute bottom-2 right-2 glass rounded-lg px-2 py-1 text-center" style={{ minWidth: 44 }}>
            <p className="text-[10px] font-bold text-foreground leading-none">
              {new Date(event.date).toLocaleDateString('en-US', { day: 'numeric' })}
            </p>
            <p className="text-[8px] text-muted-foreground uppercase tracking-wider">
              {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="p-3">
          <h4 className="font-display text-xs font-bold text-foreground leading-tight line-clamp-2 mb-1.5">
            {event.title}
          </h4>

          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mb-2">
            <MapPin className="w-3 h-3 flex-shrink-0" style={{ color }} />
            <span className="truncate">{event.city}, {event.country}</span>
          </div>

          {/* Capacity bar */}
          <div className="mb-2">
            <div className="flex justify-between text-[9px] text-muted-foreground mb-0.5">
              <span>{event.attendees.toLocaleString()}</span>
              <span>{capacityPercent}%</span>
            </div>
            <div className="h-1 rounded-full bg-muted overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${color}, ${color}80)` }}
                initial={{ width: 0 }}
                whileInView={{ width: `${capacityPercent}%` }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 + index * 0.1, duration: 0.8, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-bold text-foreground">{event.price}</span>
            <button
              className="text-[10px] font-medium flex items-center gap-0.5 px-2 py-1 rounded-full hover:bg-muted/40 transition-colors"
              style={{ color }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => { e.stopPropagation(); onClick(); }}
            >
              Details <ArrowRight className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

const MONTH_WIDTH = 280;
const EXPANDED_CARD_WIDTH = 240;
const COMPACT_OVERLAP = 40; // visible pixels per stacked card

export default function TimelineCalendar({ onEventClick }: { onEventClick?: (event: DentalEvent) => void }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const wasDragged = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);
  const velocity = useRef(0);
  const lastX = useRef(0);
  const lastTime = useRef(0);
  const animFrame = useRef<number>(0);
  const [expandedMonth, setExpandedMonth] = useState<number | null>(null);
  const [hasExpandedOnce, setHasExpandedOnce] = useState(false);
  const isTouchDevice = useRef(false);

  // Swipe-up detection for mobile expand
  const touchStartY = useRef<number | null>(null);
  const touchStartMonth = useRef<number | null>(null);
  const SWIPE_UP_THRESHOLD = 40; // px upward to trigger expand

  const DRAG_THRESHOLD = 5;

  const handlePointerDown = (e: React.PointerEvent) => {
    // Let native touch scrolling handle mobile — only custom-drag on mouse
    if (e.pointerType === 'touch') {
      isTouchDevice.current = true;
      return;
    }
    isTouchDevice.current = false;
    const el = scrollRef.current;
    if (!el) return;
    if ((e.target as HTMLElement).closest('button')) return;
    isDragging.current = true;
    wasDragged.current = false;
    startX.current = e.clientX;
    scrollLeft.current = el.scrollLeft;
    lastX.current = e.clientX;
    lastTime.current = Date.now();
    velocity.current = 0;
    cancelAnimationFrame(animFrame.current);
    el.style.cursor = 'grabbing';
    el.style.scrollBehavior = 'auto';
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current || !scrollRef.current) return;
    const dx = e.clientX - startX.current;
    if (Math.abs(dx) > DRAG_THRESHOLD) {
      wasDragged.current = true;
    }
    scrollRef.current.scrollLeft = scrollLeft.current - dx;

    const now = Date.now();
    const dt = now - lastTime.current;
    if (dt > 0) {
      velocity.current = (e.clientX - lastX.current) / dt;
    }
    lastX.current = e.clientX;
    lastTime.current = now;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging.current || !scrollRef.current) return;
    isDragging.current = false;
    const el = scrollRef.current;
    el.style.cursor = 'grab';
    el.style.scrollBehavior = 'smooth';

    if (!wasDragged.current) return;

    // Momentum scroll then snap
    let v = velocity.current * 12;
    const decel = 0.93;
    const tick = () => {
      if (Math.abs(v) < 0.5 || !scrollRef.current) {
        snapToMonth();
        return;
      }
      scrollRef.current.scrollLeft -= v;
      v *= decel;
      animFrame.current = requestAnimationFrame(tick);
    };
    animFrame.current = requestAnimationFrame(tick);
  };

  const snapToMonth = () => {
    const el = scrollRef.current;
    if (!el) return;
    const nearest = Math.round(el.scrollLeft / MONTH_WIDTH) * MONTH_WIDTH;
    el.scrollTo({ left: nearest, behavior: 'smooth' });
  };

  const events: TimelineEvent[] = useMemo(() => {
    return MOCK_EVENTS.map((e) => {
      const start = new Date(e.date);
      const end = e.endDate ? new Date(e.endDate) : start;
      return {
        ...e,
        startDay: dayOfYear(start),
        endDay: dayOfYear(end),
        monthIndex: start.getMonth(),
      };
    }).sort((a, b) => a.startDay - b.startDay);
  }, []);

  useEffect(() => {
    const now = new Date();
    const monthIdx = now.getMonth();
    scrollRef.current?.scrollTo({ left: monthIdx * 280 - 100, behavior: 'smooth' });
  }, []);

  const scroll = (dir: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const target = Math.round(el.scrollLeft / MONTH_WIDTH + dir) * MONTH_WIDTH;
    el.scrollTo({ left: target, behavior: 'smooth' });
  };

  // Group events by month for the card layout
  const eventsByMonth = useMemo(() => {
    const map = new Map<number, TimelineEvent[]>();
    events.forEach((e) => {
      const arr = map.get(e.monthIndex) || [];
      arr.push(e);
      map.set(e.monthIndex, arr);
    });
    return map;
  }, [events]);

  // Click-outside handler to collapse expanded month
  useEffect(() => {
    if (expandedMonth === null) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      const target = (e instanceof TouchEvent ? e.touches[0]?.target : e.target) as HTMLElement;
      if (target?.closest('[data-month-group]')) return;
      setExpandedMonth(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [expandedMonth]);

  // Calculate total width dynamically based on expanded state
  const totalWidth = useMemo(() => {
    let w = 0;
    for (let i = 0; i < 12; i++) {
      const monthEvents = eventsByMonth.get(i);
      if (expandedMonth === i && monthEvents && monthEvents.length > 1) {
        w += Math.max(MONTH_WIDTH, monthEvents.length * EXPANDED_CARD_WIDTH + 60);
      } else {
        w += MONTH_WIDTH;
      }
    }
    return w;
  }, [expandedMonth, eventsByMonth]);

  // Calculate x offset for each month
  const monthOffsets = useMemo(() => {
    const offsets: number[] = [];
    let x = 0;
    for (let i = 0; i < 12; i++) {
      offsets.push(x);
      const monthEvents = eventsByMonth.get(i);
      if (expandedMonth === i && monthEvents && monthEvents.length > 1) {
        x += Math.max(MONTH_WIDTH, monthEvents.length * EXPANDED_CARD_WIDTH + 60);
      } else {
        x += MONTH_WIDTH;
      }
    }
    return offsets;
  }, [expandedMonth, eventsByMonth]);

  const handleMonthCardClick = (monthIndex: number) => {
    if (wasDragged.current) return;
    const next = expandedMonth === monthIndex ? null : monthIndex;
    setExpandedMonth(next);

    if (next !== null) {
      setHasExpandedOnce(true);
      // Wait for layout to update, then center the expanded month
      requestAnimationFrame(() => {
        const el = scrollRef.current;
        if (!el) return;
        // Recalculate offset for the target month after expansion
        let targetX = 0;
        let targetW = MONTH_WIDTH;
        for (let i = 0; i < 12; i++) {
          const mEvents = eventsByMonth.get(i);
          const w = (i === next && mEvents && mEvents.length > 1)
            ? Math.max(MONTH_WIDTH, mEvents.length * EXPANDED_CARD_WIDTH + 60)
            : MONTH_WIDTH;
          if (i === next) { targetW = w; break; }
          targetX += w;
        }
        const center = targetX + targetW / 2 - el.clientWidth / 2;
        el.scrollTo({ left: Math.max(0, center), behavior: 'smooth' });
      });
    }
  };

  return (
    <section id="timeline-section" className="py-20 px-6 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          className="flex items-center justify-between mb-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div>
            <p className="text-[10px] tracking-[0.3em] uppercase text-primary mb-2">Timeline</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold gradient-text">
              Event Calendar
            </h2>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => scroll(-1)}
              className="glass p-2.5 rounded-full hover:bg-muted/30 transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-foreground" />
            </button>
            <button
              onClick={() => scroll(1)}
              className="glass p-2.5 rounded-full hover:bg-muted/30 transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-foreground" />
            </button>
          </div>
        </motion.div>

        {/* Scrollable timeline */}
        <div
          ref={scrollRef}
          className="overflow-x-auto scrollbar-hide pb-4 select-none"
          style={{
            scrollBehavior: 'smooth',
            cursor: 'grab',
            touchAction: 'pan-x',
            WebkitOverflowScrolling: 'touch',
            scrollSnapType: 'x proximity',
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div className="relative" style={{ minWidth: totalWidth }}>
            {/* Central timeline track */}
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px]">
              <div
                className="w-full h-full"
                style={{
                  background: 'linear-gradient(90deg, transparent, hsl(var(--primary) / 0.3) 5%, hsl(var(--primary) / 0.3) 95%, transparent)',
                }}
              />
              <motion.div
                className="absolute top-0 h-full w-32"
                style={{
                  background: 'linear-gradient(90deg, transparent, hsl(var(--primary) / 0.6), transparent)',
                }}
                animate={{ left: ['0%', '100%'] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              />
            </div>

            {/* Month markers on the track */}
            {MONTHS.map((m, i) => {
              const isCurrent = i === new Date().getMonth();
              return (
                <div
                  key={m}
                  className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center"
                  style={{ left: monthOffsets[i] }}
                >
                  {isCurrent && (
                    <motion.div
                      className="absolute rounded-full"
                      style={{
                        width: 40,
                        height: 40,
                        background: 'hsl(var(--primary) / 0.15)',
                        boxShadow: '0 0 20px hsl(var(--primary) / 0.3), 0 0 40px hsl(var(--primary) / 0.1)',
                      }}
                      animate={{ scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  )}
                  <div
                    className={`rounded-full border-2 mb-1 ${isCurrent ? 'w-4 h-4' : 'w-3 h-3'}`}
                    style={{
                      borderColor: isCurrent ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.4)',
                      background: isCurrent
                        ? 'hsl(var(--primary))'
                        : eventsByMonth.has(i)
                          ? 'hsl(var(--primary))'
                          : 'transparent',
                      boxShadow: isCurrent ? '0 0 10px hsl(var(--primary) / 0.6)' : 'none',
                    }}
                  />
                  <span
                    className={`text-[10px] font-display font-bold tracking-widest uppercase mt-4 ${isCurrent ? 'text-primary' : 'text-muted-foreground'}`}
                  >
                    {m} <span className={isCurrent ? 'text-primary/60' : 'text-muted-foreground/40'}>2026</span>
                    {isCurrent && (
                      <span className="block text-[8px] text-primary/80 tracking-[0.2em] mt-0.5">NOW</span>
                    )}
                  </span>
                </div>
              );
            })}

            {/* Event cards — grouped by month */}
            {MONTHS.map((_, monthIdx) => {
              const monthEvents = eventsByMonth.get(monthIdx);
              if (!monthEvents || monthEvents.length === 0) return null;
              const isExpanded = expandedMonth === monthIdx;

              return (
                <div
                  key={monthIdx}
                  data-month-group
                  className="absolute"
                  style={{
                    left: monthOffsets[monthIdx] + 30,
                    top: 0,
                    bottom: 0,
                  }}
                  onTouchStart={(e) => {
                    if (monthEvents.length > 1) {
                      touchStartY.current = e.touches[0].clientY;
                      touchStartMonth.current = monthIdx;
                    }
                  }}
                  onTouchEnd={(e) => {
                    if (
                      touchStartY.current !== null &&
                      touchStartMonth.current === monthIdx &&
                      monthEvents.length > 1
                    ) {
                      const endY = e.changedTouches[0].clientY;
                      const deltaY = touchStartY.current - endY; // positive = swipe up
                      if (!isExpanded && deltaY > SWIPE_UP_THRESHOLD) {
                        handleMonthCardClick(monthIdx);
                      } else if (isExpanded && deltaY < -SWIPE_UP_THRESHOLD) {
                        setExpandedMonth(null);
                      }
                      touchStartY.current = null;
                      touchStartMonth.current = null;
                    }
                  }}
                >
                  {monthEvents.map((ev, cardIdx) => {
                    const globalIdx = events.indexOf(ev);
                    const isAbove = globalIdx % 2 === 0;
                    const catColor = CATEGORY_COLORS[ev.category] || 'hsl(var(--primary))';

                    // Compact: stack with small offset; Expanded: side by side
                    const xOffset = isExpanded
                      ? cardIdx * EXPANDED_CARD_WIDTH
                      : cardIdx * COMPACT_OVERLAP;

                    return (
                      <motion.div
                        key={ev.id}
                        className="flex-shrink-0"
                        layout
                        style={{
                          position: 'absolute',
                          [isAbove ? 'bottom' : 'top']: '50%',
                          [isAbove ? 'marginBottom' : 'marginTop']: 20,
                          zIndex: isExpanded ? 10 : monthEvents.length - cardIdx,
                          borderRadius: 12,
                        }}
                        animate={{
                          x: xOffset,
                          y: isExpanded ? 0 : (cardIdx > 0 ? cardIdx * 6 : 0),
                          scale: isExpanded ? 1 : (cardIdx > 0 ? 0.95 : 1),
                          opacity: isExpanded ? 1 : (cardIdx > 0 ? 0.65 + cardIdx * 0.05 : 1),
                          rotate: isExpanded ? 0 : (cardIdx > 0 ? (cardIdx % 2 === 0 ? -3.5 : 3.5) : 0),
                          boxShadow: isExpanded
                            ? `0 8px 32px -4px rgba(0,0,0,0.25), 0 2px 8px -2px rgba(0,0,0,0.15), 0 0 20px -4px ${catColor}40, 0 0 40px -8px ${catColor}25`
                            : '0 2px 8px -2px rgba(0,0,0,0.12), 0 1px 3px -1px rgba(0,0,0,0.08)',
                        }}
                        transition={{
                          type: 'spring',
                          stiffness: isExpanded ? 260 : 200,
                          damping: isExpanded ? 26 : 20,
                          delay: isExpanded ? cardIdx * 0.04 : (monthEvents.length - 1 - cardIdx) * 0.07,
                        }}
                        onClick={() => handleMonthCardClick(monthIdx)}
                      >
                        <div className="relative">
                          <TimelineCard
                            event={ev}
                            index={globalIdx}
                            isAbove={isAbove}
                            onClick={() => { if (!wasDragged.current) onEventClick?.(ev); }}
                          />
                          {/* Count badge on front card when stacked */}
                          {cardIdx === 0 && !isExpanded && monthEvents.length > 1 && (
                            <motion.div
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0, opacity: 0 }}
                              transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 0.15 }}
                              className="absolute -top-2 -right-2 z-50 flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-[11px] font-bold shadow-lg ring-2 ring-background animate-[pulse_2s_cubic-bezier(0.4,0,0.6,1)_infinite]"
                            >
                              {monthEvents.length}
                            </motion.div>
                          )}
                          {/* Click-to-expand hint */}
                          {cardIdx === 0 && !isExpanded && !hasExpandedOnce && monthEvents.length > 1 && (
                            <motion.div
                              initial={{ opacity: 0, y: 4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 4 }}
                              transition={{ delay: 0.3, duration: 0.3 }}
                              className="absolute -bottom-7 left-1/2 -translate-x-1/2 z-50 whitespace-nowrap pointer-events-none"
                            >
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted/80 text-muted-foreground text-[10px] font-medium backdrop-blur-sm shadow-sm">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
                                <span className="hidden sm:inline">Click to expand</span>
                                <span className="sm:hidden">Swipe up to expand</span>
                              </span>
                            </motion.div>
                          )}
                          {/* Swipe-down collapse hint on expanded groups */}
                          {cardIdx === 0 && isExpanded && monthEvents.length > 1 && (
                            <motion.div
                              initial={{ opacity: 0, y: -6 }}
                              animate={{ opacity: [0.5, 1, 0.5], y: [0, 4, 0] }}
                              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                              className="absolute -bottom-8 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
                            >
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted/80 text-muted-foreground text-[10px] font-medium backdrop-blur-sm shadow-sm">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                                <span className="hidden sm:inline">Click to collapse</span>
                                <span className="sm:hidden">Swipe down</span>
                              </span>
                            </motion.div>
                          )}

                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              );
            })}

            {/* Spacer for height */}
            <div style={{ height: 520 }} />
          </div>
        </div>

        {/* Legend */}
        <motion.div
          className="flex flex-wrap gap-4 mt-6 justify-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        >
          {Object.entries(CATEGORY_COLORS).slice(0, 6).map(([cat, color]) => (
            <div key={cat} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}60` }} />
              <span className="text-[10px] text-muted-foreground">{cat}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
