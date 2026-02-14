import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { SponsoredAd, AdTransition, AD_TRANSITION_SPEED_OPTIONS } from '@/data/sponsoredAds';
import AdBanner from './AdBanner';

const TRANSITION_VARIANTS: Record<AdTransition, { initial: Record<string, number>; animate: Record<string, number>; exit: Record<string, number> }> = {
  fade: {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
  },
  slide: {
    initial: { opacity: 0, x: 80 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -80 },
  },
  flip: {
    initial: { opacity: 0, rotateY: 90, scale: 0.9 },
    animate: { opacity: 1, rotateY: 0, scale: 1 },
    exit: { opacity: 0, rotateY: -90, scale: 0.9 },
  },
};

interface Props {
  ads: SponsoredAd[];
  fallbackImage?: string;
}

export default function RotatingAdSlot({ ads, fallbackImage }: Props) {
  const [index, setIndex] = useState(0);

  const currentAd = ads[index % ads.length];
  const duration = (currentAd?.displayDuration ?? 8) * 1000;
  const effect = currentAd?.transition ?? 'fade';
  const variants = TRANSITION_VARIANTS[effect];
  const speed = AD_TRANSITION_SPEED_OPTIONS.find((s) => s.value === (currentAd?.transitionSpeed ?? 'normal'))?.seconds ?? 0.45;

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
    <div className="relative" style={{ perspective: effect === 'flip' ? 1200 : undefined }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentAd.id}
          initial={variants.initial}
          animate={variants.animate}
          exit={variants.exit}
          transition={{ duration: speed, ease: [0.22, 1, 0.36, 1] }}
        >
          <AdBanner
            slotId={currentAd.slotId}
            layout={currentAd.layout}
            imageUrl={currentAd.imageUrl || fallbackImage}
            headline={currentAd.headline}
            subtitle={currentAd.subtitle}
            cta={currentAd.cta}
            href={currentAd.href}
            adType={currentAd.adType}
            adsenseClient={currentAd.adsenseClient}
            adsenseSlot={currentAd.adsenseSlot}
            adsenseFormat={currentAd.adsenseFormat}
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
