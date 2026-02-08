import thumbOrthodontics from '@/assets/thumbnails/event-orthodontics.jpg';
import thumbImplants from '@/assets/thumbnails/event-implants.jpg';
import thumbCosmetic from '@/assets/thumbnails/event-cosmetic.jpg';
import thumbRadiology from '@/assets/thumbnails/event-radiology.jpg';
import thumbPediatric from '@/assets/thumbnails/event-pediatric.jpg';
import thumbEndodontics from '@/assets/thumbnails/event-endodontics.jpg';

export const EVENT_THUMBNAILS: Record<string, string> = {
  '1': thumbOrthodontics,
  '2': thumbImplants,
  '3': thumbCosmetic,
  '4': thumbRadiology,
  '5': thumbPediatric,
  '6': thumbEndodontics,
};

export function getEventThumbnail(eventId: string): string {
  return EVENT_THUMBNAILS[eventId] || '';
}
