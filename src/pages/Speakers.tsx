import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Search, Users, Linkedin, Twitter, Globe as GlobeIcon, ArrowLeft, ChevronRight, Calendar, MapPin, Tag } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Navbar from '@/components/Navbar';
import SEO, { speakerJsonLd, breadcrumbJsonLd, collectionPageJsonLd } from '@/components/SEO';
import { SPEAKER_PROFILES, SpeakerProfile, getSpeakerEvents, getAllSpecialties, getStoredSpeakers } from '@/data/speakers';
import { CATEGORY_COLORS, EventCategory, DentalEvent } from '@/data/events';

function SpeakerCard({ speaker, onClick }: { speaker: SpeakerProfile; onClick: () => void }) {
  const events = getSpeakerEvents(speaker.id);
  const color = CATEGORY_COLORS[speaker.specialty];

  return (
    <motion.button
      onClick={onClick}
      className="group relative text-left w-full rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/40 transition-colors"
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.25 }}
    >
      <div className="absolute top-0 left-0 right-0 h-1 opacity-80" style={{ background: color }} />
      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-4">
          {speaker.avatar ? (
            <img src={speaker.avatar} alt={speaker.name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
          ) : (
            <div className="w-14 h-14 rounded-xl flex items-center justify-center text-xl font-bold text-primary-foreground shrink-0" style={{ background: color }}>
              {speaker.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="font-display font-semibold text-foreground truncate">{speaker.name}</h3>
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{speaker.title}</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{speaker.bio}</p>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {speaker.topics.slice(0, 3).map(topic => (
            <span key={topic} className="text-[11px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{topic}</span>
          ))}
        </div>
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
          <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: `${color}20`, color }}>
            {speaker.specialty}
          </span>
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Calendar className="w-3 h-3" /> {events.length} event{events.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>
    </motion.button>
  );
}

function SpeakerDetailPanel({ speaker, onClose }: { speaker: SpeakerProfile; onClose: () => void }) {
  const events = getSpeakerEvents(speaker.id);
  const color = CATEGORY_COLORS[speaker.specialty];

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.25 }}
      >
        <div className="h-2 w-full" style={{ background: color }} />
        <div className="p-6 sm:p-8">
          <div className="flex items-start gap-4">
            {speaker.avatar ? (
              <img src={speaker.avatar} alt={speaker.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
            ) : (
              <div className="w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-bold text-primary-foreground shrink-0" style={{ background: color }}>
                {speaker.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
            )}
            <div>
              <h2 className="font-display font-bold text-xl text-foreground">{speaker.name}</h2>
              <p className="text-sm text-muted-foreground">{speaker.title}</p>
              <span className="inline-block text-xs font-medium px-2 py-0.5 rounded-full mt-2" style={{ background: `${color}20`, color }}>
                {speaker.specialty}
              </span>
            </div>
          </div>

          <p className="text-sm text-muted-foreground mt-5 leading-relaxed">{speaker.bio}</p>

          {/* Topics */}
          <div className="mt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
              <Tag className="w-3 h-3" /> Talk Topics
            </h3>
            <div className="flex flex-wrap gap-2">
              {speaker.topics.map(topic => (
                <span key={topic} className="text-xs px-2.5 py-1 rounded-full bg-muted text-foreground">{topic}</span>
              ))}
            </div>
          </div>

          {/* Social links */}
          {(speaker.socialLinks.linkedin || speaker.socialLinks.twitter || speaker.socialLinks.website) && (
            <div className="mt-5 flex gap-3">
              {speaker.socialLinks.linkedin && (
                <a href={speaker.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors">
                  <Linkedin className="w-4 h-4 text-foreground" />
                </a>
              )}
              {speaker.socialLinks.twitter && (
                <a href={speaker.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors">
                  <Twitter className="w-4 h-4 text-foreground" />
                </a>
              )}
              {speaker.socialLinks.website && (
                <a href={speaker.socialLinks.website} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors">
                  <GlobeIcon className="w-4 h-4 text-foreground" />
                </a>
              )}
            </div>
          )}

          {/* Events */}
          {events.length > 0 && (
            <div className="mt-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                <Calendar className="w-3 h-3" /> Speaking At
              </h3>
              <div className="space-y-2">
                {events.map(ev => (
                  <div key={ev.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors">
                    <div className="w-2 h-8 rounded-full shrink-0" style={{ background: CATEGORY_COLORS[ev.category] }} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate">{ev.title}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" /> {ev.city}, {ev.country} · {new Date(ev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          )}

          <button onClick={onClose} className="mt-6 w-full py-2.5 rounded-xl bg-muted hover:bg-muted/80 text-sm font-medium text-foreground transition-colors">
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Speakers() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<EventCategory | 'All'>('All');
  const [selectedSpeaker, setSelectedSpeaker] = useState<SpeakerProfile | null>(null);

  const allSpeakers = useMemo(() => getStoredSpeakers(), []);
  const specialties = useMemo(() => {
    const set = new Set(allSpeakers.map(s => s.specialty));
    return Array.from(set);
  }, [allSpeakers]);

  const filtered = useMemo(() => {
    return allSpeakers.filter(s => {
      const matchSearch = search === '' ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.topics.some(t => t.toLowerCase().includes(search.toLowerCase()));
      const matchSpecialty = selectedSpecialty === 'All' || s.specialty === selectedSpecialty;
      return matchSearch && matchSpecialty;
    });
  }, [search, selectedSpecialty, allSpeakers]);

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={t('speakers.pageTitle')}
        description={t('speakers.pageDescription')}
        canonical="https://eventadent.lovable.app/speakers"
        keywords="dental speakers, keynote dentists, dental conference speakers, dental professionals, dental thought leaders"
        jsonLd={[
          collectionPageJsonLd({ name: 'Dental Speakers Directory', description: t('speakers.pageDescription'), url: 'https://eventadent.lovable.app/speakers', itemCount: allSpeakers.length }),
          breadcrumbJsonLd([{ name: 'Home', url: 'https://eventadent.lovable.app' }, { name: 'Speakers', url: 'https://eventadent.lovable.app/speakers' }]),
          ...allSpeakers.filter(s => s.isFeatured).slice(0, 5).map(s => speakerJsonLd(s)),
        ]}
      />
      <Navbar onSearchClick={() => {}} onMapClick={() => {}} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <Link to="/" className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors">
            <ArrowLeft className="w-4 h-4 text-foreground" />
          </Link>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="w-5 h-5" />
            <span className="text-sm">{filtered.length} {t('speakers.speakers')}</span>
          </div>
        </div>

        <h1 className="font-display font-bold text-3xl sm:text-4xl text-foreground mb-2">
          {t('speakers.title')}
        </h1>
        <p className="text-muted-foreground max-w-xl mb-8">
          {t('speakers.subtitle')}
        </p>

        {/* Search + filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder={t('speakers.searchPlaceholder')}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedSpecialty('All')}
              className={`text-xs px-3 py-2 rounded-lg transition-colors ${selectedSpecialty === 'All' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}
            >
              All
            </button>
            {specialties.map(spec => (
              <button
                key={spec}
                onClick={() => setSelectedSpecialty(spec)}
                className={`text-xs px-3 py-2 rounded-lg transition-colors ${selectedSpecialty === spec ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                style={selectedSpecialty === spec ? { background: CATEGORY_COLORS[spec] } : { background: 'hsl(var(--muted))' }}
              >
                {spec}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <h2 className="font-display text-xl font-semibold text-foreground mb-4">
          {selectedSpecialty === 'All' ? 'All speakers' : `${selectedSpecialty} speakers`}
          <span className="ml-2 text-sm font-normal text-muted-foreground">({filtered.length})</span>
        </h2>
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          layout
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((speaker, i) => (
              <motion.div
                key={speaker.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.04 }}
              >
                <SpeakerCard speaker={speaker} onClick={() => setSelectedSpeaker(speaker)} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>{t('speakers.noResults')}</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedSpeaker && (
          <SpeakerDetailPanel speaker={selectedSpeaker} onClose={() => setSelectedSpeaker(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
