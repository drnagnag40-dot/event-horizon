import { useState, useEffect, lazy, Suspense } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { Search, ArrowDown, Map, Mail, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import NewsletterSubscription from './NewsletterSubscription';
import { useIsMobile } from '@/hooks/use-mobile';

const GlobeScene = lazy(() => import('./GlobeScene'));

export default function HeroSection({ onSearchClick, onMapClick }: { onSearchClick: () => void; onMapClick: () => void }) {
  const [showNewsletter, setShowNewsletter] = useState(false);
  const { t } = useTranslation();
  const { scrollY } = useScroll();
  const isMobile = useIsMobile();
  const prefersReducedMotion = useReducedMotion();
  const lite = isMobile || prefersReducedMotion;

  // Parallax transforms — disabled on mobile/reduced-motion for performance
  const bgY = useTransform(scrollY, [0, 800], [0, lite ? 0 : 200]);
  const globeY = useTransform(scrollY, [0, 800], [0, lite ? 0 : 150]);
  const globeScale = useTransform(scrollY, [0, 600], [1, lite ? 1 : 1.15]);
  const contentY = useTransform(scrollY, [0, 800], [0, lite ? 0 : -80]);
  const contentOpacity = useTransform(scrollY, [0, 400], [1, lite ? 1 : 0]);
  const statsY = useTransform(scrollY, [0, 800], [0, lite ? 0 : -40]);
  const gradientOpacity = useTransform(scrollY, [0, 500], [0.3, 0.6]);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background gradient layers */}
      <motion.div className="absolute inset-0 bg-background" style={{ y: bgY }} />
      <motion.div
        className="absolute inset-0"
        style={{
          y: bgY,
          opacity: gradientOpacity,
          background: 'radial-gradient(ellipse at 30% 20%, hsl(245 80% 67% / 0.15) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, hsl(330 70% 60% / 0.1) 0%, transparent 60%)',
        }}
      />

      {/* Globe — full 3D on desktop, lightweight static image on mobile */}
      <motion.div className="absolute inset-0" style={{ y: globeY, scale: globeScale }}>
        {lite ? (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <img
              src="/earth-texture.jpg"
              alt=""
              aria-hidden="true"
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="w-[90vw] max-w-[480px] aspect-square object-cover rounded-full opacity-40 blur-[1px]"
              style={{ maskImage: 'radial-gradient(circle, black 55%, transparent 75%)', WebkitMaskImage: 'radial-gradient(circle, black 55%, transparent 75%)' }}
            />
          </div>
        ) : (
          <Suspense fallback={null}>
            <GlobeScene />
          </Suspense>
        )}
      </motion.div>

      <motion.div className="relative z-10 text-center px-6 max-w-5xl mx-auto" style={{ y: contentY, opacity: contentOpacity }}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.p
            className="text-sm font-medium tracking-[0.3em] uppercase text-muted-foreground mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            {t('hero.tagline')}
          </motion.p>

          <h1 className="font-display text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-extrabold leading-[0.9] mb-6 sm:mb-8">
            <span className="gradient-text">{t('hero.title1')}</span>
            <br />
            <span className="text-foreground">{t('hero.title2')}</span>
            <br />
            <span className="gradient-text-gold">{t('hero.title3')}</span>
          </h1>

          <motion.p
            className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-xl mx-auto mb-8 sm:mb-10 font-light px-4 py-3 rounded-xl glass glass-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 1 }}
          >
            {t('hero.subtitle')}
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
          >
            <button
              onClick={() => setShowNewsletter(true)}
              className="btn-magnetic text-primary-foreground px-6 sm:px-8 py-3 sm:py-4 rounded-full font-medium text-sm sm:text-base flex items-center gap-2 sm:gap-3 relative overflow-hidden group w-full sm:w-auto justify-center"
            >
              <Mail className="w-5 h-5 relative z-10" />
              <span className="relative z-10">{t('hero.eventUpdates')}</span>
            </button>

            <button
              onClick={onMapClick}
              className="glass spring press px-6 sm:px-8 py-3 sm:py-4 rounded-full font-medium text-foreground hover:bg-muted/30 text-sm sm:text-base flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-center"
            >
              <Map className="w-5 h-5 relative z-10" />
              <span className="relative z-10">{t('hero.viewGlobe')}</span>
            </button>
          </motion.div>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="mt-12 sm:mt-20 grid grid-cols-3 gap-4 sm:gap-8 max-w-lg mx-auto"
          style={{ y: statsY }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
        >
          {[
            { value: '240+', label: t('hero.events') },
            { value: '65', label: t('hero.countries') },
            { value: '50K+', label: t('hero.attendees') },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              className="text-center glass glass-card rounded-2xl px-4 py-5 spring"
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 1.3 + i * 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ scale: 1.08, y: -4 }}
            >
              <p className="text-2xl sm:text-3xl font-display font-bold gradient-text relative z-10">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1 tracking-widest uppercase relative z-10">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* Newsletter overlay */}
      <AnimatePresence>
        {showNewsletter && (
          <motion.div className="fixed inset-0 z-[9998] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={() => setShowNewsletter(false)} />
            <motion.div className="relative w-full max-w-md glass-heavy glass-card rounded-2xl border border-border/50 p-6 sm:p-8 shadow-2xl" initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 30 }}>
              <button onClick={() => setShowNewsletter(false)} className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
              <div className="text-center mb-6">
                <h3 className="font-display text-xl font-bold text-foreground">{t('hero.getEventUpdates')}</h3>
                <p className="text-sm text-muted-foreground mt-1">{t('hero.newsletterDesc')}</p>
              </div>
              <NewsletterSubscription onSuccess={() => setShowNewsletter(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <ArrowDown className="w-5 h-5 text-muted-foreground" />
      </motion.div>
    </section>
  );
}
