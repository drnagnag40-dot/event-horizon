import thumbOrthodontics from '@/assets/thumbnails/event-orthodontics.jpg';
import thumbImplants from '@/assets/thumbnails/event-implants.jpg';
import thumbCosmetic from '@/assets/thumbnails/event-cosmetic.jpg';
import thumbRadiology from '@/assets/thumbnails/event-radiology.jpg';
import thumbPediatric from '@/assets/thumbnails/event-pediatric.jpg';
import thumbEndodontics from '@/assets/thumbnails/event-endodontics.jpg';

import { MOCK_EVENTS } from './events';

// Map category to thumbnail for events beyond the original 6
const CATEGORY_THUMBNAIL: Record<string, string> = {
  Orthodontics: thumbOrthodontics,
  Implants: thumbImplants,
  Cosmetic: thumbCosmetic,
  Radiology: thumbRadiology,
  Pediatric: thumbPediatric,
  Endodontics: thumbEndodontics,
  Surgery: thumbImplants,
  General: thumbRadiology,
};

// Original 6 events keep their specific thumbnails
const FIXED_THUMBNAILS: Record<string, string> = {
  '1': thumbOrthodontics,
  '2': thumbImplants,
  '3': thumbCosmetic,
  '4': thumbRadiology,
  '5': thumbPediatric,
  '6': thumbEndodontics,
};

export function getEventThumbnail(eventId: string): string {
  if (FIXED_THUMBNAILS[eventId]) return FIXED_THUMBNAILS[eventId];
  
  const event = MOCK_EVENTS.find((e) => e.id === eventId);
  if (event) return CATEGORY_THUMBNAIL[event.category] || thumbRadiology;
  
  return thumbRadiology;
}
