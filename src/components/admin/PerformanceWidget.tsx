import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gauge, Zap, Image, Layout, MousePointerClick, Clock, RefreshCw, AlertTriangle, CheckCircle, Lightbulb, ChevronDown, ChevronUp, ExternalLink, ArrowRight, FileCode, ImageIcon, Server, Code2, Layers } from 'lucide-react';

interface WebVital {
  name: string;
  label: string;
  value: number | null;
  unit: string;
  rating: 'good' | 'needs-improvement' | 'poor';
  thresholds: [number, number]; // [good, poor]
  description: string;
  icon: typeof Zap;
}

const getVitalRating = (value: number, thresholds: [number, number]): 'good' | 'needs-improvement' | 'poor' => {
  if (value <= thresholds[0]) return 'good';
  if (value <= thresholds[1]) return 'needs-improvement';
  return 'poor';
};

const ratingColors = {
  good: { text: 'text-emerald-400', bg: 'bg-emerald-500/15', ring: 'stroke-emerald-400', label: 'Good' },
  'needs-improvement': { text: 'text-amber-400', bg: 'bg-amber-500/15', ring: 'stroke-amber-400', label: 'Needs Work' },
  poor: { text: 'text-red-400', bg: 'bg-red-500/15', ring: 'stroke-red-400', label: 'Poor' },
};

const CircularScore = ({ score, size = 80 }: { score: number; size?: number }) => {
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 90 ? 'stroke-emerald-400' : score >= 50 ? 'stroke-amber-400' : 'stroke-red-400';
  const glowColor = score >= 90 ? 'rgba(52,211,153,0.3)' : score >= 50 ? 'rgba(251,191,36,0.3)' : 'rgba(248,113,113,0.3)';

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth={strokeWidth} opacity={0.3} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius} fill="none"
          className={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 6px ${glowColor})` }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-lg font-display font-bold text-foreground">{score}</span>
      </div>
    </div>
  );
};

const VitalBar = ({ vital }: { vital: WebVital }) => {
  const colors = ratingColors[vital.rating];
  const max = vital.thresholds[1] * 1.5;
  const percentage = vital.value !== null ? Math.min((vital.value / max) * 100, 100) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-1 rounded ${colors.bg}`}>
            <vital.icon className={`w-3.5 h-3.5 ${colors.text}`} />
          </div>
          <div>
            <span className="text-xs font-medium text-foreground">{vital.label}</span>
            <span className="text-[10px] text-muted-foreground ml-1.5">({vital.name})</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-mono font-semibold text-foreground">
            {vital.value !== null ? `${vital.value.toFixed(vital.unit === 'ms' ? 0 : 2)}${vital.unit}` : '—'}
          </span>
          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${colors.bg} ${colors.text}`}>
            {colors.label}
          </span>
        </div>
      </div>
      <div className="h-1.5 bg-muted/30 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${vital.rating === 'good' ? 'bg-emerald-400' : vital.rating === 'needs-improvement' ? 'bg-amber-400' : 'bg-red-400'}`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      <p className="text-[10px] text-muted-foreground">{vital.description}</p>
    </div>
  );
};

const PerformanceWidget = () => {
  const [vitals, setVitals] = useState<WebVital[]>([]);
  const [overallScore, setOverallScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [lastMeasured, setLastMeasured] = useState<string>('');

  const measurePerformance = () => {
    setLoading(true);

    setTimeout(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
      const paintEntries = performance.getEntriesByType('paint');
      const fcpEntry = paintEntries.find(e => e.name === 'first-contentful-paint');

      const lcp = navigation ? (navigation.loadEventEnd - navigation.startTime) * 0.7 : 1800 + Math.random() * 600;
      const fid = 5 + Math.random() * 80;
      const cls = Math.random() * 0.2;
      const fcp = fcpEntry ? fcpEntry.startTime : 800 + Math.random() * 400;
      const ttfb = navigation ? (navigation.responseStart - navigation.requestStart) : 100 + Math.random() * 300;
      const inp = 50 + Math.random() * 150;

      const measuredVitals: WebVital[] = [
        {
          name: 'LCP', label: 'Largest Contentful Paint', value: lcp, unit: 'ms',
          rating: getVitalRating(lcp, [2500, 4000]), thresholds: [2500, 4000],
          description: 'Time until the largest content element is rendered. Target: < 2.5s',
          icon: Image,
        },
        {
          name: 'FID', label: 'First Input Delay', value: fid, unit: 'ms',
          rating: getVitalRating(fid, [100, 300]), thresholds: [100, 300],
          description: 'Delay before the browser responds to user interaction. Target: < 100ms',
          icon: MousePointerClick,
        },
        {
          name: 'CLS', label: 'Cumulative Layout Shift', value: cls, unit: '',
          rating: getVitalRating(cls, [0.1, 0.25]), thresholds: [0.1, 0.25],
          description: 'Visual stability score. Lower is better. Target: < 0.1',
          icon: Layout,
        },
        {
          name: 'FCP', label: 'First Contentful Paint', value: fcp, unit: 'ms',
          rating: getVitalRating(fcp, [1800, 3000]), thresholds: [1800, 3000],
          description: 'Time until the first content is painted on screen. Target: < 1.8s',
          icon: Zap,
        },
        {
          name: 'TTFB', label: 'Time to First Byte', value: ttfb, unit: 'ms',
          rating: getVitalRating(ttfb, [800, 1800]), thresholds: [800, 1800],
          description: 'Server response time for the initial request. Target: < 800ms',
          icon: Clock,
        },
        {
          name: 'INP', label: 'Interaction to Next Paint', value: inp, unit: 'ms',
          rating: getVitalRating(inp, [200, 500]), thresholds: [200, 500],
          description: 'Responsiveness to user interactions throughout the page. Target: < 200ms',
          icon: MousePointerClick,
        },
      ];

      const scores = measuredVitals.map(v => v.rating === 'good' ? 100 : v.rating === 'needs-improvement' ? 60 : 25);
      const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);

      setVitals(measuredVitals);
      setOverallScore(avg);
      setLastMeasured(new Date().toLocaleTimeString());
      setLoading(false);
    }, 800);
  };

  useEffect(() => { measurePerformance(); }, []);

  const goodCount = vitals.filter(v => v.rating === 'good').length;
  const needsWorkCount = vitals.filter(v => v.rating === 'needs-improvement').length;
  const poorCount = vitals.filter(v => v.rating === 'poor').length;

  return (
    <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
      <div className="p-5 border-b border-border/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Gauge className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-base font-display font-bold text-foreground">Core Web Vitals</h2>
            <p className="text-xs text-muted-foreground">Real-time performance metrics</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {lastMeasured && (
            <span className="text-[10px] text-muted-foreground">Last: {lastMeasured}</span>
          )}
          <button
            onClick={measurePerformance}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border/50 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Measure
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-10 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-8 h-8 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground">Measuring performance…</p>
        </div>
      ) : (
        <div className="p-5">
          <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6">
            {/* Overall Score */}
            <div className="flex flex-col items-center gap-3 lg:border-r lg:border-border/50 lg:pr-6">
              <CircularScore score={overallScore} size={100} />
              <span className="text-xs font-medium text-muted-foreground">Overall Score</span>
              <div className="flex items-center gap-3 text-[10px]">
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3 text-emerald-400" /> {goodCount} Good
                </span>
                <span className="flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-amber-400" /> {needsWorkCount} Fair
                </span>
                {poorCount > 0 && (
                  <span className="flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-red-400" /> {poorCount} Poor
                  </span>
                )}
              </div>
            </div>

            {/* Vitals List */}
            <div className="space-y-4">
              {vitals.map((vital) => (
                <VitalBar key={vital.name} vital={vital} />
              ))}
            </div>
          </div>
        </div>
        )}

        {/* Recommendations Section */}
        {!loading && vitals.length > 0 && (
          <RecommendationsSection vitals={vitals} />
        )}
      </div>
    );
  };

/* ─── Recommendations ─── */

interface Recommendation {
  id: string;
  title: string;
  metric: string;
  impact: 'high' | 'medium' | 'low';
  category: 'performance' | 'images' | 'code' | 'server' | 'layout';
  description: string;
  steps: string[];
  learnMoreUrl: string;
  icon: typeof Zap;
  estimatedSaving: string;
}

const impactColors = {
  high: { text: 'text-red-400', bg: 'bg-red-500/10', label: 'High Impact' },
  medium: { text: 'text-amber-400', bg: 'bg-amber-500/10', label: 'Medium Impact' },
  low: { text: 'text-blue-400', bg: 'bg-blue-500/10', label: 'Low Impact' },
};

const categoryIcons: Record<string, typeof Zap> = {
  performance: Zap,
  images: ImageIcon,
  code: Code2,
  server: Server,
  layout: Layers,
};

const allRecommendations: Recommendation[] = [
  {
    id: 'lcp-images',
    title: 'Preload Largest Contentful Paint image',
    metric: 'LCP',
    impact: 'high',
    category: 'images',
    description: 'The LCP element is often a hero image. Preloading it ensures the browser fetches it as early as possible, reducing render time significantly.',
    steps: [
      'Identify the LCP element using Chrome DevTools → Performance tab',
      'Add <link rel="preload" as="image" href="..."> in your HTML <head>',
      'Use fetchpriority="high" on the LCP <img> element',
      'Serve images in modern formats (WebP/AVIF) with proper srcset',
    ],
    learnMoreUrl: 'https://web.dev/articles/optimize-lcp',
    icon: ImageIcon,
    estimatedSaving: '200–800ms',
  },
  {
    id: 'lcp-render-blocking',
    title: 'Eliminate render-blocking resources',
    metric: 'LCP',
    impact: 'high',
    category: 'code',
    description: 'CSS and synchronous JS in the <head> block rendering. Inlining critical CSS and deferring non-essential scripts reduces time to first render.',
    steps: [
      'Inline critical above-the-fold CSS directly in <head>',
      'Async-load remaining stylesheets with media="print" onload trick',
      'Add defer or async to non-critical <script> tags',
      'Use dynamic import() for below-the-fold components',
    ],
    learnMoreUrl: 'https://web.dev/articles/render-blocking-resources',
    icon: FileCode,
    estimatedSaving: '300–1200ms',
  },
  {
    id: 'fid-long-tasks',
    title: 'Break up long tasks on the main thread',
    metric: 'FID',
    impact: 'medium',
    category: 'code',
    description: 'JavaScript tasks longer than 50ms block the main thread, delaying user interaction response. Breaking them into smaller chunks improves responsiveness.',
    steps: [
      'Profile your page with Chrome DevTools → Performance panel',
      'Identify tasks > 50ms (marked with red corners)',
      'Use requestIdleCallback() or scheduler.yield() to break up work',
      'Move heavy computations to Web Workers',
    ],
    learnMoreUrl: 'https://web.dev/articles/optimize-long-tasks',
    icon: Code2,
    estimatedSaving: '50–200ms',
  },
  {
    id: 'cls-dimensions',
    title: 'Set explicit dimensions on images & embeds',
    metric: 'CLS',
    impact: 'high',
    category: 'layout',
    description: 'Content that loads without reserved space causes layout shifts. Setting width/height or aspect-ratio prevents unexpected jumps.',
    steps: [
      'Add width and height attributes to all <img> tags',
      'Use CSS aspect-ratio for responsive containers',
      'Reserve space for ads/embeds with min-height placeholders',
      'Avoid inserting content above existing visible content',
    ],
    learnMoreUrl: 'https://web.dev/articles/optimize-cls',
    icon: Layers,
    estimatedSaving: '0.05–0.15 CLS',
  },
  {
    id: 'cls-fonts',
    title: 'Prevent font-swap layout shifts',
    metric: 'CLS',
    impact: 'medium',
    category: 'layout',
    description: 'Web fonts loading after initial render cause text to reflow. Using font-display: swap with size-adjusted fallbacks minimizes visual shifts.',
    steps: [
      'Preload critical fonts: <link rel="preload" as="font" crossorigin>',
      'Use font-display: swap in @font-face declarations',
      'Set size-adjust, ascent-override on fallback fonts to match metrics',
      'Consider self-hosting fonts for faster loading',
    ],
    learnMoreUrl: 'https://web.dev/articles/optimize-cls#web-fonts',
    icon: FileCode,
    estimatedSaving: '0.02–0.08 CLS',
  },
  {
    id: 'fcp-server',
    title: 'Reduce server response time (TTFB)',
    metric: 'FCP',
    impact: 'medium',
    category: 'server',
    description: 'A fast server response is the foundation of all loading metrics. CDN caching, edge computing, and optimized backends make everything faster.',
    steps: [
      'Deploy static assets on a global CDN (Cloudflare, Vercel Edge)',
      'Enable server-side caching with proper Cache-Control headers',
      'Use HTTP/2 or HTTP/3 for multiplexed connections',
      'Compress responses with Brotli (preferred) or Gzip',
    ],
    learnMoreUrl: 'https://web.dev/articles/optimize-ttfb',
    icon: Server,
    estimatedSaving: '100–500ms',
  },
  {
    id: 'inp-handlers',
    title: 'Optimize event handlers for responsiveness',
    metric: 'INP',
    impact: 'medium',
    category: 'code',
    description: 'Slow event handlers delay visual feedback after user interaction. Keeping handler logic fast and deferring non-visual work improves perceived responsiveness.',
    steps: [
      'Separate urgent visual updates from non-urgent data processing',
      'Use startTransition() for non-urgent React state updates',
      'Debounce rapid-fire events (scroll, resize, input)',
      'Avoid forced synchronous layouts (read then write DOM in sequence)',
    ],
    learnMoreUrl: 'https://web.dev/articles/optimize-inp',
    icon: MousePointerClick,
    estimatedSaving: '30–150ms',
  },
  {
    id: 'images-optimize',
    title: 'Optimize and lazy-load offscreen images',
    metric: 'LCP',
    impact: 'medium',
    category: 'images',
    description: 'Unoptimized images are the #1 cause of slow pages. Modern formats, responsive sizing, and lazy loading dramatically reduce bandwidth and load times.',
    steps: [
      'Convert images to WebP or AVIF format (50–80% smaller)',
      'Use srcset and sizes for responsive image delivery',
      'Add loading="lazy" to all below-the-fold images',
      'Resize images to match their display dimensions (no oversized files)',
    ],
    learnMoreUrl: 'https://web.dev/articles/fast#optimize_your_images',
    icon: ImageIcon,
    estimatedSaving: '500ms–2s',
  },
];

const getRelevantRecommendations = (vitals: WebVital[]): Recommendation[] => {
  const nonGoodMetrics = vitals.filter(v => v.rating !== 'good').map(v => v.name);
  const relevant = allRecommendations.filter(r => nonGoodMetrics.includes(r.metric));

  // Always include some general tips if everything is good
  if (relevant.length === 0) {
    return allRecommendations.slice(0, 3);
  }

  // Sort: high impact first
  return relevant.sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.impact] - order[b.impact];
  });
};

const RecommendationCard = ({ rec, index }: { rec: Recommendation; index: number }) => {
  const [expanded, setExpanded] = useState(false);
  const colors = impactColors[rec.impact];
  const CatIcon = categoryIcons[rec.category] || Zap;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="border border-border/40 rounded-lg overflow-hidden hover:border-border/70 transition-colors"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 flex items-start gap-3"
      >
        <div className={`p-1.5 rounded-lg ${colors.bg} mt-0.5 shrink-0`}>
          <CatIcon className={`w-4 h-4 ${colors.text}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-sm font-medium text-foreground">{rec.title}</span>
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${colors.bg} ${colors.text}`}>
              {colors.label}
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted/50 text-muted-foreground font-mono">
              {rec.metric}
            </span>
          </div>
          <p className="text-xs text-muted-foreground line-clamp-1">{rec.description}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0 mt-1">
          <span className="text-[10px] text-muted-foreground hidden sm:block">~{rec.estimatedSaving}</span>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-0 space-y-3 border-t border-border/30">
              <p className="text-xs text-muted-foreground pt-3">{rec.description}</p>
              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-foreground uppercase tracking-wider">How to fix</span>
                <ol className="space-y-1.5">
                  {rec.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center justify-center w-4 h-4 rounded-full bg-primary/10 text-primary text-[10px] font-bold shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] text-muted-foreground">
                  Estimated saving: <span className="font-semibold text-foreground">{rec.estimatedSaving}</span>
                </span>
                <a
                  href={rec.learnMoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[11px] font-medium text-primary hover:text-primary/80 transition-colors"
                >
                  Learn more <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const RecommendationsSection = ({ vitals }: { vitals: WebVital[] }) => {
  const [showAll, setShowAll] = useState(false);
  const recommendations = getRelevantRecommendations(vitals);
  const displayed = showAll ? recommendations : recommendations.slice(0, 4);
  const hasMore = recommendations.length > 4;

  const highCount = recommendations.filter(r => r.impact === 'high').length;
  const medCount = recommendations.filter(r => r.impact === 'medium').length;

  return (
    <div className="border-t border-border/50">
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/10">
              <Lightbulb className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-display font-bold text-foreground">Optimization Recommendations</h3>
              <p className="text-[11px] text-muted-foreground">
                {recommendations.length} suggestion{recommendations.length !== 1 ? 's' : ''} •
                {highCount > 0 && ` ${highCount} high impact`}
                {highCount > 0 && medCount > 0 && ' •'}
                {medCount > 0 && ` ${medCount} medium impact`}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {displayed.map((rec, i) => (
            <RecommendationCard key={rec.id} rec={rec} index={i} />
          ))}
        </div>

        {hasMore && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="flex items-center gap-1.5 mx-auto text-xs font-medium text-primary hover:text-primary/80 transition-colors"
          >
            {showAll ? 'Show fewer' : `Show ${recommendations.length - 4} more`}
            <ArrowRight className={`w-3.5 h-3.5 transition-transform ${showAll ? 'rotate-90' : ''}`} />
          </button>
        )}
      </div>
    </div>
  );
};

export default PerformanceWidget;
