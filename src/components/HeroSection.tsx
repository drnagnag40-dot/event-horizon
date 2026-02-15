import { motion } from 'framer-motion';
import { Search, ArrowDown, Map } from 'lucide-react';
import GlobeScene from './GlobeScene';

export default function HeroSection({ onSearchClick, onMapClick }: { onSearchClick: () => void; onMapClick: () => void }) {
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

      {/* 3D Globe */}
      <GlobeScene />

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
              onClick={onSearchClick}
              className="btn-magnetic text-primary-foreground px-6 sm:px-8 py-3 sm:py-4 rounded-full font-medium text-sm sm:text-base flex items-center gap-2 sm:gap-3 relative overflow-hidden group w-full sm:w-auto justify-center"
            >
              <Search className="w-5 h-5 relative z-10" />
              <span className="relative z-10">Explore Events</span>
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
