import { motion } from 'framer-motion';

function Shimmer({ className }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-xl bg-muted/30 ${className || ''}`}>
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/5 to-transparent" />
    </div>
  );
}

/* Hero skeleton */
function HeroSkeleton() {
  return (
    <section className="relative min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-5xl mx-auto space-y-6">
        <Shimmer className="h-4 w-48 mx-auto" />
        <Shimmer className="h-16 sm:h-24 w-80 sm:w-[500px] mx-auto" />
        <Shimmer className="h-16 sm:h-24 w-60 sm:w-[400px] mx-auto" />
        <Shimmer className="h-5 w-72 mx-auto mt-4" />
        <div className="flex gap-4 justify-center mt-8">
          <Shimmer className="h-12 w-40 rounded-full" />
          <Shimmer className="h-12 w-36 rounded-full" />
        </div>
        <div className="grid grid-cols-3 gap-8 max-w-md mx-auto mt-16">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <Shimmer className="h-8 w-16 mx-auto" />
              <Shimmer className="h-3 w-12 mx-auto" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Tag bubbles skeleton */
function TagsSkeleton() {
  return (
    <section className="py-20 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10 space-y-3">
          <Shimmer className="h-8 w-64 mx-auto" />
          <Shimmer className="h-4 w-48 mx-auto" />
        </div>
        <Shimmer className="h-[240px] sm:h-[320px] w-full rounded-2xl" />
      </div>
    </section>
  );
}

/* Event cards skeleton */
function CardsSkeleton() {
  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10 sm:mb-16 space-y-3">
          <Shimmer className="h-4 w-32 mx-auto" />
          <Shimmer className="h-10 w-72 mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="space-y-4 p-6 rounded-2xl bg-card/40">
              <div className="flex justify-between">
                <Shimmer className="h-6 w-24 rounded-full" />
                <Shimmer className="h-8 w-8 rounded-full" />
              </div>
              <Shimmer className="h-40 w-full rounded-xl" />
              <Shimmer className="h-5 w-3/4" />
              <Shimmer className="h-4 w-full" />
              <div className="space-y-2">
                <Shimmer className="h-3.5 w-40" />
                <Shimmer className="h-3.5 w-36" />
                <Shimmer className="h-3.5 w-28" />
              </div>
              <div className="flex justify-between pt-4 border-t border-border/20">
                <Shimmer className="h-5 w-16" />
                <Shimmer className="h-5 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Timeline skeleton */
function TimelineSkeleton() {
  return (
    <section className="py-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between mb-8">
          <div className="space-y-2">
            <Shimmer className="h-3 w-16" />
            <Shimmer className="h-8 w-48" />
          </div>
          <div className="flex gap-2">
            <Shimmer className="h-10 w-10 rounded-full" />
            <Shimmer className="h-10 w-10 rounded-full" />
          </div>
        </div>
        <Shimmer className="h-[300px] w-full rounded-2xl" />
      </div>
    </section>
  );
}

export default function LoadingSkeleton() {
  return (
    <motion.div
      className="min-h-screen bg-background"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Navbar skeleton */}
      <div className="fixed top-0 left-0 right-0 z-40 glass-heavy">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shimmer className="h-8 w-8 rounded-lg" />
            <Shimmer className="h-5 w-28" />
          </div>
          <div className="hidden md:flex items-center gap-4">
            <Shimmer className="h-4 w-16" />
            <Shimmer className="h-4 w-12" />
            <Shimmer className="h-4 w-16" />
            <Shimmer className="h-8 w-24 rounded-lg" />
            <Shimmer className="h-9 w-28 rounded-full" />
          </div>
          <Shimmer className="md:hidden h-10 w-10 rounded-full" />
        </div>
      </div>

      <HeroSkeleton />
      <TagsSkeleton />
      <CardsSkeleton />
      <TimelineSkeleton />
    </motion.div>
  );
}
