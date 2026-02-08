import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface LightboxProps {
  images: string[];
  initialIndex: number;
  onClose: () => void;
  title?: string;
}

function getDistance(t1: React.Touch, t2: React.Touch) {
  return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
}

function getMidpoint(t1: React.Touch, t2: React.Touch) {
  return { x: (t1.clientX + t2.clientX) / 2, y: (t1.clientY + t2.clientY) / 2 };
}

export default function Lightbox({ images, initialIndex, onClose, title }: LightboxProps) {
  const [index, setIndex] = useState(initialIndex);
  const [direction, setDirection] = useState(0);
  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });

  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const pinchRef = useRef<{ dist: number; scale: number; mid: { x: number; y: number }; translate: { x: number; y: number } } | null>(null);
  const panRef = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);
  const isZoomed = scale > 1.05;

  const resetZoom = useCallback(() => {
    setScale(1);
    setTranslate({ x: 0, y: 0 });
  }, []);

  const prev = () => { resetZoom(); setDirection(-1); setIndex((i) => (i === 0 ? images.length - 1 : i - 1)); };
  const next = () => { resetZoom(); setDirection(1); setIndex((i) => (i === images.length - 1 ? 0 : i + 1)); };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') prev();
    else if (e.key === 'ArrowRight') next();
    else if (e.key === 'Escape') onClose();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      // Pinch start
      const dist = getDistance(e.touches[0], e.touches[1]);
      const mid = getMidpoint(e.touches[0], e.touches[1]);
      pinchRef.current = { dist, scale, mid, translate };
      touchStart.current = null;
    } else if (e.touches.length === 1) {
      if (isZoomed) {
        // Pan start
        panRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, tx: translate.x, ty: translate.y };
        touchStart.current = null;
      } else {
        // Swipe start
        touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dist = getDistance(e.touches[0], e.touches[1]);
      const newScale = Math.min(5, Math.max(1, pinchRef.current.scale * (dist / pinchRef.current.dist)));
      setScale(newScale);

      if (newScale > 1) {
        const mid = getMidpoint(e.touches[0], e.touches[1]);
        setTranslate({
          x: pinchRef.current.translate.x + (mid.x - pinchRef.current.mid.x),
          y: pinchRef.current.translate.y + (mid.y - pinchRef.current.mid.y),
        });
      }
    } else if (e.touches.length === 1 && panRef.current && isZoomed) {
      const dx = e.touches[0].clientX - panRef.current.x;
      const dy = e.touches[0].clientY - panRef.current.y;
      setTranslate({ x: panRef.current.tx + dx, y: panRef.current.ty + dy });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (pinchRef.current) {
      pinchRef.current = null;
      if (scale <= 1.05) resetZoom();
      return;
    }

    if (panRef.current) {
      panRef.current = null;
      return;
    }

    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (absDx > 50 && absDx > absDy * 1.5) {
      if (dx > 0) prev();
      else next();
    }
    touchStart.current = null;
  };

  // Double-tap to zoom/reset
  const lastTap = useRef(0);
  const handleTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      if (isZoomed) resetZoom();
      else { setScale(2.5); setTranslate({ x: 0, y: 0 }); }
    }
    lastTap.current = now;
  };

  const variants = {
    enter: (d: number) => ({ opacity: 0, x: d > 0 ? 120 : -120, scale: 0.95 }),
    center: { opacity: 1, x: 0, scale: 1 },
    exit: (d: number) => ({ opacity: 0, x: d > 0 ? -120 : 120, scale: 0.95 }),
  };

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center touch-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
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

      {/* Counter + zoom hint */}
      <div className="absolute top-5 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1">
        <span className="text-xs text-muted-foreground font-mono">
          {index + 1} / {images.length}
        </span>
        {isZoomed && (
          <span className="text-[10px] text-muted-foreground/60">
            {Math.round(scale * 100)}% · double-tap to reset
          </span>
        )}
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

      {/* Image with directional slide + pinch zoom */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={index}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="relative z-[1]"
          onClick={handleTap}
        >
          <img
            src={images[index]}
            alt={title ? `${title} – ${index + 1}` : `Image ${index + 1}`}
            className="max-w-[90vw] max-h-[85vh] object-contain rounded-xl shadow-2xl select-none"
            draggable={false}
            style={{
              transform: `scale(${scale}) translate(${translate.x / scale}px, ${translate.y / scale}px)`,
              transition: pinchRef.current || panRef.current ? 'none' : 'transform 0.2s ease-out',
            }}
          />
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
