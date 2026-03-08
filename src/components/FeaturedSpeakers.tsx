import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight, Linkedin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getStoredSpeakers, getSpeakerEvents } from '@/data/speakers';
import { CATEGORY_COLORS } from '@/data/events';

export default function FeaturedSpeakers() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const featured = getStoredSpeakers().filter(s => s.isFeatured);

  const scroll = (dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * 300, behavior: 'smooth' });
  };

  return (
    <section className="py-16 sm:py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-foreground">
              {t('speakers.featuredTitle')}
            </h2>
            <p className="text-muted-foreground text-sm mt-1">{t('speakers.featuredSubtitle')}</p>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <button onClick={() => scroll(-1)} className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors">
              <ChevronLeft className="w-4 h-4 text-foreground" />
            </button>
            <button onClick={() => scroll(1)} className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors">
              <ChevronRight className="w-4 h-4 text-foreground" />
            </button>
            <button
              onClick={() => navigate('/speakers')}
              className="ml-2 flex items-center gap-1 text-sm text-primary hover:underline"
            >
              {t('speakers.viewAll')} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory"
        >
          {featured.map((speaker, i) => {
            const events = getSpeakerEvents(speaker.id);
            const color = CATEGORY_COLORS[speaker.specialty];
            return (
              <motion.div
                key={speaker.id}
                className="snap-start shrink-0 w-[280px] sm:w-[300px] rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/40 transition-colors cursor-pointer"
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                onClick={() => navigate('/speakers')}
              >
                <div className="h-1.5 w-full" style={{ background: color }} />
                <div className="p-5">
                  <div className="flex items-center gap-3">
                    {speaker.avatar ? (
                      <img src={speaker.avatar} alt={speaker.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold text-primary-foreground shrink-0" style={{ background: color }}>
                        {speaker.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-display font-semibold text-sm text-foreground truncate">{speaker.name}</h3>
                      <p className="text-[11px] text-muted-foreground truncate">{speaker.specialty}</p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-3 line-clamp-2 leading-relaxed">{speaker.bio}</p>
                  <div className="flex flex-wrap gap-1 mt-3">
                    {speaker.topics.slice(0, 2).map(topic => (
                      <span key={topic} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{topic}</span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                    <span className="text-[11px] text-muted-foreground">{events.length} event{events.length !== 1 ? 's' : ''}</span>
                    {speaker.socialLinks.linkedin && (
                      <a
                        href={speaker.socialLinks.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                        onClick={e => e.stopPropagation()}
                      >
                        <Linkedin className="w-3.5 h-3.5 text-muted-foreground" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="sm:hidden mt-4 text-center">
          <button
            onClick={() => navigate('/speakers')}
            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
          >
            {t('speakers.viewAll')} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
