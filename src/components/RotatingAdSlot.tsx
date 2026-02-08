import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SponsoredAd } from '@/data/sponsoredAds';
import AdBanner from './AdBanner';

interface Props {
  ads: SponsoredAd[];
  fallbackImage?: string;
}

/**
 * Rotates through multiple ads assigned to the same slot,
 * each displaying for its configured `displayDuration` seconds.
 */
export default function RotatingAdSlot({ ads, fallbackImage }: Props) {
  const [index, setIndex] = useState(0);

  const currentAd = ads[index % ads.length];
  const duration = (currentAd?.displayDuration ?? 8) * 1000;

  const advance = useCallback(() => {
    if (ads.length <= 1) return;
    setIndex((i) => (i + 1) % ads.length);
  }, [ads.length]);

  useEffect(() => {
    if (ads.length <= 1) return;
    const timer = setInterval(advance, duration);
    return () => clearInterval(timer);
  }, [advance, duration, index]);

  if (ads.length === 0) return null;

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentAd.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
        >
          <AdBanner
            slotId={currentAd.slotId}
            layout={currentAd.layout}
            imageUrl={currentAd.imageUrl || fallbackImage}
            headline={currentAd.headline}
            subtitle={currentAd.subtitle}
            cta={currentAd.cta}
            href={currentAd.href}
          />
        </motion.div>
      </AnimatePresence>

      {/* Progress dots */}
      {ads.length > 1 && (
        <div className="flex justify-center gap-1.5 -mt-2 mb-2">
          {ads.map((ad, i) => (
            <button
              key={ad.id}
              onClick={() => setIndex(i)}
              className="relative w-6 h-1.5 rounded-full overflow-hidden bg-muted/50 transition-colors"
            >
              {i === index % ads.length && (
                <motion.div
                  className="absolute inset-0 rounded-full bg-primary/60"
                  initial={{ scaleX: 0, originX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: (currentAd.displayDuration ?? 8), ease: 'linear' }}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
