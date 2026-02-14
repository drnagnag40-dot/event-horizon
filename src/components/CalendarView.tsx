import { useState, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, MapPin, ArrowRight, CalendarDays } from 'lucide-react';
import { MOCK_EVENTS, DentalEvent, CATEGORY_COLORS } from '@/data/events';
import { getEventThumbnail } from '@/data/eventThumbnails';

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const DAYS_SHORT = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number) {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1; // Monday-based
}

function isSameDay(d1: Date, d2: Date) {
  return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
}

function isDateInRange(date: Date, start: Date, end: Date) {
  const d = date.getTime();
  return d >= start.setHours(0,0,0,0) && d <= end.setHours(23,59,59,999);
}

export default function CalendarView({ onEventClick }: { onEventClick?: (event: DentalEvent) => void }) {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [direction, setDirection] = useState(0);

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfWeek(currentYear, currentMonth);

  // Map events to days of the current month
  const eventsByDay = useMemo(() => {
    const map = new Map<number, DentalEvent[]>();
    MOCK_EVENTS.forEach((ev) => {
      const start = new Date(ev.date);
      const end = ev.endDate ? new Date(ev.endDate) : start;
      for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(currentYear, currentMonth, d);
        if (isDateInRange(new Date(date), new Date(start), new Date(end))) {
          const arr = map.get(d) || [];
          arr.push(ev);
          map.set(d, arr);
        }
      }
    });
    return map;
  }, [currentMonth, currentYear, daysInMonth]);

  // Upcoming events for the selected date or the month
  const upcomingEvents = useMemo(() => {
    if (selectedDate) {
      return MOCK_EVENTS.filter((ev) => {
        const start = new Date(ev.date);
        const end = ev.endDate ? new Date(ev.endDate) : start;
        return isDateInRange(new Date(selectedDate), new Date(start), new Date(end));
      });
    }
    return MOCK_EVENTS.filter((ev) => {
      const d = new Date(ev.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(0, 4);
  }, [selectedDate, currentMonth, currentYear]);

  const navigate = useCallback((dir: number) => {
    setDirection(dir);
    setSelectedDate(null);
    if (dir === 1) {
      if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear((y) => y + 1); }
      else setCurrentMonth((m) => m + 1);
    } else {
      if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear((y) => y - 1); }
      else setCurrentMonth((m) => m - 1);
    }
  }, [currentMonth]);

  // Swipe gesture support
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const SWIPE_THRESHOLD = 50;

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    // Only swipe if horizontal movement is dominant
    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy) * 1.5) {
      navigate(dx < 0 ? 1 : -1);
    }
    touchStart.current = null;
  }, [navigate]);

  const isToday = (day: number) => isSameDay(new Date(currentYear, currentMonth, day), today);
  const isSelected = (day: number) => selectedDate && isSameDay(new Date(currentYear, currentMonth, day), selectedDate);

  // Build grid cells
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <section className="py-10 md:py-16 px-4 md:px-6 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          className="mb-6 md:mb-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="text-[10px] tracking-[0.3em] uppercase text-primary mb-2">Schedule</p>
          <h2 className="font-display text-2xl md:text-3xl lg:text-4xl font-bold gradient-text">
            Event Calendar
          </h2>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          {/* Calendar Grid */}
          <div className="rounded-2xl border border-glass-border/40 backdrop-blur-xl p-4 md:p-6 lg:p-8"
            style={{ background: 'hsl(var(--glass) / 0.6)' }}
          >
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-4 md:mb-8">
              <div>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.h3
                    key={`${currentMonth}-${currentYear}`}
                    className="font-display text-xl md:text-2xl lg:text-3xl font-bold text-foreground"
                    initial={{ opacity: 0, x: direction * 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -20 }}
                    transition={{ duration: 0.25 }}
                  >
                    <span className="hidden sm:inline">{MONTH_NAMES[currentMonth]}</span>
                    <span className="sm:hidden">{MONTH_NAMES[currentMonth].slice(0, 3)}</span>
                    <span className="text-muted-foreground ml-2 text-sm md:text-lg font-normal">{currentYear}</span>
                  </motion.h3>
                </AnimatePresence>
              </div>
              <div className="flex gap-1.5 md:gap-2">
                <button
                  onClick={() => navigate(-1)}
                  className="glass p-1.5 md:p-2 rounded-full hover:bg-muted/30 transition-colors border border-glass-border/30"
                >
                  <ChevronLeft className="w-3.5 h-3.5 md:w-4 md:h-4 text-foreground" />
                </button>
                <button
                  onClick={() => { setCurrentMonth(today.getMonth()); setCurrentYear(today.getFullYear()); setSelectedDate(null); setDirection(0); }}
                  className="glass px-2 md:px-3 py-1 md:py-1.5 rounded-full text-[9px] md:text-[10px] font-bold tracking-widest uppercase text-primary hover:bg-primary/10 transition-colors border border-glass-border/30"
                >
                  Today
                </button>
                <button
                  onClick={() => navigate(1)}
                  className="glass p-1.5 md:p-2 rounded-full hover:bg-muted/30 transition-colors border border-glass-border/30"
                >
                  <ChevronRight className="w-3.5 h-3.5 md:w-4 md:h-4 text-foreground" />
                </button>
              </div>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 mb-2 md:mb-3">
              {DAYS.map((d, i) => (
                <div key={d} className="text-center text-[9px] md:text-[10px] font-bold tracking-widest text-muted-foreground uppercase py-1 md:py-2">
                  <span className="hidden sm:inline">{d}</span>
                  <span className="sm:hidden">{DAYS_SHORT[i]}</span>
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${currentMonth}-${currentYear}`}
                className="grid grid-cols-7 gap-1 touch-pan-y"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                initial={{ opacity: 0, x: direction * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -40 }}
                transition={{ duration: 0.3 }}
              >
                {cells.map((day, i) => {
                  if (day === null) return <div key={`empty-${i}`} className="aspect-square" />;

                  const dayEvents = eventsByDay.get(day);
                  const hasEvents = !!dayEvents && dayEvents.length > 0;
                  const todayClass = isToday(day);
                  const selectedClass = isSelected(day);

                  return (
                    <div key={day} className="relative group/tip">
                      <button
                        onClick={() => setSelectedDate(new Date(currentYear, currentMonth, day))}
                        className={`
                          w-full aspect-square rounded-lg md:rounded-xl flex flex-col items-center justify-center relative transition-all duration-200 group overflow-hidden
                          ${selectedClass
                            ? 'shadow-lg shadow-primary/30 ring-2 ring-primary'
                            : todayClass
                              ? 'ring-2 ring-primary/40'
                              : 'hover:bg-muted/40'
                          }
                        `}
                      >
                        {/* Thumbnail background for event days */}
                        {hasEvents && (
                          <>
                            <img
                              src={getEventThumbnail(dayEvents[0].id)}
                              alt=""
                              className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-60 transition-opacity duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/50 to-background/30" />
                            <div
                              className="absolute bottom-0 left-0 right-0 h-0.5"
                              style={{ background: CATEGORY_COLORS[dayEvents[0].category] }}
                            />
                          </>
                        )}

                        <span className={`relative z-10 text-xs md:text-sm font-body font-semibold ${
                          selectedClass ? 'text-primary-foreground' : 
                          hasEvents ? 'text-foreground' :
                          todayClass ? 'text-accent-foreground' : 'text-muted-foreground'
                        }`}>
                          {day}
                        </span>

                        {hasEvents && (
                          <div className="relative z-10 flex gap-0.5 mt-0.5">
                            {dayEvents.slice(0, 2).map((ev, idx) => (
                              <div
                                key={idx}
                                className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full"
                                style={{
                                  background: selectedClass ? 'hsl(var(--primary-foreground))' : CATEGORY_COLORS[ev.category],
                                  boxShadow: selectedClass ? 'none' : `0 0 4px ${CATEGORY_COLORS[ev.category]}60`,
                                }}
                              />
                            ))}
                            {dayEvents.length > 2 && (
                              <span className={`text-[6px] md:text-[7px] font-bold ${selectedClass ? 'text-primary-foreground' : 'text-muted-foreground'}`}>
                                +{dayEvents.length - 2}
                              </span>
                            )}
                          </div>
                        )}
                      </button>

                      {/* Hover tooltip */}
                      {hasEvents && (
                        <div className="hidden md:block pointer-events-none absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 opacity-0 scale-95 group-hover/tip:opacity-100 group-hover/tip:scale-100 transition-all duration-200 origin-bottom">
                          <div className="rounded-xl overflow-hidden border border-glass-border/40 backdrop-blur-xl shadow-2xl"
                            style={{ background: 'hsl(var(--glass) / 0.85)' }}
                          >
                            <div className="relative h-24 overflow-hidden">
                              <img
                                src={getEventThumbnail(dayEvents[0].id)}
                                alt={dayEvents[0].title}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
                              <span
                                className="absolute top-2 left-2 text-[7px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded-full backdrop-blur-sm"
                                style={{ background: `${CATEGORY_COLORS[dayEvents[0].category]}30`, color: CATEGORY_COLORS[dayEvents[0].category], border: `1px solid ${CATEGORY_COLORS[dayEvents[0].category]}30` }}
                              >
                                {dayEvents[0].category}
                              </span>
                            </div>
                            <div className="p-3">
                              <h6 className="font-display text-xs font-bold text-foreground leading-tight line-clamp-2 mb-1">
                                {dayEvents[0].title}
                              </h6>
                              <div className="flex items-center gap-1 text-[9px] text-muted-foreground">
                                <MapPin className="w-2.5 h-2.5 flex-shrink-0" style={{ color: CATEGORY_COLORS[dayEvents[0].category] }} />
                                <span className="truncate">{dayEvents[0].city}, {dayEvents[0].country}</span>
                              </div>
                              {dayEvents.length > 1 && (
                                <p className="text-[8px] text-primary mt-1.5 font-bold tracking-wide">
                                  +{dayEvents.length - 1} more event{dayEvents.length > 2 ? 's' : ''}
                                </p>
                              )}
                            </div>
                          </div>
                          {/* Tooltip arrow */}
                          <div className="w-3 h-3 rotate-45 mx-auto -mt-1.5 border-r border-b border-glass-border/40"
                            style={{ background: 'hsl(var(--glass) / 0.85)' }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            {/* Category Legend */}
            <div className="flex flex-wrap gap-3 mt-6 pt-4 border-t border-glass-border/20">
              {Object.entries(CATEGORY_COLORS).slice(0, 6).map(([cat, color]) => (
                <div key={cat} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}60` }} />
                  <span className="text-[10px] text-muted-foreground">{cat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Events Sidebar */}
          <div className="rounded-2xl border border-glass-border/40 backdrop-blur-xl p-4 md:p-6"
            style={{ background: 'hsl(var(--glass) / 0.5)' }}
          >
            <div className="flex items-center gap-2 mb-4 md:mb-6">
              <CalendarDays className="w-4 h-4 text-primary" />
              <h4 className="font-display text-sm font-bold text-foreground tracking-wide uppercase">
                {selectedDate
                  ? selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
                  : 'Upcoming Events'
                }
              </h4>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={selectedDate?.toISOString() ?? 'default'}
                className="space-y-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {upcomingEvents.length === 0 ? (
                  <div className="text-center py-10">
                    <CalendarDays className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No events on this day</p>
                  </div>
                ) : (
                  upcomingEvents.map((ev, idx) => {
                    const color = CATEGORY_COLORS[ev.category];
                    return (
                      <motion.button
                        key={ev.id}
                        className="w-full text-left rounded-xl overflow-hidden border border-glass-border/30 backdrop-blur-md transition-all duration-200 hover:border-primary/30 group"
                        style={{ background: 'hsl(var(--glass) / 0.4)' }}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() => onEventClick?.(ev)}
                      >
                        {/* Thumbnail header */}
                        <div className="relative h-20 overflow-hidden">
                          <img
                            src={getEventThumbnail(ev.id)}
                            alt={ev.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                          {/* Category badge */}
                          <span
                            className="absolute top-2 left-2 text-[8px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded-full backdrop-blur-sm"
                            style={{ background: `${color}30`, color, border: `1px solid ${color}30` }}
                          >
                            {ev.category}
                          </span>
                          {/* Date badge */}
                          <div className="absolute bottom-2 right-2 glass rounded-md px-1.5 py-0.5 text-center backdrop-blur-sm">
                            <span className="text-[9px] font-bold text-foreground">
                              {new Date(ev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="p-3">
                          <h5 className="font-display text-xs font-bold text-foreground leading-tight line-clamp-1 mb-1 group-hover:text-primary transition-colors">
                            {ev.title}
                          </h5>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                              <MapPin className="w-3 h-3 flex-shrink-0" style={{ color }} />
                              <span className="truncate">{ev.city}, {ev.country}</span>
                            </div>
                            <ArrowRight className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                          </div>
                        </div>
                      </motion.button>
                    );
                  })
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
