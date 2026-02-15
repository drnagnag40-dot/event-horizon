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

  const DRAG_THRESHOLD = 5;

  const handlePointerDown = (e: React.PointerEvent) => {
    const el = scrollRef.current;
    if (!el) return;
    // Don't capture if the target is inside a card button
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

    if (!wasDragged.current) return; // Was a click, not a drag — skip momentum

    // Momentum scroll then snap
    let v = velocity.current * 15;
    const decel = 0.95;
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
          style={{ scrollBehavior: 'smooth', cursor: 'grab' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div className="relative" style={{ minWidth: 12 * 280 }}>
            {/* Central timeline track */}
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px]">
              <div
                className="w-full h-full"
                style={{
                  background: 'linear-gradient(90deg, transparent, hsl(var(--primary) / 0.3) 5%, hsl(var(--primary) / 0.3) 95%, transparent)',
                }}
              />
              {/* Animated pulse along the track */}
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
                  style={{ left: i * MONTH_WIDTH }}
                >
                  {/* Current month glow backdrop */}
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

            {/* Event cards — alternating above and below the track */}
            <div className="flex gap-6 px-10" style={{ paddingTop: 20, paddingBottom: 20 }}>
              {events.map((ev, i) => {
                const isAbove = i % 2 === 0;
                const xPos = ev.monthIndex * 280 + 40;

                return (
                  <div
                    key={ev.id}
                    className="flex-shrink-0"
                    style={{
                      position: 'absolute',
                      left: xPos + (eventsByMonth.get(ev.monthIndex)?.indexOf(ev) || 0) * 240,
                      [isAbove ? 'bottom' : 'top']: '50%',
                      [isAbove ? 'marginBottom' : 'marginTop']: 20,
                    }}
                  >
                    <TimelineCard
                      event={ev}
                      index={i}
                      isAbove={isAbove}
                      onClick={() => { if (!wasDragged.current) onEventClick?.(ev); }}
                    />
                  </div>
                );
              })}
            </div>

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
