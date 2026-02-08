import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface LightboxProps {
  images: string[];
  initialIndex: number;
  onClose: () => void;
  title?: string;
}

export default function Lightbox({ images, initialIndex, onClose, title }: LightboxProps) {
  const [index, setIndex] = useState(initialIndex);
  const [direction, setDirection] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const prev = () => { setDirection(-1); setIndex((i) => (i === 0 ? images.length - 1 : i - 1)); };
  const next = () => { setDirection(1); setIndex((i) => (i === images.length - 1 ? 0 : i + 1)); };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') prev();
    else if (e.key === 'ArrowRight') next();
    else if (e.key === 'Escape') onClose();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    // Only trigger if horizontal swipe is dominant and exceeds threshold
    if (absDx > 50 && absDx > absDy * 1.5) {
      if (dx > 0) prev();
      else next();
    }
    touchStart.current = null;
  };

  const variants = {
    enter: (d: number) => ({ opacity: 0, x: d > 0 ? 120 : -120, scale: 0.95 }),
    center: { opacity: 1, x: 0, scale: 1 },
    exit: (d: number) => ({ opacity: 0, x: d > 0 ? -120 : 120, scale: 0.95 }),
  };

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      tabIndex={0}
      ref={(el) => el?.focus()}
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-background/95 backdrop-blur-2xl"
        onClick={onClose}
      />

      {/* Close */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 p-2.5 rounded-full glass hover:bg-muted/40 transition-colors"
      >
        <X className="w-5 h-5 text-foreground" />
      </button>

      {/* Counter */}
      <div className="absolute top-5 left-1/2 -translate-x-1/2 z-10 text-xs text-muted-foreground font-mono">
        {index + 1} / {images.length}
      </div>

      {/* Nav arrows — hidden on touch devices */}
      {images.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-3 sm:left-6 z-10 p-2.5 rounded-full glass hover:bg-muted/40 transition-colors hidden sm:block"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>
          <button
            onClick={next}
            className="absolute right-3 sm:right-6 z-10 p-2.5 rounded-full glass hover:bg-muted/40 transition-colors hidden sm:block"
          >
            <ChevronRight className="w-5 h-5 text-foreground" />
          </button>
        </>
      )}

      {/* Image with directional slide */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.img
          key={index}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.25, ease: 'easeOut' }}
          src={images[index]}
          alt={title ? `${title} – ${index + 1}` : `Image ${index + 1}`}
          className="relative z-[1] max-w-[90vw] max-h-[85vh] object-contain rounded-xl shadow-2xl select-none"
          draggable={false}
        />
      </AnimatePresence>
    </motion.div>
  );
}