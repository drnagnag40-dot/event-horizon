import { MOCK_EVENTS, CATEGORY_COLORS } from '@/data/events';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const items = [...MOCK_EVENTS, ...MOCK_EVENTS]; // duplicate for seamless loop

export default function EventMarquee() {
  return (
    <section className="py-6 overflow-hidden relative">
      {/* Edge fades */}
      <div className="absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-background to-transparent pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-background to-transparent pointer-events-none" />

      {/* Top row — scrolls left */}
      <motion.div
        className="flex gap-6 whitespace-nowrap mb-3"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
      >
        {items.map((ev, i) => (
          <MarqueeChip key={`top-${i}`} title={ev.title} color={CATEGORY_COLORS[ev.category]} category={ev.category} />
        ))}
      </motion.div>

      {/* Bottom row — scrolls right */}
      <motion.div
        className="flex gap-6 whitespace-nowrap"
        animate={{ x: ['-50%', '0%'] }}
        transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
      >
        {[...items].reverse().map((ev, i) => (
          <MarqueeChip key={`bot-${i}`} title={ev.title} color={CATEGORY_COLORS[ev.category]} category={ev.category} />
        ))}
      </motion.div>
    </section>
  );
}

function MarqueeChip({ title, color, category }: { title: string; color: string; category: string }) {
  return (
    <div
      className="flex-shrink-0 flex items-center gap-2.5 px-5 py-2.5 rounded-full border backdrop-blur-sm transition-all duration-300 hover:scale-105 group"
      style={{
        borderColor: `${color}25`,
        background: `linear-gradient(135deg, ${color}08, ${color}04)`,
      }}
    >
      <Sparkles
        className="w-3.5 h-3.5 flex-shrink-0 transition-transform duration-300 group-hover:rotate-12"
        style={{ color }}
      />
      <span className="text-sm font-display font-semibold text-foreground/90 tracking-wide">
        {title}
      </span>
      <span
        className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
        style={{ background: `${color}20`, color }}
      >
        {category}
      </span>
    </div>
  );
}
