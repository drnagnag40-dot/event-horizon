export interface Partner {
  id: string;
  name: string;
  logo: string; // base64 data URL or external URL
  url?: string;
}

export const DEFAULT_PARTNERS: Partner[] = [
  { id: 'p1', name: 'DentaCorp', logo: '', url: 'https://example.com' },
  { id: 'p2', name: 'OrthoTech', logo: '', url: 'https://example.com' },
  { id: 'p3', name: 'SmilePro', logo: '', url: 'https://example.com' },
  { id: 'p4', name: 'ImplantX', logo: '', url: 'https://example.com' },
  { id: 'p5', name: 'RadiDent', logo: '', url: 'https://example.com' },
  { id: 'p6', name: 'PedoDent', logo: '', url: 'https://example.com' },
];
