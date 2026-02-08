export interface DentalEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  endDate?: string;
  location: string;
  country: string;
  city: string;
  lat: number;
  lng: number;
  category: EventCategory;
  tags: string[];
  image: string;
  speakers: Speaker[];
  attendees: number;
  maxAttendees: number;
  price: string;
  isFeatured: boolean;
  registrationDeadline: string;
  cardType: 'holographic' | 'liquid' | 'portal';
}

export interface Speaker {
  id: string;
  name: string;
  title: string;
  avatar: string;
}

export type EventCategory =
  | 'Orthodontics'
  | 'Implants'
  | 'Cosmetic'
  | 'Endodontics'
  | 'Pediatric'
  | 'Surgery'
  | 'Radiology'
  | 'General';

export const CATEGORY_COLORS: Record<EventCategory, string> = {
  Orthodontics: 'hsl(245, 80%, 67%)',
  Implants: 'hsl(190, 90%, 55%)',
  Cosmetic: 'hsl(330, 70%, 60%)',
  Endodontics: 'hsl(280, 60%, 55%)',
  Pediatric: 'hsl(40, 90%, 60%)',
  Surgery: 'hsl(0, 70%, 55%)',
  Radiology: 'hsl(160, 70%, 50%)',
  General: 'hsl(220, 50%, 60%)',
};

export const MOCK_EVENTS: DentalEvent[] = [
  {
    id: '1',
    title: 'World Orthodontic Congress 2026',
    description: 'The largest gathering of orthodontic professionals worldwide. Featuring breakthrough research, live demonstrations, and networking.',
    date: '2026-04-15',
    endDate: '2026-04-18',
    location: 'Tokyo International Forum',
    country: 'Japan',
    city: 'Tokyo',
    lat: 35.6762,
    lng: 139.6503,
    category: 'Orthodontics',
    tags: ['Research', 'Digital', 'AI', 'Clear Aligners'],
    image: '',
    speakers: [
      { id: 's1', name: 'Dr. Kenji Yamamoto', title: 'Professor of Orthodontics, Tokyo University', avatar: '' },
      { id: 's2', name: 'Dr. Sarah Chen', title: 'Director of Digital Dentistry Lab, MIT', avatar: '' },
    ],
    attendees: 3200,
    maxAttendees: 5000,
    price: '$1,200',
    isFeatured: true,
    registrationDeadline: '2026-03-01',
    cardType: 'holographic',
  },
  {
    id: '2',
    title: 'European Implantology Summit',
    description: 'Cutting-edge implant techniques with hands-on workshops and live surgery broadcasts from Berlin.',
    date: '2026-05-20',
    endDate: '2026-05-23',
    location: 'Charité Hospital Conference Center',
    country: 'Germany',
    city: 'Berlin',
    lat: 52.5200,
    lng: 13.4050,
    category: 'Implants',
    tags: ['Surgery', 'Digital Planning', 'Biomaterials'],
    image: '',
    speakers: [
      { id: 's3', name: 'Prof. Hans Mueller', title: 'Head of Oral Surgery, Charité', avatar: '' },
    ],
    attendees: 1800,
    maxAttendees: 2500,
    price: '$950',
    isFeatured: true,
    registrationDeadline: '2026-04-15',
    cardType: 'liquid',
  },
  {
    id: '3',
    title: 'Smile Design Masterclass',
    description: 'An intimate workshop on aesthetic dentistry, digital smile design, and ceramic restorations.',
    date: '2026-03-10',
    endDate: '2026-03-12',
    location: 'Dubai World Trade Centre',
    country: 'UAE',
    city: 'Dubai',
    lat: 25.2048,
    lng: 55.2708,
    category: 'Cosmetic',
    tags: ['Veneers', 'DSD', 'Photography', 'Ceramics'],
    image: '',
    speakers: [
      { id: 's4', name: 'Dr. Maria Fontana', title: 'Cosmetic Dentistry Pioneer, Milan', avatar: '' },
    ],
    attendees: 450,
    maxAttendees: 600,
    price: '$2,500',
    isFeatured: false,
    registrationDeadline: '2026-02-20',
    cardType: 'portal',
  },
  {
    id: '4',
    title: 'AI in Dentistry Conference',
    description: 'Exploring how artificial intelligence is transforming diagnostics, treatment planning, and patient care.',
    date: '2026-06-05',
    endDate: '2026-06-07',
    location: 'Moscone Center',
    country: 'USA',
    city: 'San Francisco',
    lat: 37.7749,
    lng: -122.4194,
    category: 'Radiology',
    tags: ['AI', 'Machine Learning', 'CBCT', 'Diagnostics'],
    image: '',
    speakers: [
      { id: 's5', name: 'Dr. Alex Rivera', title: 'AI Research Lead, Stanford', avatar: '' },
    ],
    attendees: 2100,
    maxAttendees: 3000,
    price: '$800',
    isFeatured: true,
    registrationDeadline: '2026-05-01',
    cardType: 'holographic',
  },
  {
    id: '5',
    title: 'Pediatric Dentistry Global Forum',
    description: 'Dedicated to advancing children\'s oral health with innovative approaches and family-centered care.',
    date: '2026-07-12',
    endDate: '2026-07-14',
    location: 'Sydney Convention Centre',
    country: 'Australia',
    city: 'Sydney',
    lat: -33.8688,
    lng: 151.2093,
    category: 'Pediatric',
    tags: ['Prevention', 'Behavior Management', 'Sedation'],
    image: '',
    speakers: [
      { id: 's6', name: 'Dr. Emma Walsh', title: 'Pediatric Specialist, Melbourne', avatar: '' },
    ],
    attendees: 900,
    maxAttendees: 1200,
    price: '$650',
    isFeatured: false,
    registrationDeadline: '2026-06-15',
    cardType: 'liquid',
  },
  {
    id: '6',
    title: 'Endodontic Innovation Lab',
    description: 'Hands-on exploration of next-generation root canal techniques, rotary systems, and bioceramic materials.',
    date: '2026-08-22',
    endDate: '2026-08-24',
    location: 'Convention Center São Paulo',
    country: 'Brazil',
    city: 'São Paulo',
    lat: -23.5505,
    lng: -46.6333,
    category: 'Endodontics',
    tags: ['NiTi', 'Bioceramics', '3D Obturation', 'Microscopy'],
    image: '',
    speakers: [
      { id: 's7', name: 'Dr. Carlos Mendez', title: 'Endodontist, São Paulo University', avatar: '' },
    ],
    attendees: 650,
    maxAttendees: 800,
    price: '$550',
    isFeatured: false,
    registrationDeadline: '2026-07-30',
    cardType: 'portal',
  },
];
