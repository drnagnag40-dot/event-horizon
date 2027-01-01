import { useRef, useState, useMemo } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  X, Calendar, CalendarPlus, MapPin, Users, Clock, CheckCircle2,
  ChevronLeft, ChevronRight, Ticket, Share2, Heart, Images, FileText, ArrowRight,
} from 'lucide-react';
import { DentalEvent, CATEGORY_COLORS, AgendaItem, DayAgenda } from '@/data/events';
import { getEventThumbnail } from '@/data/eventThumbnails';
import { BlogArticle, MOCK_ARTICLES } from '@/data/blogArticles';
import Lightbox from './Lightbox';
import Breadcrumbs from './Breadcrumbs';

function generateDefaultAgenda(event: DentalEvent): DayAgenda[] {
  const defaultItems: AgendaItem[] = [
    { id: 'g1', time: '09:00', title: 'Registration & Welcome Coffee', type: 'break' },
    { id: 'g2', time: '09:30', title: 'Opening Keynote', speaker: event.speakers[0]?.name, type: 'keynote' },
    { id: 'g3', time: '10:30', title: 'Latest Research Findings', speaker: event.speakers[1]?.name || 'Guest Speaker', type: 'talk' },
    { id: 'g4', time: '11:30', title: 'Networking Break', type: 'break' },
    { id: 'g5', time: '12:00', title: 'Hands-On Workshop', type: 'workshop' },
    { id: 'g6', time: '13:00', title: 'Lunch & Exhibition', type: 'break' },
    { id: 'g7', time: '14:00', title: 'Panel Discussion: Future Trends', type: 'talk' },
    { id: 'g8', time: '15:30', title: 'Live Demonstration', speaker: event.speakers[0]?.name, type: 'workshop' },
    { id: 'g9', time: '17:00', title: 'Closing Remarks & Networking', type: 'break' },
  ];
  return [{ dayLabel: 'Day 1', items: defaultItems }];
}

const TYPE_ICONS: Record<string, string> = {
  talk: '🎤',
  workshop: '🔬',
  break: '☕',
  keynote: '⭐',
};

/* ─── Speaker Carousel ─── */
function SpeakerCarousel({ event }: { event: DentalEvent }) {
  const [active, setActive] = useState(0);
  const color = CATEGORY_COLORS[event.category];

  // Extend speakers for demo purposes
  const speakers = [
    ...event.speakers,
    { id: 'extra1', name: 'Dr. Invited Speaker', title: 'International Faculty', avatar: '' },
    { id: 'extra2', name: 'Prof. Special Guest', title: 'Research Director', avatar: '' },
  ];

  const prev = () => setActive((a) => (a === 0 ? speakers.length - 1 : a - 1));
  const next = () => setActive((a) => (a === speakers.length - 1 ? 0 : a + 1));

  return (
    <div>
      <h4 className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-4">Speakers</h4>
      <div className="relative">
        <div className="flex gap-4 overflow-hidden">
          <AnimatePresence mode="popLayout">
            {speakers.map((s, i) => (
              <motion.div
                key={s.id}
                className="flex-shrink-0 w-full"
                initial={{ opacity: 0, rotateY: 90, x: 60 }}
                animate={{
                  opacity: i === active ? 1 : 0,
                  rotateY: i === active ? 0 : -90,
                  x: i === active ? 0 : -60,
                  position: i === active ? 'relative' as const : 'absolute' as const,
                }}
                exit={{ opacity: 0, rotateY: -90, x: -60 }}
                transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                style={{ transformStyle: 'preserve-3d', display: i === active ? 'block' : 'none' }}
              >
                <div className="glass rounded-xl p-5 flex items-center gap-4">
                  {/* Avatar */}
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${color}40, ${color}15)`,
                      border: `2px solid ${color}50`,
                      color,
                    }}
                  >
                    {s.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <p className="font-display font-bold text-foreground">{s.name}</p>
                    <p className="text-sm text-muted-foreground">{s.title}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="flex items-center justify-between mt-3">
          <div className="flex gap-1.5">
            {speakers.map((_, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className="w-2 h-2 rounded-full transition-all duration-300"
                style={{
                  background: i === active ? color : 'hsl(var(--muted))',
                  transform: i === active ? 'scale(1.3)' : 'scale(1)',
                  boxShadow: i === active ? `0 0 8px ${color}60` : 'none',
                }}
              />
            ))}
          </div>
          <div className="flex gap-1.5">
            <button onClick={prev} className="p-1.5 rounded-full glass hover:bg-muted/40 transition-colors">
              <ChevronLeft className="w-3.5 h-3.5 text-foreground" />
            </button>
            <button onClick={next} className="p-1.5 rounded-full glass hover:bg-muted/40 transition-colors">
              <ChevronRight className="w-3.5 h-3.5 text-foreground" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Agenda Timeline ─── */
function AgendaTimeline({ event }: { event: DentalEvent }) {
  const agendaDays = event.agenda && event.agenda.length > 0
    ? event.agenda
    : generateDefaultAgenda(event);
  const [activeDay, setActiveDay] = useState(0);
  const color = CATEGORY_COLORS[event.category];
  const currentDay = agendaDays[activeDay];

  return (
    <div>
      <h4 className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-4">Agenda</h4>

      {/* Day tabs */}
      {agendaDays.length > 1 && (
        <div className="flex gap-2 mb-4">
          {agendaDays.map((day, i) => (
            <button
              key={i}
              onClick={() => setActiveDay(i)}
              className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
              style={{
                background: i === activeDay ? `${color}25` : 'hsl(var(--muted) / 0.3)',
                color: i === activeDay ? color : 'hsl(var(--muted-foreground))',
                border: `1px solid ${i === activeDay ? `${color}40` : 'transparent'}`,
              }}
            >
              {day.dayLabel}
            </button>
          ))}
        </div>
      )}

      {currentDay && (
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-[18px] top-2 bottom-2 w-px" style={{ background: `${color}30` }} />

          <div className="space-y-1">
            {currentDay.items.map((item, i) => (
              <motion.div
                key={item.id}
                className="flex items-start gap-3 py-2.5 px-2 rounded-lg hover:bg-muted/20 transition-colors group"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.06 }}
              >
                {/* Timeline dot */}
                <div className="relative mt-0.5 flex-shrink-0">
                  <div
                    className="w-[10px] h-[10px] rounded-full border-2 group-hover:scale-125 transition-transform"
                    style={{
                      borderColor: item.type === 'keynote' ? color : `${color}60`,
                      background: item.type === 'keynote' ? color : 'transparent',
                    }}
                  />
                </div>
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-muted-foreground">{item.time}</span>
                    <span className="text-sm">{TYPE_ICONS[item.type]}</span>
                  </div>
                  <p className="text-sm font-medium text-foreground leading-snug">{item.title}</p>
                  {item.speaker && (
                    <p className="text-xs text-muted-foreground mt-0.5">{item.speaker}</p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Main Modal ─── */
export default function EventDetailModal({
  event,
  onClose,
  onBackToGlobe,
}: {
  event: DentalEvent;
  onClose: () => void;
  onBackToGlobe?: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const color = CATEGORY_COLORS[event.category];

  const relatedArticles = useMemo(() => {
    try {
      const stored = localStorage.getItem('admin-articles');
      const all: BlogArticle[] = stored ? JSON.parse(stored) : MOCK_ARTICLES;
      return all.filter((a) => a.isPublished && a.relatedEventIds?.includes(event.id));
    } catch {
      return MOCK_ARTICLES.filter((a) => a.isPublished && a.relatedEventIds?.includes(event.id));
    }
  }, [event.id]);

  const { scrollYProgress } = useScroll({ container: scrollRef });
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 1.15]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0.4]);
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, 60]);

  const daysUntilDeadline = Math.max(
    0,
    Math.ceil((new Date(event.registrationDeadline).getTime() - Date.now()) / 86400000)
  );
  const capacityPercent = Math.round((event.attendees / event.maxAttendees) * 100);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-stretch justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-background/70 backdrop-blur-2xl"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />

      {/* Modal panel — full width on mobile, side panel on desktop */}
      <motion.div
        className="relative w-full sm:max-w-2xl h-full bg-card/85 backdrop-blur-3xl sm:border-l border-glass-border/40 overflow-hidden flex flex-col"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 32 }}
      >
        {/* Scrollable content */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-hide">
          {/* Parallax hero */}
          <motion.div
            className="relative h-48 sm:h-64 overflow-hidden"
            style={{ scale: heroScale, opacity: heroOpacity, y: heroY }}
          >
            <img
              src={event.thumbnail || getEventThumbnail(event.id)}
              alt={event.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-card/30 via-transparent to-card/90" />
            {/* Gradient fade */}
            <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-card/95 to-transparent" />

            {/* Floating badges */}
            <motion.div
              className="absolute top-5 left-5"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <span
                className="text-[10px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-full backdrop-blur-sm"
                style={{ background: `${color}30`, color, border: `1px solid ${color}40` }}
              >
                {event.category}
              </span>
            </motion.div>

            {event.isFeatured && (
              <motion.div
                className="absolute top-5 right-16"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, type: 'spring' }}
              >
                <span className="text-[10px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-full bg-glow-gold/20 text-glow-gold border border-glow-gold/30 backdrop-blur-sm">
                  ⭐ Featured
                </span>
              </motion.div>
            )}
          </motion.div>

          {/* Close & Globe buttons */}
          <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
            {onBackToGlobe && (
              <motion.button
                onClick={onBackToGlobe}
                className="p-2 rounded-full glass hover:bg-muted/40 transition-colors flex items-center gap-1.5 px-3 text-xs text-muted-foreground hover:text-foreground"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 }}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Globe</span>
              </motion.button>
            )}
            <motion.button
              onClick={onClose}
              className="p-2 rounded-full glass hover:bg-muted/40 transition-colors"
              initial={{ opacity: 0, rotate: -90 }}
              animate={{ opacity: 1, rotate: 0 }}
              transition={{ delay: 0.3 }}
            >
              <X className="w-5 h-5 text-foreground" />
            </motion.button>
          </div>

          {/* Content */}
          <div className="px-4 sm:px-6 pb-8 -mt-8 relative z-10 space-y-5 sm:space-y-6">
            {/* Breadcrumb */}
            <Breadcrumbs
              items={[
                { label: 'Events', href: '/' },
                { label: event.category, href: `/?category=${event.category}` },
                { label: event.title },
              ]}
              className="pt-2"
            />

            {/* Title area */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground leading-tight mb-3">
                {event.title}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{event.description}</p>
            </motion.div>

            {/* Quick stats */}
            <motion.div
              className="grid grid-cols-2 sm:grid-cols-4 gap-3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {[
                {
                  icon: <Calendar className="w-4 h-4" />,
                  label: 'Date',
                  value: new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                    + (event.endDate ? ` – ${new Date(event.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : ''),
                },
                { icon: <MapPin className="w-4 h-4" />, label: 'Location', value: `${event.city}, ${event.country}` },
                { icon: <Users className="w-4 h-4" />, label: 'Capacity', value: `${capacityPercent}% filled` },
                { icon: <Clock className="w-4 h-4" />, label: 'Deadline', value: `${daysUntilDeadline} days left` },
              ].map((stat, i) => (
                <div key={i} className="glass-stat rounded-xl p-3 text-center refract-border">
                  <div className="flex justify-center mb-1.5" style={{ color }}>{stat.icon}</div>
                  <p className="text-[10px] text-muted-foreground tracking-wider uppercase">{stat.label}</p>
                  <p className="text-xs font-semibold text-foreground mt-0.5">{stat.value}</p>
                </div>
              ))}
            </motion.div>

            {/* Capacity bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
            >
              <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                <span>{event.attendees.toLocaleString()} registered</span>
                <span>{event.maxAttendees.toLocaleString()} max</span>
              </div>
              <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${color}, ${color}aa)` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${capacityPercent}%` }}
                  transition={{ delay: 0.5, duration: 1.2, ease: 'easeOut' }}
                />
              </div>
            </motion.div>

            {/* Speakers */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <SpeakerCarousel event={event} />
            </motion.div>

            {/* Agenda */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
            >
              <AgendaTimeline event={event} />
            </motion.div>

            {/* Gallery */}
            {event.gallery && event.gallery.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <h4 className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-3 flex items-center gap-2">
                  <Images className="w-3.5 h-3.5" /> Gallery
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {event.gallery.map((img, i) => (
                    <motion.div
                      key={i}
                      className="aspect-[4/3] rounded-xl overflow-hidden border border-border/30 cursor-pointer hover:border-primary/40 transition-colors"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.55 + i * 0.05 }}
                      whileHover={{ scale: 1.03 }}
                      onClick={() => setLightboxIndex(i)}
                    >
                      <img src={img} alt={`${event.title} gallery ${i + 1}`} className="w-full h-full object-cover" />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Tags */}
            <motion.div
              className="flex flex-wrap gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55 }}
            >
              {event.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-3 py-1.5 rounded-full bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-default"
                >
                  {tag}
                </span>
              ))}
            </motion.div>

            {/* Venue info */}
            <motion.div
              className="glass rounded-xl p-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
            >
              <h4 className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-2">Venue</h4>
              <p className="font-display font-semibold text-foreground">{event.location}</p>
              <p className="text-sm text-muted-foreground">{event.city}, {event.country}</p>
            </motion.div>

            {/* Related Articles */}
            {relatedArticles.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <h4 className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-3 flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5" /> Related Articles
                </h4>
                <div className="space-y-2">
                  {relatedArticles.map((article) => (
                    <a
                      key={article.id}
                      href={`/blog?article=${article.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        window.location.href = `/blog?article=${article.slug}`;
                      }}
                      className="flex items-center gap-3 p-3 rounded-xl bg-muted/20 border border-border/30 hover:border-primary/30 hover:bg-muted/40 transition-all group"
                    >
                      {article.coverImage && (
                        <img
                          src={article.coverImage}
                          alt={article.title}
                          className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
                          {article.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {article.author} · {article.readTimeMinutes} min read
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                    </a>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Sticky registration CTA */}
        <motion.div
          className="flex-shrink-0 border-t border-border px-4 sm:px-6 py-3 sm:py-4 glass-heavy"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, type: 'spring', stiffness: 300, damping: 25 }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex-shrink-0">
              <p className="font-display text-lg sm:text-xl font-bold text-foreground">{event.price}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground">
                {daysUntilDeadline > 0 ? `${daysUntilDeadline}d left` : 'Closed'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => setSaved(!saved)}
                className="p-2 sm:p-2.5 rounded-full glass hover:bg-muted/40 transition-colors"
              >
                <Heart className={`w-4 h-4 transition-all ${saved ? 'fill-glow-accent text-glow-accent' : 'text-muted-foreground'}`} />
              </button>
              <button
                onClick={() => {
                  const start = new Date(event.date);
                  const end = event.endDate ? new Date(event.endDate) : new Date(start.getTime() + 8 * 3600000);
                  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
                  const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${fmt(start)}/${fmt(end)}&location=${encodeURIComponent(event.location + ', ' + event.city + ', ' + event.country)}&details=${encodeURIComponent(event.description)}`;
                  window.open(url, '_blank');
                }}
                className="p-2 sm:p-2.5 rounded-full glass hover:bg-muted/40 transition-colors"
                title="Add to Google Calendar"
              >
                <CalendarPlus className="w-4 h-4 text-muted-foreground" />
              </button>
              <button className="hidden sm:flex p-2.5 rounded-full glass hover:bg-muted/40 transition-colors">
                <Share2 className="w-4 h-4 text-muted-foreground" />
              </button>
              <motion.a
                href={event.registrationUrl || `https://eventadent.lovable.app/register/${event.id}/${event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-bold text-secondary-foreground no-underline transition-shadow bg-secondary hover:bg-secondary/90"
                style={{
                  boxShadow: `0 8px 30px hsl(var(--secondary) / 0.4)`,
                }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <Ticket className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
                Register
              </motion.a>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && event.gallery && (
          <Lightbox
            images={event.gallery}
            initialIndex={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
            title={event.title}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
