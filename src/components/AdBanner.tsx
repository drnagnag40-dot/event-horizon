import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Megaphone } from 'lucide-react';
import GoogleAdSense from './GoogleAdSense';

type AdLayout = 'banner' | 'split' | 'showcase';

interface AdSlotProps {
  /** Unique id for the slot — useful for targeting */
  slotId: string;
  /** Visual layout variant */
  layout?: AdLayout;
  /** Optional image URL to display */
  imageUrl?: string;
  /** Optional click-through URL */
  href?: string;
  /** Headline text (shown when no image) */
  headline?: string;
  /** Sub-text */
  subtitle?: string;
  /** CTA button label */
  cta?: string;
  /** Custom click handler for analytics */
  onAdClick?: (slotId: string, layout: AdLayout) => void;
  /** If 'adsense', render a Google AdSense unit instead of custom content */
  adType?: 'custom' | 'adsense';
  /** Google AdSense client ID */
  adsenseClient?: string;
  /** Google AdSense slot ID */
  adsenseSlot?: string;
  /** Google AdSense format */
  adsenseFormat?: string;
}

function trackAdEvent(type: 'click' | 'impression' | 'viewability', slotId: string, layout: AdLayout, extra?: Record<string, any>) {
  const event = { type, slotId, layout, timestamp: new Date().toISOString(), ...extra };
  console.log(`[Ad ${type}]`, event);

  // Store in localStorage for basic analytics
  const key = `ad_${type === 'viewability' ? 'viewability' : type + 's'}`;
  const existing = JSON.parse(localStorage.getItem(key) || '[]');
  existing.push(event);
  // Keep last 500 events
  if (existing.length > 500) existing.splice(0, existing.length - 500);
  localStorage.setItem(key, JSON.stringify(existing));

  // Dispatch custom event for external analytics integrations
  window.dispatchEvent(new CustomEvent(`ad-${type}`, { detail: event }));
}

/**
 * Elegant ad placeholder that blends with the glassmorphism design system.
 * Replace placeholder content with real ad creatives or an ad network script.
 */
export default function AdBanner({
  slotId,
  layout = 'banner',
  imageUrl,
  href,
  headline,
  subtitle,
  cta,
  onAdClick,
  adType = 'custom',
  adsenseClient,
  adsenseSlot,
  adsenseFormat,
}: AdSlotProps) {
  // Impression & viewability tracking via IntersectionObserver
  const impressionRef = useRef<HTMLElement>(null);
  const impressionTracked = useRef(false);
  const viewStartTime = useRef<number | null>(null);
  const totalViewTime = useRef(0);
  const viewabilityFlushed = useRef(false);

  useEffect(() => {
    const el = impressionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Track impression once
          if (!impressionTracked.current) {
            impressionTracked.current = true;
            trackAdEvent('impression', slotId, layout);
          }
          // Start timing viewability
          if (viewStartTime.current === null) {
            viewStartTime.current = performance.now();
          }
        } else {
          // Accumulate time when leaving viewport
          if (viewStartTime.current !== null) {
            totalViewTime.current += (performance.now() - viewStartTime.current) / 1000;
            viewStartTime.current = null;
          }
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(el);

    // Flush viewability on unmount or page hide
    const flushViewability = () => {
      if (viewabilityFlushed.current) return;
      if (viewStartTime.current !== null) {
        totalViewTime.current += (performance.now() - viewStartTime.current) / 1000;
        viewStartTime.current = null;
      }
      if (totalViewTime.current > 0) {
        viewabilityFlushed.current = true;
        trackAdEvent('viewability', slotId, layout, {
          viewTimeSeconds: Math.round(totalViewTime.current * 10) / 10,
          viewable: totalViewTime.current >= 1, // IAB standard: 1s+ = viewable
        });
      }
    };

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushViewability();
    });
    window.addEventListener('pagehide', flushViewability);

    return () => {
      observer.disconnect();
      flushViewability();
      window.removeEventListener('pagehide', flushViewability);
    };
  }, [slotId, layout]);

  // Render Google AdSense unit
  if (adType === 'adsense' && adsenseClient && adsenseSlot) {
    return (
      <section ref={impressionRef as any} className="py-6 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="rounded-xl border border-border/30 overflow-hidden p-1">
            <span className="block text-[8px] tracking-[0.3em] uppercase text-primary/40 font-bold px-4 pt-2">
              Sponsored
            </span>
            <GoogleAdSense
              client={adsenseClient}
              slot={adsenseSlot}
              format={adsenseFormat || 'auto'}
              className="min-h-[90px]"
            />
          </div>
        </div>
      </section>
    );
  }

  const handleClick = () => {
    trackAdEvent('click', slotId, layout);
    onAdClick?.(slotId, layout);
  };

  const Wrapper = href ? 'a' : 'div';
  const wrapperProps = href
    ? { href, target: '_blank' as const, rel: 'noopener noreferrer sponsored' as string, onClick: handleClick }
    : { onClick: handleClick };

  if (layout === 'split') {
    return (
      <section ref={impressionRef as any} className="py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <Wrapper
              {...wrapperProps}
              data-ad-slot={slotId}
              className="block rounded-2xl border border-border/40 overflow-hidden group cursor-pointer transition-all duration-500 hover:border-primary/30 hover:shadow-[0_8px_40px_-12px_hsl(var(--primary)/0.2)]"
              style={{
                background: 'linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--card)/0.6) 100%)',
              }}
            >
              <div className="grid md:grid-cols-2 gap-0">
                {/* Image / Creative side */}
                <div className="relative h-48 md:h-64 overflow-hidden">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt="Advertisement"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10">
                      <div className="text-center space-y-2">
                        <div className="w-12 h-12 mx-auto rounded-xl bg-primary/15 flex items-center justify-center">
                          <Megaphone className="w-6 h-6 text-primary/60" />
                        </div>
                        <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground/50">
                          Ad Creative · {slotId}
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-card/60 hidden md:block" />
                </div>

                {/* Copy side */}
                <div className="flex flex-col justify-center p-6 md:p-8 space-y-3">
                  <span className="text-[9px] tracking-[0.3em] uppercase text-primary/50 font-bold">
                    Sponsored
                  </span>
                  <h3 className="font-display text-xl md:text-2xl font-bold text-foreground leading-tight">
                    {headline || 'Your Ad Here'}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {subtitle || 'Reach thousands of dental professionals worldwide. Premium placement with elegant integration.'}
                  </p>
                  {cta && (
                    <span
                      className="inline-flex items-center gap-2 text-sm font-semibold text-primary group-hover:gap-3 transition-all duration-300"
                    >
                      {cta}
                      <span className="text-primary/60">→</span>
                    </span>
                  )}
                </div>
              </div>
            </Wrapper>
          </motion.div>
        </div>
      </section>
    );
  }

  if (layout === 'showcase') {
    return (
      <section ref={impressionRef as any} className="py-8 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <Wrapper
              {...wrapperProps}
              data-ad-slot={slotId}
              className="block relative rounded-2xl border border-border/40 overflow-hidden group cursor-pointer transition-all duration-500 hover:border-primary/30"
              style={{
                background: 'linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--muted)/0.3) 100%)',
              }}
            >
              <div className="relative h-56 sm:h-72 overflow-hidden">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="Advertisement"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5">
                    <div className="text-center space-y-3">
                      <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center backdrop-blur-sm border border-primary/10">
                        <Megaphone className="w-8 h-8 text-primary/40" />
                      </div>
                      <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground/40">
                        Showcase Ad · {slotId}
                      </p>
                    </div>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />

                {/* Overlay content */}
                <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                  <span className="text-[9px] tracking-[0.3em] uppercase text-primary/60 font-bold">
                    Sponsored
                  </span>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-foreground leading-tight mt-1">
                    {headline || 'Premium Ad Space'}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {subtitle || 'High-visibility placement for dental industry leaders.'}
                  </p>
                </div>
              </div>
            </Wrapper>
          </motion.div>
        </div>
      </section>
    );
  }

  // Default: banner layout — slim horizontal strip
  return (
    <section ref={impressionRef as any} className="py-6 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <Wrapper
            {...wrapperProps}
            data-ad-slot={slotId}
            className="block relative rounded-xl border border-border/30 overflow-hidden group cursor-pointer transition-all duration-500 hover:border-primary/20 hover:shadow-[0_4px_30px_-8px_hsl(var(--primary)/0.15)]"
            style={{
              background: 'linear-gradient(90deg, hsl(var(--card)) 0%, hsl(var(--muted)/0.2) 50%, hsl(var(--card)) 100%)',
            }}
          >
            {/* Animated shimmer */}
            <motion.div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
              style={{
                background: 'linear-gradient(90deg, transparent 0%, hsl(var(--primary)/0.04) 50%, transparent 100%)',
              }}
            />

            <div className="relative flex items-center gap-4 px-5 py-3 sm:py-4">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt="Ad"
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Megaphone className="w-4 h-4 sm:w-5 sm:h-5 text-primary/50" />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[8px] tracking-[0.3em] uppercase text-primary/40 font-bold">
                    Sponsored
                  </span>
                </div>
                <p className="text-sm font-display font-semibold text-foreground truncate">
                  {headline || 'Advertise with EventaDent'}
                </p>
                <p className="text-xs text-muted-foreground truncate hidden sm:block">
                  {subtitle || 'Premium dental industry advertising space'}
                </p>
              </div>

              {cta && (
                <span className="flex-shrink-0 text-xs font-semibold text-primary px-3 py-1.5 rounded-full bg-primary/10 group-hover:bg-primary/15 transition-colors hidden sm:inline-flex">
                  {cta}
                </span>
              )}
            </div>
          </Wrapper>
        </motion.div>
      </div>
    </section>
  );
}

/** Utility to read stored ad analytics from localStorage */
export function getAdAnalytics() {
  const clicks = JSON.parse(localStorage.getItem('ad_clicks') || '[]');
  const impressions = JSON.parse(localStorage.getItem('ad_impressions') || '[]');
  const viewability = JSON.parse(localStorage.getItem('ad_viewability') || '[]');
  return { clicks, impressions, viewability };
}
