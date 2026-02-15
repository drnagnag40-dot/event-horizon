import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X } from 'lucide-react';
import NewsletterSubscription from './NewsletterSubscription';

export default function NewsletterCTA() {
  const [showForm, setShowForm] = useState(false);

  return (
    <section className="relative py-16 sm:py-20 px-6 overflow-hidden">
      {/* Glow orbs */}
      <div className="absolute top-1/2 left-1/3 -translate-y-1/2 w-72 h-72 rounded-full bg-primary/5 blur-[100px] pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-64 h-64 rounded-full bg-glow-accent/5 blur-[80px] pointer-events-none" />

      <motion.div
        className="relative z-10 max-w-2xl mx-auto text-center"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-muted-foreground mb-5 tracking-widest uppercase">
          <Bell className="w-3 h-3 text-primary" />
          Stay Ahead
        </div>

        <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3">
          Get Notified About <span className="gradient-text">New Events</span>
        </h2>
        <p className="text-muted-foreground text-sm sm:text-base max-w-md mx-auto mb-8">
          Join dental professionals worldwide receiving curated event updates, early-bird alerts, and exclusive content.
        </p>

        <motion.button
          onClick={() => setShowForm(true)}
          className="btn-magnetic text-primary-foreground px-8 py-3.5 rounded-full font-medium text-sm sm:text-base inline-flex items-center gap-2"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          <Bell className="w-4 h-4 relative z-10" />
          <span className="relative z-10">Subscribe for Updates</span>
        </motion.button>

        <p className="text-xs text-muted-foreground mt-4 opacity-70">Free · No spam · Unsubscribe anytime</p>
      </motion.div>

      {/* Subscription modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div className="fixed inset-0 z-[9998] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={() => setShowForm(false)} />
            <motion.div className="relative w-full max-w-md glass-heavy rounded-2xl border border-border/50 p-6 sm:p-8 shadow-2xl" initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 30 }}>
              <button onClick={() => setShowForm(false)} className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
              <div className="text-center mb-6">
                <h3 className="font-display text-xl font-bold text-foreground">Subscribe for Updates</h3>
                <p className="text-sm text-muted-foreground mt-1">Never miss a dental event again.</p>
              </div>
              <NewsletterSubscription onSuccess={() => setShowForm(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
