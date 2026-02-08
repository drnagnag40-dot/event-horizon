import { useRef, useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MapPin, Users, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MOCK_EVENTS, DentalEvent, CATEGORY_COLORS } from '@/data/events';
import { getEventThumbnail } from '@/data/eventThumbnails';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_WIDTH = 260;
const ORB_SIZE = 18;
const TRACK_Y = 120;

interface TimelineEvent extends DentalEvent {
  startDay: number; // day-of-year offset
  endDay: number;
  monthIndex: number;
}

function dayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86400000);
}

export default function TimelineCalendar() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<DentalEvent | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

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

  // Scroll to current-ish month on mount
  useEffect(() => {
    const now = new Date();
    const monthIdx = now.getMonth();
    scrollRef.current?.scrollTo({ left: monthIdx * MONTH_WIDTH - 100, behavior: 'smooth' });
  }, []);

  const scroll = (dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * MONTH_WIDTH * 2, behavior: 'smooth' });
  };

  // Position an event within its month column
  const getEventX = (ev: TimelineEvent) => {
    const d = new Date(ev.date);
    const dayInMonth = d.getDate();
    const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    return ev.monthIndex * MONTH_WIDTH + (dayInMonth / daysInMonth) * (MONTH_WIDTH - 40) + 20;
  };

  const getEndX = (ev: TimelineEvent) => {
    if (!ev.endDate) return getEventX(ev);
    const d = new Date(ev.endDate);
    const dayInMonth = d.getDate();
    const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    return d.getMonth() * MONTH_WIDTH + (dayInMonth / daysInMonth) * (MONTH_WIDTH - 40) + 20;
  };

  // Stagger y positions to avoid overlap
  const yOffsets = useMemo(() => {
    const lanes: number[] = [];
    return events.map((ev, i) => {
      const x = getEventX(ev);
      let lane = 0;
      // Simple greedy lane assignment
      for (let l = 0; l < 4; l++) {
        if (!lanes[l] || lanes[l] < x - 30) {
          lane = l;
          lanes[l] = getEndX(ev) + 30;
          break;
        }
      }
      return lane;
    });
  }, [events]);

  const totalWidth = 12 * MONTH_WIDTH;

  return (
    <section className="py-20 px-6 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          className="flex items-center justify-between mb-8"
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

        {/* Timeline container */}
        <div
          ref={scrollRef}
          className="overflow-x-auto scrollbar-hide relative rounded-2xl glass"
          style={{ scrollBehavior: 'smooth' }}
        >
          <div className="relative" style={{ width: totalWidth, height: 300 }}>
            {/* Month columns */}
            {MONTHS.map((m, i) => (
              <div
                key={m}
                className="absolute top-0 h-full border-r border-border/20"
                style={{ left: i * MONTH_WIDTH, width: MONTH_WIDTH }}
              >
                <div className="sticky top-0 z-10 px-4 py-3">
                  <span className="text-xs font-display font-bold text-muted-foreground tracking-widest uppercase">
                    {m}
                  </span>
                  <span className="text-[10px] text-muted-foreground/50 ml-1">2026</span>
                </div>
              </div>
            ))}

            {/* Center track line */}
            <div
              className="absolute left-0 right-0 h-px"
              style={{
                top: TRACK_Y,
                background: 'linear-gradient(90deg, transparent, hsl(245 80% 67% / 0.3) 10%, hsl(245 80% 67% / 0.3) 90%, transparent)',
              }}
            />

            {/* Connecting lines for multi-day events */}
            <svg className="absolute inset-0 pointer-events-none" style={{ width: totalWidth, height: 300 }}>
              {events.map((ev, i) => {
                if (!ev.endDate) return null;
                const x1 = getEventX(ev);
                const x2 = getEndX(ev);
                const y = TRACK_Y + yOffsets[i] * 36;
                const color = CATEGORY_COLORS[ev.category];
                const isHovered = hoveredId === ev.id;
                return (
                  <g key={`line-${ev.id}`}>
                    {/* Glow line */}
                    <line
                      x1={x1}
                      y1={y}
                      x2={x2}
                      y2={y}
                      stroke={color}
                      strokeWidth={isHovered ? 4 : 2}
                      strokeLinecap="round"
                      opacity={isHovered ? 0.7 : 0.25}
                      style={{ transition: 'all 0.3s ease' }}
                    />
                    {/* Animated dash overlay */}
                    <line
                      x1={x1}
                      y1={y}
                      x2={x2}
                      y2={y}
                      stroke={color}
                      strokeWidth={1}
                      strokeDasharray="4 6"
                      opacity={0.5}
                      style={{ transition: 'all 0.3s ease' }}
                    >
                      <animate attributeName="stroke-dashoffset" from="0" to="-20" dur="2s" repeatCount="indefinite" />
                    </line>
                    {/* End cap orb */}
                    <circle cx={x2} cy={y} r={isHovered ? 6 : 4} fill={color} opacity={isHovered ? 0.8 : 0.4} style={{ transition: 'all 0.3s ease' }} />
                  </g>
                );
              })}
            </svg>

            {/* Event orbs */}
            {events.map((ev, i) => {
              const x = getEventX(ev);
              const y = TRACK_Y + yOffsets[i] * 36;
              const color = CATEGORY_COLORS[ev.category];
              const isHovered = hoveredId === ev.id;

              return (
                <motion.div
                  key={ev.id}
                  className="absolute cursor-pointer"
                  style={{
                    left: x - ORB_SIZE / 2,
                    top: y - ORB_SIZE / 2,
                    width: ORB_SIZE,
                    height: ORB_SIZE,
                  }}
                  initial={{ scale: 0, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, type: 'spring', stiffness: 400, damping: 20 }}
                  onMouseEnter={() => setHoveredId(ev.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setSelected(ev)}
                >
                  {/* Outer glow */}
                  <div
                    className="absolute inset-[-8px] rounded-full transition-all duration-300"
                    style={{
                      background: `radial-gradient(circle, ${color}${isHovered ? '50' : '15'} 0%, transparent 70%)`,
                      transform: isHovered ? 'scale(2.5)' : 'scale(1)',
                    }}
                  />
                  {/* Pulse ring */}
                  <div
                    className="absolute inset-[-4px] rounded-full animate-ping"
                    style={{
                      background: color,
                      opacity: 0.15,
                      animationDuration: '2.5s',
                    }}
                  />
                  {/* Core orb */}
                  <div
                    className="absolute inset-0 rounded-full transition-transform duration-200"
                    style={{
                      background: `radial-gradient(circle at 35% 35%, ${color}, ${color}99)`,
                      boxShadow: `0 0 ${isHovered ? 16 : 6}px ${color}80`,
                      transform: isHovered ? 'scale(1.5)' : 'scale(1)',
                    }}
                  />

                  {/* Hover tooltip */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        className="absolute z-30 glass-heavy rounded-xl overflow-hidden whitespace-nowrap pointer-events-none"
                        style={{ bottom: '100%', left: '50%', marginBottom: 12, width: 180 }}
                        initial={{ opacity: 0, y: 8, x: '-50%' }}
                        animate={{ opacity: 1, y: 0, x: '-50%' }}
                        exit={{ opacity: 0, y: 8, x: '-50%' }}
                      >
                        <div className="w-full h-20 relative">
                          <img src={getEventThumbnail(ev.id)} alt={ev.title} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                        </div>
                        <div className="p-2.5">
                          <p className="text-xs font-display font-bold text-foreground truncate">{ev.title}</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            {new Date(ev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            {ev.endDate && ` – ${new Date(ev.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                          </p>
                          <div className="flex items-center gap-1 mt-1">
                            <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
                            <span className="text-[10px]" style={{ color }}>{ev.category}</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 mt-6 justify-center">
          {Object.entries(CATEGORY_COLORS).slice(0, 6).map(([cat, color]) => (
            <div key={cat} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}60` }} />
              <span className="text-[10px] text-muted-foreground">{cat}</span>
            </div>
          ))}
        </div>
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
              <div className="h-36 relative overflow-hidden">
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
                <div className="absolute bottom-4 left-5">
                  <span
                    className="text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full backdrop-blur-sm"
                    style={{ background: `${CATEGORY_COLORS[selected.category]}30`, color: CATEGORY_COLORS[selected.category] }}
                  >
                    {selected.category}
                  </span>
                </div>
              </div>

              <div className="p-6">
                <h3 className="font-display text-xl font-bold text-foreground mb-2">{selected.title}</h3>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{selected.description}</p>

                <div className="space-y-2 mb-5">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4 text-primary" />
                    {new Date(selected.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                    {selected.endDate && ` – ${new Date(selected.endDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 text-primary" />
                    {selected.location}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="w-4 h-4 text-primary" />
                    {selected.attendees.toLocaleString()} / {selected.maxAttendees.toLocaleString()} attending
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-5">
                  {selected.tags.map((tag) => (
                    <span key={tag} className="text-[10px] px-2.5 py-1 rounded-full bg-muted text-muted-foreground">{tag}</span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <span className="font-display text-lg font-bold text-foreground">{selected.price}</span>
                  <button
                    className="px-5 py-2.5 rounded-full text-sm font-semibold text-primary-foreground transition-all"
                    style={{
                      background: `linear-gradient(135deg, ${CATEGORY_COLORS[selected.category]}, ${CATEGORY_COLORS[selected.category]}cc)`,
                      boxShadow: `0 8px 24px ${CATEGORY_COLORS[selected.category]}40`,
                    }}
                  >
                    Register Now
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
