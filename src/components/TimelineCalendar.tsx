import { useRef, useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MapPin, Users, ChevronLeft, ChevronRight, X, Clock, ArrowRight } from 'lucide-react';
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
      onClick={onClick}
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
        className="w-[220px] rounded-xl overflow-hidden transition-all duration-300 border"
        style={{
          background: 'hsl(var(--card))',
          borderColor: hovered ? `${color}50` : 'hsl(var(--border))',
          boxShadow: hovered
            ? `0 12px 40px -8px ${color}30, 0 0 0 1px ${color}20`
            : '0 4px 20px -4px rgba(0,0,0,0.3)',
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
              className="text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full backdrop-blur-sm"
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
            <motion.span
              className="text-[10px] font-medium flex items-center gap-0.5"
              style={{ color }}
              animate={{ x: hovered ? 2 : 0 }}
            >
              Details <ArrowRight className="w-2.5 h-2.5" />
            </motion.span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function TimelineCalendar() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<DentalEvent | null>(null);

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
    scrollRef.current?.scrollBy({ left: dir * 500, behavior: 'smooth' });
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
    <section className="py-20 px-6 relative overflow-hidden">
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
          className="overflow-x-auto scrollbar-hide pb-4"
          style={{ scrollBehavior: 'smooth' }}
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
            {MONTHS.map((m, i) => (
              <div
                key={m}
                className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center"
                style={{ left: i * 280 }}
              >
                <div
                  className="w-3 h-3 rounded-full border-2 mb-1"
                  style={{
                    borderColor: 'hsl(var(--primary) / 0.4)',
                    background: eventsByMonth.has(i) ? 'hsl(var(--primary))' : 'transparent',
                  }}
                />
                <span className="text-[10px] font-display font-bold text-muted-foreground tracking-widest uppercase mt-4">
                  {m} <span className="text-muted-foreground/40">2026</span>
                </span>
              </div>
            ))}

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
                      onClick={() => setSelected(ev)}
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

      {/* Detail panel */}
      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-background/60 backdrop-blur-xl" onClick={() => setSelected(null)} />
            <motion.div
              className="relative glass-heavy rounded-2xl max-w-lg w-full overflow-hidden border border-primary/20 shadow-[0_30px_80px_-20px] shadow-primary/30"
              initial={{ scale: 0.85, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: 30 }}
              transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            >
              {/* Thumbnail banner */}
              <div className="h-40 relative overflow-hidden">
                <img
                  src={getEventThumbnail(selected.id)}
                  alt={selected.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
                <button
                  onClick={() => setSelected(null)}
                  className="absolute top-4 right-4 p-1.5 rounded-full bg-background/50 hover:bg-background/80 transition-colors backdrop-blur-sm"
                >
                  <X className="w-4 h-4 text-foreground" />
                </button>
                <div className="absolute bottom-4 left-5 flex items-center gap-2">
                  <span
                    className="text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full backdrop-blur-sm"
                    style={{ background: `${CATEGORY_COLORS[selected.category]}30`, color: CATEGORY_COLORS[selected.category] }}
                  >
                    {selected.category}
                  </span>
                  {selected.isFeatured && (
                    <span className="text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full bg-glow-gold/20 text-glow-gold border border-glow-gold/30 backdrop-blur-sm">
                      ⭐ Featured
                    </span>
                  )}
                </div>
              </div>

              <div className="p-6">
                <h3 className="font-display text-xl font-bold text-foreground mb-2">{selected.title}</h3>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{selected.description}</p>

                <div className="grid grid-cols-2 gap-3 mb-5">
                  {[
                    {
                      icon: <Calendar className="w-4 h-4" />,
                      label: 'Date',
                      value: `${new Date(selected.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}${selected.endDate ? ` – ${new Date(selected.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : ''}`,
                    },
                    { icon: <MapPin className="w-4 h-4" />, label: 'Location', value: `${selected.city}, ${selected.country}` },
                    { icon: <Users className="w-4 h-4" />, label: 'Capacity', value: `${Math.round((selected.attendees / selected.maxAttendees) * 100)}% filled` },
                    { icon: <Clock className="w-4 h-4" />, label: 'Venue', value: selected.location },
                  ].map((stat, i) => (
                    <div key={i} className="glass rounded-xl p-3 text-center">
                      <div className="flex justify-center mb-1" style={{ color: CATEGORY_COLORS[selected.category] }}>{stat.icon}</div>
                      <p className="text-[9px] text-muted-foreground tracking-wider uppercase">{stat.label}</p>
                      <p className="text-[11px] font-semibold text-foreground mt-0.5">{stat.value}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5 mb-5">
                  {selected.tags.map((tag) => (
                    <span key={tag} className="text-[10px] px-2.5 py-1 rounded-full bg-muted text-muted-foreground">{tag}</span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <span className="font-display text-lg font-bold text-foreground">{selected.price}</span>
                  <motion.button
                    className="px-5 py-2.5 rounded-full text-sm font-semibold text-primary-foreground transition-all"
                    style={{
                      background: `linear-gradient(135deg, ${CATEGORY_COLORS[selected.category]}, ${CATEGORY_COLORS[selected.category]}cc)`,
                      boxShadow: `0 8px 24px ${CATEGORY_COLORS[selected.category]}40`,
                    }}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    Register Now
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
