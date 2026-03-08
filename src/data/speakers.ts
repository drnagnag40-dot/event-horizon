import { MOCK_EVENTS, DentalEvent, EventCategory } from './events';

import avatarNanda from '@/assets/speakers/ravindra-nanda.jpg';
import avatarLudwig from '@/assets/speakers/bjorn-ludwig.jpg';
import avatarLang from '@/assets/speakers/niklaus-lang.jpg';
import avatarBuser from '@/assets/speakers/daniel-buser.jpg';
import avatarCoachman from '@/assets/speakers/christian-coachman.jpg';
import avatarGambarini from '@/assets/speakers/gianluca-gambarini.jpg';
import avatarTsolakis from '@/assets/speakers/antonis-tsolakis.jpg';
import avatarChung from '@/assets/speakers/mankyo-chung.jpg';
import avatarAghaloo from '@/assets/speakers/tara-aghaloo.jpg';
import avatarGurel from '@/assets/speakers/galip-gurel.jpg';
import avatarAlvetro from '@/assets/speakers/lisa-alvetro.jpg';

export interface SpeakerProfile {
  id: string;
  name: string;
  title: string;
  avatar: string;
  bio: string;
  specialty: EventCategory;
  topics: string[];
  socialLinks: {
    linkedin?: string;
    twitter?: string;
    website?: string;
  };
  isFeatured: boolean;
}

// Rich speaker profiles — cross-referenced with event speaker IDs
export const SPEAKER_PROFILES: SpeakerProfile[] = [
  {
    id: 's1',
    name: 'Prof. Ravindra Nanda',
    title: 'WFO Past President, University of Connecticut',
    avatar: avatarNanda,
    bio: 'A world-renowned orthodontist with over 40 years of academic and clinical experience. Prof. Nanda has authored 15+ textbooks and published 400+ peer-reviewed articles on biomechanics and clear aligner therapy.',
    specialty: 'Orthodontics',
    topics: ['Biomechanics', 'Clear Aligners', 'Treatment Planning'],
    socialLinks: { linkedin: 'https://linkedin.com/in/ravindra-nanda', website: 'https://orthodontics.uconn.edu' },
    isFeatured: true,
  },
  {
    id: 's2',
    name: 'Dr. Björn Ludwig',
    title: 'TAD & Skeletal Anchorage Pioneer, Germany',
    avatar: avatarLudwig,
    bio: 'Leading expert in temporary anchorage devices and skeletal anchorage. Dr. Ludwig runs a private orthodontic practice in Germany and lectures internationally on mini-screw-assisted expansion.',
    specialty: 'Orthodontics',
    topics: ['Skeletal Anchorage', 'TADs', 'MARPE'],
    socialLinks: { linkedin: 'https://linkedin.com/in/bjorn-ludwig' },
    isFeatured: false,
  },
  {
    id: 's3',
    name: 'Prof. Niklaus Lang',
    title: 'Honorary President, EAO',
    avatar: avatarLang,
    bio: 'One of the most cited researchers in periodontology and implant dentistry. Prof. Lang has shaped modern implant protocols through decades of landmark clinical studies at the University of Bern.',
    specialty: 'Implants',
    topics: ['Osseointegration', 'Peri-implantitis', 'Evidence-Based Implantology'],
    socialLinks: { linkedin: 'https://linkedin.com/in/niklaus-lang' },
    isFeatured: true,
  },
  {
    id: 's3b',
    name: 'Prof. Daniel Buser',
    title: 'EAO Scientific Chair, University of Bern',
    avatar: avatarBuser,
    bio: 'Internationally recognized for his work on guided bone regeneration and early implant placement. Prof. Buser has mentored a generation of implant surgeons through his residency programs.',
    specialty: 'Implants',
    topics: ['GBR', 'Early Implant Placement', 'Digital Surgery'],
    socialLinks: { linkedin: 'https://linkedin.com/in/daniel-buser' },
    isFeatured: true,
  },
  {
    id: 's4',
    name: 'Dr. Christian Coachman',
    title: 'Founder & CEO, Digital Smile Design',
    avatar: avatarCoachman,
    bio: 'Visionary behind the Digital Smile Design concept that revolutionized cosmetic dentistry workflow. Dr. Coachman bridges the gap between dental artistry and digital technology through his globally adopted DSD protocol.',
    specialty: 'Cosmetic',
    topics: ['Digital Smile Design', 'Veneer Planning', 'Photography'],
    socialLinks: { linkedin: 'https://linkedin.com/in/christian-coachman', website: 'https://digitalsmiledesign.com', twitter: 'https://twitter.com/coaborachman' },
    isFeatured: true,
  },
  {
    id: 's5',
    name: 'Prof. Gianluca Gambarini',
    title: 'Endodontic Innovator, Sapienza University of Rome',
    avatar: avatarGambarini,
    bio: 'Pioneering researcher in rotary endodontics and nickel-titanium file metallurgy. Prof. Gambarini has contributed to shaping modern root canal instrumentation techniques used worldwide.',
    specialty: 'Endodontics',
    topics: ['NiTi Files', 'Rotary Endodontics', 'Canal Shaping'],
    socialLinks: { linkedin: 'https://linkedin.com/in/gianluca-gambarini' },
    isFeatured: false,
  },
  {
    id: 's6',
    name: 'Dr. Antonis The Tsolakis',
    title: 'Chair of Orthodontics, National University of Athens',
    avatar: avatarTsolakis,
    bio: 'Renowned for integrating CBCT imaging into orthodontic diagnostics. Dr. Tsolakis bridges radiology and orthodontics through his research on 3D treatment planning and airway assessment.',
    specialty: 'Radiology',
    topics: ['CBCT', '3D Imaging', 'Airway Analysis'],
    socialLinks: { linkedin: 'https://linkedin.com/in/antonis-tsolakis' },
    isFeatured: false,
  },
  {
    id: 's7',
    name: 'Dr. Man-Kyo Chung',
    title: 'Director, Yonsei Pediatric Dental Center, Seoul',
    avatar: avatarChung,
    bio: 'Leading voice in pediatric sedation dentistry and behavior management. Dr. Chung has trained thousands of pediatric dentists across Asia on minimally invasive approaches for young patients.',
    specialty: 'Pediatric',
    topics: ['Pediatric Sedation', 'Behavior Management', 'Minimally Invasive'],
    socialLinks: { linkedin: 'https://linkedin.com/in/mankyo-chung' },
    isFeatured: false,
  },
  {
    id: 's8',
    name: 'Prof. Tara Aghaloo',
    title: 'Oral Surgery, UCLA School of Dentistry',
    avatar: avatarAghaloo,
    bio: 'Expert in bone grafting, dental implant placement, and medication-related osteonecrosis. Prof. Aghaloo is a prolific researcher and educator in oral and maxillofacial surgery.',
    specialty: 'Surgery',
    topics: ['Bone Grafting', 'MRONJ', 'Implant Surgery'],
    socialLinks: { linkedin: 'https://linkedin.com/in/tara-aghaloo', website: 'https://dentistry.ucla.edu' },
    isFeatured: true,
  },
  {
    id: 's9',
    name: 'Dr. Galip Gürel',
    title: 'Aesthetic Dentistry Pioneer, Istanbul',
    avatar: avatarGurel,
    bio: 'Author of "The Science and Art of Porcelain Laminate Veneers" and creator of the APT technique. Dr. Gürel is one of the most influential cosmetic dentists in the world.',
    specialty: 'Cosmetic',
    topics: ['Porcelain Veneers', 'APT Technique', 'Aesthetic Analysis'],
    socialLinks: { linkedin: 'https://linkedin.com/in/galip-gurel', twitter: 'https://twitter.com/galipgurel' },
    isFeatured: true,
  },
  {
    id: 's10',
    name: 'Dr. Lisa Alvetro',
    title: 'AAO Board Trustee, Private Practice, Ohio',
    avatar: avatarAlvetro,
    bio: 'Acclaimed for her work in interdisciplinary orthodontics and practice management. Dr. Alvetro combines clinical excellence with thought leadership on the business of orthodontics.',
    specialty: 'General',
    topics: ['Practice Management', 'Interdisciplinary Treatment', 'Digital Orthodontics'],
    socialLinks: { linkedin: 'https://linkedin.com/in/lisa-alvetro' },
    isFeatured: false,
  },
];

/** Load speakers from localStorage (admin-managed) or fall back to defaults */
export function getStoredSpeakers(): SpeakerProfile[] {
  try {
    const stored = localStorage.getItem('admin-speakers');
    if (stored) return JSON.parse(stored);
  } catch {}
  return SPEAKER_PROFILES;
}

/** Load events from localStorage or fall back to defaults */
function getStoredEvents(): DentalEvent[] {
  try {
    const stored = localStorage.getItem('admin-events');
    if (stored) return JSON.parse(stored);
  } catch {}
  return MOCK_EVENTS;
}

/** Get all events a speaker is participating in */
export function getSpeakerEvents(speakerId: string): DentalEvent[] {
  return getStoredEvents().filter(event =>
    event.speakers.some(s => s.id === speakerId)
  );
}

/** Get unique specialties from all speakers */
export function getAllSpecialties(): EventCategory[] {
  const speakers = getStoredSpeakers();
  const set = new Set(speakers.map(s => s.specialty));
  return Array.from(set);
}
