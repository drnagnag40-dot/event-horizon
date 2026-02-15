import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Handshake } from 'lucide-react';
import { Partner, DEFAULT_PARTNERS } from '@/data/partners';

export default function TrustedPartners() {
  const partners = useMemo<Partner[]>(() => {
    try {
      const stored = localStorage.getItem('admin-partners');
      if (stored) return JSON.parse(stored);
    } catch {}
    return DEFAULT_PARTNERS;
  }, []);

  if (partners.length === 0) return null;

  // Duplicate for seamless loop
  const items = [...partners, ...partners, ...partners];

  return (
    <section className="py-14 sm:py-20 overflow-hidden relative">
      {/* Heading */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-muted-foreground mb-4 tracking-widest uppercase">
          <Handshake className="w-3 h-3 text-primary" />
          Our Network
        </div>
        <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">
          Trusted <span className="gradient-text">Partners</span>
        </h2>
        <p className="text-muted-foreground text-sm mt-2 max-w-md mx-auto">
          Industry leaders who support the dental community
        </p>
      </div>

      {/* Animated gradient border — top & bottom */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent animate-[shimmer-x_4s_linear_infinite] bg-[length:200%_100%]" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent animate-[shimmer-x_5s_linear_infinite_reverse] bg-[length:200%_100%]" />

      {/* Edge fades */}
      <div className="absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-background to-transparent pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-background to-transparent pointer-events-none" />

      {/* Marquee track */}
      <div className="flex gap-12 whitespace-nowrap animate-[marquee-left_25s_linear_infinite] hover:[animation-play-state:paused]">
        {items.map((p, i) => (
          <PartnerCard key={`${p.id}-${i}`} partner={p} />
        ))}
      </div>
    </section>
  );
}

function PartnerCard({ partner }: { partner: Partner }) {
  const Wrapper = partner.url ? 'a' : 'div';
  const linkProps = partner.url ? { href: partner.url, target: '_blank', rel: 'noopener noreferrer' } : {};

  return (
    <Wrapper
      {...linkProps}
      className="flex-shrink-0 flex items-center justify-center w-40 h-20 sm:w-48 sm:h-24 rounded-xl border border-border/30 bg-card/25 backdrop-blur-xl shadow-lg shadow-black/5 px-6 transition-all duration-300 hover:scale-105 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10 cursor-pointer"
    >
      {partner.logo ? (
        <img
          src={partner.logo}
          alt={partner.name}
          className="max-h-12 max-w-full object-contain opacity-60 hover:opacity-100 transition-opacity grayscale hover:grayscale-0"
        />
      ) : (
        <span className="text-sm font-display font-bold text-muted-foreground/50 tracking-wide truncate">
          {partner.name}
        </span>
      )}
    </Wrapper>
  );
}
