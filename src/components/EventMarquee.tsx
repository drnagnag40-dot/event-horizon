import { MOCK_EVENTS, CATEGORY_COLORS, DentalEvent } from '@/data/events';
import { Sparkles } from 'lucide-react';

const items = [...MOCK_EVENTS, ...MOCK_EVENTS]; // duplicate for seamless loop

export default function EventMarquee({ onEventClick }: { onEventClick?: (event: DentalEvent) => void }) {
  return (
    <section className="py-6 overflow-hidden relative group/marquee">
      {/* Animated gradient border — top & bottom */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent animate-[shimmer-x_4s_linear_infinite] bg-[length:200%_100%]" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent animate-[shimmer-x_5s_linear_infinite_reverse] bg-[length:200%_100%]" />

      {/* Edge fades */}
      <div className="absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-background to-transparent pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-background to-transparent pointer-events-none" />

      {/* Top row — scrolls left */}
      <div
        className="flex gap-6 whitespace-nowrap mb-3 animate-[marquee-left_30s_linear_infinite] group-hover/marquee:[animation-play-state:paused]"
      >
        {items.map((ev, i) => (
          <MarqueeChip key={`top-${i}`} event={ev} color={CATEGORY_COLORS[ev.category]} onClick={() => onEventClick?.(ev)} />
        ))}
      </div>

      {/* Bottom row — scrolls right */}
      <div
        className="flex gap-6 whitespace-nowrap animate-[marquee-right_35s_linear_infinite] group-hover/marquee:[animation-play-state:paused]"
      >
        {[...items].reverse().map((ev, i) => (
          <MarqueeChip key={`bot-${i}`} event={ev} color={CATEGORY_COLORS[ev.category]} onClick={() => onEventClick?.(ev)} />
        ))}
      </div>
    </section>
  );
}

function MarqueeChip({ event, color, onClick }: { event: DentalEvent; color: string; onClick: () => void }) {
  return (
    <div
      className="flex-shrink-0 flex items-center gap-2.5 px-5 py-2.5 rounded-full border backdrop-blur-xl bg-card/30 shadow-lg shadow-black/5 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-primary/10 group cursor-pointer"
      style={{
        borderColor: `${color}30`,
        background: `linear-gradient(135deg, hsl(var(--card) / 0.25), ${color}10)`,
      }}
      onClick={onClick}
    >
      <Sparkles
        className="w-3.5 h-3.5 flex-shrink-0 transition-transform duration-300 group-hover:rotate-12"
        style={{ color }}
      />
      <span className="text-sm font-display font-semibold text-foreground/90 tracking-wide">
        {event.title}
      </span>
      <span
        className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
        style={{ background: `${color}20`, color }}
      >
        {event.category}
      </span>
    </div>
  );
}
