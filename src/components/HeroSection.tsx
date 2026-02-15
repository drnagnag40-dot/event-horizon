import { useState, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowDown, Map, Mail, X } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import NewsletterSubscription from './NewsletterSubscription';

const GlobeScene = lazy(() => import('./GlobeScene'));

export default function HeroSection({ onSearchClick, onMapClick }: { onSearchClick: () => void; onMapClick: () => void }) {
  const [showNewsletter, setShowNewsletter] = useState(false);
  const isMobile = useIsMobile();

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background gradient layers */}
      <div className="absolute inset-0 bg-background" />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: 'radial-gradient(ellipse at 30% 20%, hsl(245 80% 67% / 0.15) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, hsl(330 70% 60% / 0.1) 0%, transparent 60%)',
        }}
      />

      {/* 3D Globe — skip on mobile for performance, show animated gradient instead */}
      {isMobile ? (
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10 animate-pulse" />
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-primary/5 blur-[80px]" />
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-primary/10" />
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full border border-primary/5" />
        </div>
      ) : (
        <Suspense fallback={null}>
          <GlobeScene />
        </Suspense>
      )}

      {/* Content overlay */}
      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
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
            Discover · Connect · Transform
          </motion.p>

          <h1 className="font-display text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-extrabold leading-[0.9] mb-6 sm:mb-8">
            <span className="gradient-text">Eventa</span>
            <br />
            <span className="text-foreground">Dent</span>
            <br />
            <span className="gradient-text-gold">Reimagined</span>
          </h1>

          <motion.p
            className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-xl mx-auto mb-8 sm:mb-10 font-light px-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 1 }}
          >
            The world's most immersive platform for dental professionals to discover conferences, workshops, and summits.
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
              <span className="relative z-10">Event Updates</span>
            </button>

            <button
              onClick={onMapClick}
              className="glass-refract px-6 sm:px-8 py-3 sm:py-4 rounded-full font-medium text-foreground hover:bg-muted/30 transition-colors text-sm sm:text-base flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-center refract-border"
            >
              <Map className="w-5 h-5 relative z-10" />
              <span className="relative z-10">View Globe</span>
            </button>
          </motion.div>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="mt-12 sm:mt-20 grid grid-cols-3 gap-4 sm:gap-8 max-w-lg mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
        >
          {[
            { value: '240+', label: 'Events' },
            { value: '65', label: 'Countries' },
            { value: '50K+', label: 'Attendees' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              className="text-center glass-refract glass-prismatic rounded-2xl px-4 py-5 refract-border"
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
      </div>

      {/* Newsletter overlay */}
      <AnimatePresence>
        {showNewsletter && (
          <motion.div className="fixed inset-0 z-[9998] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={() => setShowNewsletter(false)} />
            <motion.div className="relative w-full max-w-md glass-heavy rounded-2xl border border-border/50 p-6 sm:p-8 shadow-2xl" initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 30 }}>
              <button onClick={() => setShowNewsletter(false)} className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
              <div className="text-center mb-6">
                <h3 className="font-display text-xl font-bold text-foreground">Get Event Updates</h3>
                <p className="text-sm text-muted-foreground mt-1">Curated dental event notifications delivered to your inbox.</p>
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
