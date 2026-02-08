import { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { MapPin, Calendar, Users, Heart, ExternalLink } from 'lucide-react';
import { DentalEvent, CATEGORY_COLORS } from '@/data/events';
import { getEventThumbnail } from '@/data/eventThumbnails';

function HolographicCard({ event, index, onClick }: { event: DentalEvent; index: number; onClick: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), { stiffness: 200, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const categoryColor = CATEGORY_COLORS[event.category];

  return (
    <motion.div
      ref={cardRef}
      className="group relative"
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="holo-border rounded-2xl overflow-hidden">
        <div className="relative bg-card p-6 rounded-2xl">
          {/* Category badge */}
          <div className="flex items-center justify-between mb-4">
            <span
              className="text-xs font-medium tracking-wider uppercase px-3 py-1 rounded-full"
              style={{
                background: `${categoryColor}20`,
                color: categoryColor,
                border: `1px solid ${categoryColor}40`,
              }}
            >
              {event.category}
            </span>
            <button
              onClick={() => setSaved(!saved)}
              className="p-2 rounded-full hover:bg-muted/50 transition-colors"
            >
              <Heart
                className={`w-4 h-4 transition-all ${saved ? 'fill-glow-accent text-glow-accent scale-110' : 'text-muted-foreground'}`}
              />
            </button>
          </div>

          {/* Netflix-style thumbnail */}
          <div className="h-40 rounded-xl mb-4 relative overflow-hidden group/thumb">
            <img
              src={getEventThumbnail(event.id)}
              alt={event.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover/thumb:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-80" />
            {event.isFeatured && (
              <span className="absolute top-3 left-3 text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full bg-glow-gold/20 text-glow-gold border border-glow-gold/30 backdrop-blur-sm">
                Featured
              </span>
            )}
          </div>

          {/* Content */}
          <h3 className="font-display text-lg font-bold text-foreground mb-2 leading-tight group-hover:gradient-text transition-all">
            {event.title}
          </h3>

          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{event.description}</p>

          {/* Meta info */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              <span>{new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-3.5 h-3.5 text-glow-accent" />
              <span>{event.city}, {event.country}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="w-3.5 h-3.5 text-glow-cyan" />
              <span>{event.attendees.toLocaleString()} attending</span>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mt-4">
            {event.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                {tag}
              </span>
            ))}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between mt-5 pt-4 border-t border-border">
            <span className="font-display font-bold text-foreground">{event.price}</span>
            <button onClick={onClick} className="flex items-center gap-1.5 text-sm text-primary hover:text-glow-secondary transition-colors group/btn">
              <span>Details</span>
              <ExternalLink className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function LiquidCard({ event, index, onClick }: { event: DentalEvent; index: number; onClick: () => void }) {
  const [saved, setSaved] = useState(false);
  const categoryColor = CATEGORY_COLORS[event.category];

  return (
    <motion.div
      className="group relative"
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="relative rounded-2xl overflow-hidden bg-card border border-border hover:border-primary/30 transition-all duration-500 hover:shadow-[0_20px_60px_-10px] hover:shadow-primary/20">
        {/* Liquid blob background */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute -top-1/2 -right-1/2 w-full h-full rounded-full animate-morph opacity-20 blur-3xl"
            style={{ background: `linear-gradient(135deg, ${categoryColor}, transparent)` }}
          />
        </div>

        <div className="relative p-6">
          {/* Netflix-style thumbnail */}
          <div className="h-36 -mx-6 -mt-6 mb-4 relative overflow-hidden group/thumb">
            <img
              src={getEventThumbnail(event.id)}
              alt={event.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover/thumb:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-80" />
          </div>
          <div className="flex items-center justify-between mb-4">
            <span
              className="text-xs font-medium tracking-wider uppercase px-3 py-1 rounded-full"
              style={{
                background: `${categoryColor}20`,
                color: categoryColor,
              }}
            >
              {event.category}
            </span>
            <button onClick={() => setSaved(!saved)} className="p-2 rounded-full hover:bg-muted/50 transition-colors">
              <Heart className={`w-4 h-4 transition-all ${saved ? 'fill-glow-accent text-glow-accent' : 'text-muted-foreground'}`} />
            </button>
          </div>

          <h3 className="font-display text-lg font-bold text-foreground mb-2">{event.title}</h3>
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{event.description}</p>

          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              <span>{new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-3.5 h-3.5 text-glow-accent" />
              <span>{event.city}, {event.country}</span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mb-4">
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>{event.attendees.toLocaleString()} registered</span>
              <span>{Math.round((event.attendees / event.maxAttendees) * 100)}%</span>
            </div>
            <div className="h-1 rounded-full bg-muted overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${categoryColor}, ${categoryColor}80)` }}
                initial={{ width: 0 }}
                whileInView={{ width: `${(event.attendees / event.maxAttendees) * 100}%` }}
                viewport={{ once: true }}
                transition={{ delay: 0.5, duration: 1, ease: 'easeOut' }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-border">
            <span className="font-display font-bold text-foreground">{event.price}</span>
            <button onClick={onClick} className="text-sm text-primary hover:text-glow-secondary transition-colors">
              Learn more →
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function PortalCard({ event, index, onClick }: { event: DentalEvent; index: number; onClick: () => void }) {
  const [saved, setSaved] = useState(false);
  const categoryColor = CATEGORY_COLORS[event.category];

  return (
    <motion.div
      className="group relative"
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="relative rounded-2xl overflow-hidden glass hover:shadow-[0_20px_60px_-10px] hover:shadow-secondary/20 transition-all duration-500">
        {/* Circular portal accent */}
        <div className="absolute top-4 right-4 w-24 h-24 rounded-full overflow-hidden opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500">
          <div
            className="w-full h-full animate-spin-slow"
            style={{
              background: `conic-gradient(from 0deg, ${categoryColor}, transparent, ${categoryColor})`,
            }}
          />
        </div>

        <div className="relative p-6">
          {/* Netflix-style thumbnail */}
          <div className="h-36 -mx-6 -mt-6 mb-4 relative overflow-hidden group/thumb">
            <img
              src={getEventThumbnail(event.id)}
              alt={event.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover/thumb:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card/90 via-transparent to-transparent" />
          </div>
          <span
            className="text-xs font-medium tracking-wider uppercase px-3 py-1 rounded-full mb-4 inline-block"
            style={{ background: `${categoryColor}20`, color: categoryColor }}
          >
            {event.category}
          </span>

          <h3 className="font-display text-lg font-bold text-foreground mb-2 pr-20">{event.title}</h3>
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{event.description}</p>

          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-glow-accent" />
              {event.city}
            </span>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-foreground">{event.price}</span>
              <button onClick={() => setSaved(!saved)} className="p-1.5 rounded-full hover:bg-muted/50 transition-colors">
                <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-glow-accent text-glow-accent' : 'text-muted-foreground'}`} />
              </button>
            </div>
            <button onClick={onClick} className="text-sm text-primary hover:text-glow-secondary transition-colors">
              Explore →
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function EventCards({ events, onEventClick }: { events: DentalEvent[]; onEventClick?: (event: DentalEvent) => void }) {
  return (
    <section className="relative py-16 sm:py-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-10 sm:mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-muted-foreground mb-2 sm:mb-3">Curated Selection</p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold gradient-text">Upcoming Events</h2>
        </motion.div>

        {/* Mobile: horizontal swipe cards */}
        <div className="md:hidden">
          <div className="flex gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-4 -mx-4 px-4">
            {events.map((event, i) => {
              const handleClick = () => onEventClick?.(event);
              return (
                <div key={event.id} className="snap-center flex-shrink-0 w-[85vw] max-w-[340px]">
                  {event.cardType === 'holographic' && <HolographicCard event={event} index={i} onClick={handleClick} />}
                  {event.cardType === 'liquid' && <LiquidCard event={event} index={i} onClick={handleClick} />}
                  {event.cardType === 'portal' && <PortalCard event={event} index={i} onClick={handleClick} />}
                </div>
              );
            })}
          </div>
          <p className="text-center text-xs text-muted-foreground mt-2">← Swipe to browse →</p>
        </div>

        {/* Desktop: Bento grid */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-auto">
          {events.map((event, i) => {
            const isFeaturedLarge = event.isFeatured && i < 2;
            const handleClick = () => onEventClick?.(event);

            return (
              <div
                key={event.id}
                className={isFeaturedLarge ? 'md:col-span-2 lg:col-span-1' : ''}
              >
                {event.cardType === 'holographic' && <HolographicCard event={event} index={i} onClick={handleClick} />}
                {event.cardType === 'liquid' && <LiquidCard event={event} index={i} onClick={handleClick} />}
                {event.cardType === 'portal' && <PortalCard event={event} index={i} onClick={handleClick} />}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
