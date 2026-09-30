import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Clock, MapPin, ExternalLink, Search, CalendarPlus, Rss, Copy, Check } from 'lucide-react';
import { MOCK_EVENTS, DentalEvent, CATEGORY_COLORS, EventCategory } from '@/data/events';
import { useDiscoveredEvents } from '@/hooks/useDiscoveredContent';
import { mergeWithoutRepeats } from '@/lib/eventDedup';
import { getEventThumbnail } from '@/data/eventThumbnails';
import SEO, { eventJsonLd, collectionPageJsonLd } from '@/components/SEO';
import Navbar from '@/components/Navbar';
import CinematicFooter from '@/components/CinematicFooter';
import Breadcrumbs from '@/components/Breadcrumbs';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** Public, no-auth feeds served by the event-feed backend function. */
const FEED_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/event-feed`;
const ICAL_FEED_URL = `${FEED_BASE}?format=ics`;
const RSS_FEED_URL = `${FEED_BASE}?format=rss`;
/** webcal:// makes calendar apps subscribe instead of downloading a one-off file. */
const WEBCAL_FEED_URL = ICAL_FEED_URL.replace(/^https?:\/\//, 'webcal://');

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function parseDate(value: string) {
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

function formatDayRange(event: DentalEvent) {
  const start = parseDate(event.date);
  if (!start) return '';
  const end = event.endDate ? parseDate(event.endDate) : null;
  const startLabel = start.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  if (!end || end.getTime() === start.getTime()) return startLabel;
  const endLabel = end.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  return `${startLabel} — ${endLabel}`;
}

/** Times come from the event agenda when available, otherwise the day is all-day. */
function formatTimes(event: DentalEvent) {
  const items = event.agenda?.[0]?.items?.filter((i) => i.time) ?? [];
  if (items.length === 0) return 'All day';
  const first = items[0].time;
  const last = items[items.length - 1].time;
  return first === last ? first : `${first} – ${last}`;
}

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}`;
}

/** Joins venue, city and country while dropping repeated parts. */
function formatVenue(event: DentalEvent) {
  const seen = new Set<string>();
  return [event.location, event.city, event.country]
    .flatMap((part) => (part ? part.split(',') : []))
    .map((part) => part.trim())
    .filter((part) => {
      const key = part.toLowerCase();
      if (!part || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .join(', ');
}

export default function EventCalendar() {
  const discovered = useDiscoveredEvents();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<EventCategory | 'all'>('all');
  const [copied, setCopied] = useState(false);

  const copyFeedUrl = async () => {
    try {
      await navigator.clipboard.writeText(ICAL_FEED_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — the links below still work */
    }
  };

  const upcoming = useMemo(() => {
    const today = startOfToday();
    const isUpcoming = (e: DentalEvent) => {
      const s = parseDate(e.date);
      const en = e.endDate ? parseDate(e.endDate) : s;
      return !!s && (en ?? s).getTime() >= today.getTime();
    };
    return mergeWithoutRepeats(MOCK_EVENTS, discovered.filter(isUpcoming))
      .filter((e) => {
        const start = parseDate(e.date);
        if (!start) return false;
        const end = e.endDate ? parseDate(e.endDate) : start;
        return (end ?? start).getTime() >= today.getTime();
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [discovered]);

  const categories = useMemo(() => {
    const set = new Set<EventCategory>();
    upcoming.forEach((e) => set.add(e.category));
    return Array.from(set);
  }, [upcoming]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return upcoming.filter((e) => {
      const matchesQuery =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q) ||
        e.country.toLowerCase().includes(q);
      const matchesCategory = category === 'all' || e.category === category;
      return matchesQuery && matchesCategory;
    });
  }, [upcoming, search, category]);

  const grouped = useMemo(() => {
    const map = new Map<string, { label: string; events: DentalEvent[] }>();
    filtered.forEach((e) => {
      const d = parseDate(e.date)!;
      const key = monthKey(d);
      if (!map.has(key)) map.set(key, { label: `${MONTHS[d.getMonth()]} ${d.getFullYear()}`, events: [] });
      map.get(key)!.events.push(e);
    });
    return Array.from(map.values());
  }, [filtered]);

  return (
    <>
      <SEO
        title="Dental Event Calendar — Upcoming Conferences & Courses"
        description="Live calendar of upcoming dental conferences, congresses and hands-on courses with dates, times, locations and direct registration links."
        canonical="https://eventadent.lovable.app/calendar"
        keywords="dental event calendar, upcoming dental conferences, dental congress dates, dental courses schedule"
        jsonLd={[
          collectionPageJsonLd({
            name: 'Dental Event Calendar',
            description: 'Upcoming dental events with dates, times and registration links',
            url: 'https://eventadent.lovable.app/calendar',
            itemCount: upcoming.length,
          }),
          ...upcoming.slice(0, 10).map((e) => eventJsonLd(e)),
        ]}
      />
      <Helmet>
        <link rel="alternate" type="application/rss+xml" title="EventaDent — Upcoming Dental Events" href={RSS_FEED_URL} />
        <link rel="alternate" type="text/calendar" title="EventaDent Dental Events Calendar" href={ICAL_FEED_URL} />
      </Helmet>
      <Navbar onSearchClick={() => {}} onMapClick={() => {}} />

      <div className="min-h-screen bg-background pt-24 pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <motion.div className="mb-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
            <Breadcrumbs items={[{ label: 'Event Calendar', href: '/calendar' }]} className="mb-4" />
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-3">
              Live Dental Event Calendar
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Every upcoming congress, symposium and hands-on course — with dates, session times, venues and direct
              registration links. Updated automatically as new events are found.
            </p>
          </motion.div>

          {/* Subscribe to the live feeds */}
          <motion.section
            aria-label="Subscribe to the event feed"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-2xl p-4 sm:p-5 mb-8"
          >
            <h2 className="font-display text-base sm:text-lg font-semibold text-foreground mb-1">
              Subscribe to the calendar
            </h2>
            <p className="text-sm text-muted-foreground mb-4 max-w-2xl">
              Add every upcoming event to Apple Calendar, Google Calendar or Outlook, or follow the feed in your reader.
              New events appear automatically.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href={WEBCAL_FEED_URL}
                className="press spring inline-flex items-center gap-1.5 rounded-full border border-primary/50 bg-primary/15 px-4 py-2 text-xs font-medium text-foreground hover:bg-primary/25 transition-colors"
              >
                <CalendarPlus className="w-3.5 h-3.5" /> Add to calendar
              </a>
              <a
                href={ICAL_FEED_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="press spring inline-flex items-center gap-1.5 rounded-full border border-border/60 px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <CalendarDays className="w-3.5 h-3.5" /> Download .ics file
              </a>
              <a
                href={RSS_FEED_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="press spring inline-flex items-center gap-1.5 rounded-full border border-border/60 px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <Rss className="w-3.5 h-3.5" /> RSS feed
              </a>
              <button
                type="button"
                onClick={copyFeedUrl}
                aria-label="Copy calendar feed link"
                className="press spring inline-flex items-center gap-1.5 rounded-full border border-border/60 px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Link copied' : 'Copy feed link'}
              </button>
            </div>
          </motion.section>

          {/* Filters */}
          <div className="glass-card rounded-2xl p-4 mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by event, city or country"
                aria-label="Search upcoming events"
                className="w-full min-w-0 bg-transparent rounded-xl border border-border/60 pl-9 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(['all', ...categories] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c as EventCategory | 'all')}
                  className={`press spring rounded-full px-3 py-1.5 text-xs border transition-colors ${
                    category === c
                      ? 'border-primary/60 bg-primary/15 text-foreground'
                      : 'border-border/60 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {c === 'all' ? 'All categories' : c}
                </button>
              ))}
            </div>
          </div>

          {/* Grouped list */}
          {grouped.length === 0 ? (
            <div className="glass-card rounded-2xl p-10 text-center text-muted-foreground">
              No upcoming events match your search yet.
            </div>
          ) : (
            <div className="space-y-10">
              {grouped.map((group) => (
                <section key={group.label} aria-label={group.label}>
                  <h2 className="font-display text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                    <CalendarDays className="w-5 h-5 text-muted-foreground" />
                    {group.label}
                    <span className="text-xs font-normal text-muted-foreground">({group.events.length})</span>
                  </h2>
                  <ul className="space-y-3">
                    {group.events.map((event) => {
                      const start = parseDate(event.date)!;
                      const link = event.registrationUrl;
                      return (
                        <li key={event.id}>
                          <motion.article
                            initial={{ opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-40px' }}
                            className="glass-card spring rounded-2xl p-4 flex flex-col sm:flex-row gap-4"
                          >
                            <div className="flex sm:flex-col items-center justify-center gap-2 sm:gap-0 sm:w-16 shrink-0 rounded-xl bg-muted/30 px-3 py-2">
                              <span className="text-xs uppercase tracking-wide text-muted-foreground">
                                {start.toLocaleDateString(undefined, { month: 'short' })}
                              </span>
                              <span className="font-display text-2xl font-bold text-foreground leading-none">
                                {start.getDate()}
                              </span>
                            </div>

                            <img
                              src={event.thumbnail || event.image || getEventThumbnail(event.id)}
                              alt={`${event.title} preview`}
                              loading="lazy"
                              className="hidden sm:block w-24 h-20 rounded-xl object-cover shrink-0"
                            />

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span
                                  className="w-2 h-2 rounded-full shrink-0"
                                  style={{ background: CATEGORY_COLORS[event.category] }}
                                  aria-hidden="true"
                                />
                                <span className="text-xs text-muted-foreground">{event.category}</span>
                              </div>
                              <h3 className="font-display text-base sm:text-lg font-semibold text-foreground break-words">
                                {event.title}
                              </h3>
                              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                <span className="inline-flex items-center gap-1.5">
                                  <CalendarDays className="w-3.5 h-3.5" /> {formatDayRange(event)}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5" /> {formatTimes(event)}
                                </span>
                                <span className="inline-flex items-center gap-1.5 min-w-0">
                                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                                  <span className="truncate">
                                    {formatVenue(event)}
                                  </span>
                                </span>
                              </div>
                            </div>

                            <div className="sm:self-center shrink-0">
                              {link ? (
                                <a
                                  href={link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="press spring inline-flex items-center gap-1.5 rounded-full border border-primary/50 bg-primary/15 px-4 py-2 text-xs font-medium text-foreground hover:bg-primary/25 transition-colors"
                                >
                                  Event details <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              ) : (
                                <Link
                                  to="/"
                                  className="press spring inline-flex items-center gap-1.5 rounded-full border border-border/60 px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                                >
                                  Explore on site
                                </Link>
                              )}
                            </div>
                          </motion.article>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
      <CinematicFooter />
    </>
  );
}
