import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import NewsletterSubscription from './NewsletterSubscription';

const SHOWN_KEY = 'newsletter-modal-shown-session';

export default function NewsletterModal({ externalOpen, onExternalClose }: { externalOpen?: boolean; onExternalClose?: () => void } = {}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Only show once per session
    if (sessionStorage.getItem(SHOWN_KEY)) return;

    let triggered = false;
    const trigger = () => {
      if (triggered) return;
      triggered = true;
      sessionStorage.setItem(SHOWN_KEY, '1');
      setShow(true);
      cleanup();
    };

    // Trigger after 10 seconds
    const timer = setTimeout(trigger, 10000);

    // Trigger when calendar section is scrolled past
    const handleScroll = () => {
      const calendarSection = document.getElementById('calendar-section');
      if (calendarSection) {
        const rect = calendarSection.getBoundingClientRect();
        if (rect.bottom < window.innerHeight) {
          trigger();
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    const cleanup = () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };

    return cleanup;
  }, []);

  // Handle external open trigger
  useEffect(() => {
    if (externalOpen) setShow(true);
  }, [externalOpen]);

  const dismiss = () => {
    setShow(false);
    onExternalClose?.();
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[9998] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={dismiss} />
          <motion.div className="relative w-full max-w-md glass-heavy rounded-2xl border border-border/50 p-6 sm:p-8 shadow-2xl" initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 30 }}>
            <button onClick={dismiss} className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors" aria-label="Close">
              <X className="w-4 h-4" />
            </button>

            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-3">
                <Sparkles className="w-3 h-3" /> Stay Updated
              </div>
              <h3 className="font-display text-xl font-bold text-foreground">Never Miss a Dental Event</h3>
              <p className="text-sm text-muted-foreground mt-1">Join 5,000+ dental professionals getting curated event updates.</p>
            </div>

            <NewsletterSubscription onSuccess={dismiss} />

            <button onClick={dismiss} className="mt-4 w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors">
              Maybe later
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
