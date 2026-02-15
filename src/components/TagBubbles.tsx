import { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CATEGORY_COLORS, EventCategory } from '@/data/events';

interface Bubble {
  id: string;
  label: string;
  color: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseY: number;
  phase: number;
  selected: boolean;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  size: number;
}

const TAGS: { label: string; category: EventCategory }[] = [
  { label: 'Orthodontics', category: 'Orthodontics' },
  { label: 'Implants', category: 'Implants' },
  { label: 'Cosmetic', category: 'Cosmetic' },
  { label: 'Endodontics', category: 'Endodontics' },
  { label: 'Pediatric', category: 'Pediatric' },
  { label: 'Surgery', category: 'Surgery' },
  { label: 'Radiology', category: 'Radiology' },
  { label: 'AI & Digital', category: 'General' },
  { label: 'Research', category: 'Orthodontics' },
  { label: 'Workshops', category: 'Implants' },
  { label: 'Live Surgery', category: 'Surgery' },
  { label: 'Ceramics', category: 'Cosmetic' },
];

const BUBBLE_PADDING = 30;

function createBubbles(width: number): Bubble[] {
  const isMobile = width < 500;
  return TAGS.map((tag, i) => {
    const radius = isMobile ? 26 + tag.label.length * 2 : 32 + tag.label.length * 3;
    const cols = isMobile ? 3 : 4;
    const spacingX = (width - BUBBLE_PADDING * 2) / cols;
    const row = Math.floor(i / cols);
    const col = i % cols;
    const x = BUBBLE_PADDING + col * spacingX + spacingX / 2 + (Math.random() - 0.5) * (isMobile ? 10 : 30);
    const y = (isMobile ? 40 : 60) + row * (isMobile ? 55 : 80) + (Math.random() - 0.5) * 10;

    return {
      id: tag.label,
      label: tag.label,
      color: CATEGORY_COLORS[tag.category],
      x,
      y,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.3,
      radius,
      baseY: y,
      phase: Math.random() * Math.PI * 2,
      selected: false,
    };
  });
}

export default function TagBubbles({ onTagSelect }: { onTagSelect?: (tags: string[]) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bubblesRef = useRef<Bubble[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const rafRef = useRef<number>(0);
  const particleIdRef = useRef(0);
  const [, forceUpdate] = useState(0);
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());

  // Initialize bubbles
  useEffect(() => {
    const w = containerRef.current?.offsetWidth || 800;
    bubblesRef.current = createBubbles(w);
    forceUpdate((n) => n + 1);
  }, []);

  // Spawn confetti
  const spawnConfetti = useCallback((x: number, y: number, color: string) => {
    const newParticles: Particle[] = [];
    for (let i = 0; i < 24; i++) {
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.5;
      const speed = 2 + Math.random() * 4;
      newParticles.push({
        id: particleIdRef.current++,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        color,
        life: 1,
        size: 3 + Math.random() * 4,
      });
    }
    particlesRef.current.push(...newParticles);
  }, []);

  // Physics loop
  useEffect(() => {
    let time = 0;
    const step = () => {
      time += 0.016;
      const bubbles = bubblesRef.current;
      const container = containerRef.current;
      if (!container) {
        rafRef.current = requestAnimationFrame(step);
        return;
      }
      const W = container.offsetWidth;
      const H = container.offsetHeight;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];

        // Bobbing
        b.y = b.baseY + Math.sin(time * 1.2 + b.phase) * 8;

        // Magnetic pull toward mouse
        const dx = mx - b.x;
        const dy = my - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 180 && dist > 1) {
          const force = (180 - dist) / 180 * 0.4;
          b.vx += (dx / dist) * force;
          b.vy += (dy / dist) * force;
        }

        // Collision with other bubbles
        for (let j = i + 1; j < bubbles.length; j++) {
          const o = bubbles[j];
          const cdx = o.x - b.x;
          const cdy = o.y - b.y;
          const cd = Math.sqrt(cdx * cdx + cdy * cdy);
          const minDist = b.radius + o.radius + 6;
          if (cd < minDist && cd > 0.1) {
            const overlap = (minDist - cd) / 2;
            const nx = cdx / cd;
            const ny = cdy / cd;
            b.x -= nx * overlap * 0.3;
            b.y -= ny * overlap * 0.3;
            o.x += nx * overlap * 0.3;
            o.y += ny * overlap * 0.3;
            // Bounce velocities
            b.vx -= nx * 0.3;
            b.vy -= ny * 0.3;
            o.vx += nx * 0.3;
            o.vy += ny * 0.3;
          }
        }

        // Apply velocity with damping
        b.x += b.vx;
        b.baseY += b.vy * 0.3;
        b.vx *= 0.92;
        b.vy *= 0.92;

        // Boundary
        if (b.x < b.radius) { b.x = b.radius; b.vx *= -0.5; }
        if (b.x > W - b.radius) { b.x = W - b.radius; b.vx *= -0.5; }
        if (b.baseY < b.radius) { b.baseY = b.radius; b.vy *= -0.5; }
        if (b.baseY > H - b.radius) { b.baseY = H - b.radius; b.vy *= -0.5; }
      }

      // Update particles
      particlesRef.current = particlesRef.current.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15; // gravity
        p.life -= 0.02;
        p.vx *= 0.98;
        return p.life > 0;
      });

      forceUpdate((n) => n + 1);
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    mouseRef.current = { x: -1000, y: -1000 };
  }, []);

  const handleBubbleClick = useCallback((bubble: Bubble) => {
    const newSelected = new Set(selectedTags);
    if (newSelected.has(bubble.id)) {
      newSelected.delete(bubble.id);
      bubble.selected = false;
    } else {
      newSelected.add(bubble.id);
      bubble.selected = true;
      spawnConfetti(bubble.x, bubble.y, bubble.color);
    }
    setSelectedTags(newSelected);
    onTagSelect?.(Array.from(newSelected));
  }, [selectedTags, spawnConfetti, onTagSelect]);

  const bubbles = bubblesRef.current;
  const particles = particlesRef.current;

  return (
    <section className="py-20 px-6 relative overflow-hidden">
      <div className="max-w-5xl mx-auto">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold gradient-text mb-3">
            Explore by Specialty
          </h2>
          <p className="text-muted-foreground text-sm">
            Click bubbles to filter · Hover to attract
          </p>
        </motion.div>

        <div
          ref={containerRef}
          className="relative w-full h-[240px] sm:h-[320px] rounded-2xl glass-refract glass-prismatic overflow-hidden cursor-none touch-pan-x"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {/* Bubbles */}
          {bubbles.map((b) => (
            <motion.button
              key={b.id}
              className="absolute flex items-center justify-center rounded-full font-display text-xs font-semibold whitespace-nowrap select-none backdrop-blur-md"
              style={{
                left: b.x - b.radius,
                top: b.y - b.radius,
                width: b.radius * 2,
                height: b.radius * 2,
                background: b.selected
                  ? `linear-gradient(135deg, ${b.color}, ${b.color}cc)`
                  : `${b.color}18`,
                border: `2px solid ${b.selected ? b.color : `${b.color}40`}`,
                color: b.selected ? 'white' : b.color,
                boxShadow: b.selected
                  ? `0 0 24px ${b.color}60, 0 0 48px ${b.color}20, inset 0 1px 0 hsl(0 0% 100% / 0.15)`
                  : `inset 0 1px 0 hsl(0 0% 100% / 0.06)`,
                transition: 'box-shadow 0.3s ease, border-color 0.3s ease, background 0.3s ease',
              }}
              onClick={() => handleBubbleClick(b)}
              whileHover={{
                scale: 1.15,
                boxShadow: b.selected
                  ? `0 0 32px ${b.color}80, 0 0 64px ${b.color}30, 0 4px 20px ${b.color}25`
                  : `0 0 24px ${b.color}50, 0 0 48px ${b.color}15, 0 4px 16px ${b.color}20, inset 0 1px 0 hsl(0 0% 100% / 0.1)`,
              }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="relative z-10">{b.label}</span>
            </motion.button>
          ))}

          {/* Confetti particles */}
          {particles.map((p) => (
            <div
              key={p.id}
              className="absolute rounded-full pointer-events-none"
              style={{
                left: p.x,
                top: p.y,
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                opacity: p.life,
                transform: `rotate(${p.vx * 30}deg)`,
              }}
            />
          ))}

          {/* Cursor glow */}
          <div
            className="absolute w-32 h-32 rounded-full pointer-events-none opacity-20 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300"
            style={{
              left: mouseRef.current.x,
              top: mouseRef.current.y,
              background: 'radial-gradient(circle, hsl(245 80% 67% / 0.5) 0%, transparent 70%)',
              display: mouseRef.current.x < -500 ? 'none' : 'block',
            }}
          />
        </div>

        {/* Selected tags pills */}
        <AnimatePresence>
          {selectedTags.size > 0 && (
            <motion.div
              className="flex flex-wrap gap-2 mt-6 justify-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              <span className="text-xs text-muted-foreground self-center mr-1">Active:</span>
              {Array.from(selectedTags).map((tag) => {
                const t = TAGS.find((t) => t.label === tag);
                const color = t ? CATEGORY_COLORS[t.category] : 'hsl(245 80% 67%)';
                return (
                  <motion.span
                    key={tag}
                    className="text-xs font-medium px-3 py-1.5 rounded-full"
                    style={{ background: `${color}25`, color, border: `1px solid ${color}50` }}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    layout
                  >
                    {tag}
                  </motion.span>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
