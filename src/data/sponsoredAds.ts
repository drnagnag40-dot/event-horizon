export type AdLayout = 'banner' | 'split' | 'showcase';
export type AdTransition = 'fade' | 'slide' | 'flip';

export const AD_TRANSITION_OPTIONS: { value: AdTransition; label: string }[] = [
  { value: 'fade', label: 'Fade' },
  { value: 'slide', label: 'Slide' },
  { value: 'flip', label: 'Flip' },
];

export interface SponsoredAd {
  id: string;
  slotId: string;
  layout: AdLayout;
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
  createdAt: string;
}

export const AD_SLOT_OPTIONS: { value: string; label: string }[] = [
  { value: 'mid-feed-1', label: 'Mid Feed (between cards & marquee)' },
  { value: 'pre-timeline', label: 'Pre Timeline (between marquee & timeline)' },
  { value: 'post-timeline', label: 'Post Timeline (after timeline)' },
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
    headline: 'Partner with Smile Events',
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
];
