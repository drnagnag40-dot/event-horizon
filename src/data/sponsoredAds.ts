export type AdLayout = 'banner' | 'split' | 'showcase';
export type AdType = 'custom' | 'adsense';
export type AdTransition = 'fade' | 'slide' | 'flip';
export type AdTransitionSpeed = 'slow' | 'normal' | 'fast';

export const AD_TRANSITION_OPTIONS: { value: AdTransition; label: string }[] = [
  { value: 'fade', label: 'Fade' },
  { value: 'slide', label: 'Slide' },
  { value: 'flip', label: 'Flip' },
];

export const AD_TRANSITION_SPEED_OPTIONS: { value: AdTransitionSpeed; label: string; seconds: number }[] = [
  { value: 'slow', label: 'Slow', seconds: 0.8 },
  { value: 'normal', label: 'Normal', seconds: 0.45 },
  { value: 'fast', label: 'Fast', seconds: 0.2 },
];

export interface SponsoredAd {
  id: string;
  slotId: string;
  layout: AdLayout;
  /** 'custom' for self-managed ads, 'adsense' for Google AdSense units. Default 'custom'. */
  adType?: AdType;
  /** Google AdSense publisher ID (e.g. ca-pub-XXXXXXX). Required when adType='adsense'. */
  adsenseClient?: string;
  /** Google AdSense ad unit slot ID. Required when adType='adsense'. */
  adsenseSlot?: string;
  /** AdSense ad format (e.g. 'auto', 'rectangle', 'horizontal'). Default 'auto'. */
  adsenseFormat?: string;
  headline: string;
  subtitle: string;
  cta: string;
  href: string;
  imageUrl?: string;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  /** How many seconds this ad displays before rotating to the next. Default 8. */
  displayDuration: number;
  /** Transition effect when rotating. Default 'fade'. */
  transition?: AdTransition;
  /** Transition speed. Default 'normal'. */
  transitionSpeed?: AdTransitionSpeed;
  createdAt: string;
}

export const AD_SLOT_OPTIONS: { value: string; label: string }[] = [
  { value: 'mid-feed-1', label: 'Mid Feed (between cards & marquee)' },
  { value: 'pre-timeline', label: 'Pre Timeline (between marquee & timeline)' },
  { value: 'post-timeline', label: 'Post Timeline (after timeline)' },
  { value: 'blog-top', label: 'Blog Page (top banner)' },
  { value: 'blog-inline', label: 'Blog Page (between articles)' },
];

export const DEFAULT_ADS: SponsoredAd[] = [
  {
    id: 'ad-1',
    slotId: 'mid-feed-1',
    layout: 'split',
    headline: 'Elevate Your Practice',
    subtitle: 'Discover cutting-edge dental equipment trusted by professionals worldwide. State-of-the-art technology for modern clinics.',
    cta: 'Learn More',
    href: 'https://example.com/dental-equipment',
    isActive: true,
    displayDuration: 8,
    createdAt: '2026-01-15',
  },
  {
    id: 'ad-2',
    slotId: 'pre-timeline',
    layout: 'banner',
    headline: 'Partner with EventaDent',
    subtitle: 'Get your brand in front of 50,000+ dental professionals',
    cta: 'Advertise',
    href: 'https://example.com/advertise',
    isActive: true,
    displayDuration: 6,
    createdAt: '2026-01-20',
  },
  {
    id: 'ad-3',
    slotId: 'post-timeline',
    layout: 'showcase',
    headline: 'Next-Gen Dental Imaging',
    subtitle: 'AI-powered diagnostics for modern clinics. See the difference precision makes.',
    cta: 'Explore Solutions',
    href: 'https://example.com/dental-imaging',
    isActive: true,
    displayDuration: 10,
    createdAt: '2026-02-01',
  },
  {
    id: 'ad-4',
    slotId: 'blog-top',
    layout: 'banner',
    headline: 'Stay Ahead in Dentistry',
    subtitle: 'Subscribe to our newsletter for the latest conference updates, industry insights, and exclusive deals.',
    cta: 'Subscribe Now',
    href: 'https://example.com/newsletter',
    isActive: true,
    displayDuration: 10,
    createdAt: '2026-02-05',
  },
  {
    id: 'ad-5',
    slotId: 'blog-inline',
    layout: 'split',
    headline: 'Premium Dental Supplies',
    subtitle: 'Top-quality instruments and materials trusted by leading dental professionals worldwide.',
    cta: 'Shop Now',
    href: 'https://example.com/supplies',
    isActive: true,
    displayDuration: 8,
    createdAt: '2026-02-08',
  },
];
