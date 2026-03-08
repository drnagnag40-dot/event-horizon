export type JobType = 'full-time' | 'part-time' | 'contract' | 'locum';
export type JobCategory = 'clinical' | 'management' | 'academic' | 'industry' | 'equipment' | 'other';

export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  country: string;
  lat: number;
  lng: number;
  type: JobType;
  category: JobCategory;
  salary?: string;
  description: string;
  requirements: string[];
  contactEmail: string;
  contactPhone?: string;
  website?: string;
  logo?: string;
  isFeatured: boolean;
  isActive: boolean;
  postedAt: string;
  expiresAt: string;
  views: number;
  applications: number;
}

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  'full-time': 'Full-Time',
  'part-time': 'Part-Time',
  'contract': 'Contract',
  'locum': 'Locum',
};

export const JOB_CATEGORY_LABELS: Record<JobCategory, string> = {
  clinical: 'Clinical',
  management: 'Practice Management',
  academic: 'Academic / Research',
  industry: 'Industry / Corporate',
  equipment: 'Equipment & Sales',
  other: 'Other',
};

export const JOB_CATEGORY_COLORS: Record<JobCategory, string> = {
  clinical: 'hsl(217 65% 55%)',
  management: 'hsl(47 81% 56%)',
  academic: 'hsl(168 90% 42%)',
  industry: 'hsl(280 60% 55%)',
  equipment: 'hsl(5 96% 61%)',
  other: 'hsl(220 10% 55%)',
};

// Hex versions for Three.js materials
export const JOB_CATEGORY_HEX: Record<JobCategory, string> = {
  clinical: '#4a8fe7',
  management: '#e2b93b',
  academic: '#13c498',
  industry: '#9b59d0',
  equipment: '#ef4444',
  other: '#8899aa',
};

export const MOCK_JOBS: JobListing[] = [
  {
    id: 'job-1',
    title: 'Associate Dentist \u2013 General Practice',
    company: 'Bright Smile Dental Clinic',
    location: 'London, UK',
    country: 'United Kingdom',
    lat: 51.51,
    lng: -0.13,
    type: 'full-time',
    category: 'clinical',
    salary: '\u00a380,000 \u2013 \u00a3120,000/year',
    description: 'Join a modern, patient-centered practice in central London. We are looking for a motivated associate dentist with a passion for preventive and restorative dentistry. State-of-the-art CBCT, digital scanners, and a supportive team await.',
    requirements: ['GDC registered', '2+ years clinical experience', 'Proficient in composite restorations', 'Excellent patient communication'],
    contactEmail: 'careers@brightsmile.co.uk',
    website: 'https://brightsmile.co.uk',
    isFeatured: true,
    isActive: true,
    postedAt: '2026-03-01',
    expiresAt: '2026-04-30',
    views: 342,
    applications: 28,
  },
  {
    id: 'job-2',
    title: 'Orthodontist \u2013 Invisalign Specialist',
    company: 'AlignPro Orthodontics',
    location: 'Dubai, UAE',
    country: 'United Arab Emirates',
    lat: 25.20,
    lng: 55.27,
    type: 'full-time',
    category: 'clinical',
    salary: '$150,000 \u2013 $220,000/year',
    description: 'Premium orthodontic center in Dubai Marina seeking an experienced Invisalign Diamond provider. Tax-free income, furnished accommodation, and a growing patient base in one of the world\u0027s most dynamic cities.',
    requirements: ['Board-certified Orthodontist', 'Invisalign Diamond/Diamond+ status preferred', '5+ years experience', 'DHA licensure or eligibility'],
    contactEmail: 'hr@alignpro.ae',
    website: 'https://alignpro.ae',
    isFeatured: true,
    isActive: true,
    postedAt: '2026-02-28',
    expiresAt: '2026-04-15',
    views: 567,
    applications: 41,
  },
  {
    id: 'job-3',
    title: 'Practice Manager',
    company: 'Dental Care Group',
    location: 'Sydney, Australia',
    country: 'Australia',
    lat: -33.87,
    lng: 151.21,
    type: 'full-time',
    category: 'management',
    salary: 'AUD 90,000 \u2013 110,000/year',
    description: 'Multi-location dental group seeks a detail-oriented practice manager to oversee daily operations across 3 clinics. Experience with dental software (Dental4Windows or similar), staff management, and compliance is essential.',
    requirements: ['3+ years dental practice management', 'Strong leadership skills', 'Experience with dental billing', 'AHPRA compliance knowledge'],
    contactEmail: 'jobs@dentalcaregroup.com.au',
    isFeatured: false,
    isActive: true,
    postedAt: '2026-03-05',
    expiresAt: '2026-05-05',
    views: 189,
    applications: 15,
  },
  {
    id: 'job-4',
    title: 'Dental Sales Representative \u2013 Implant Systems',
    company: 'ImplantTech Global',
    location: 'Frankfurt, Germany',
    country: 'Germany',
    lat: 50.11,
    lng: 8.68,
    type: 'full-time',
    category: 'equipment',
    salary: '\u20ac55,000 + commission',
    description: 'Drive growth of our premium implant portfolio across the DACH region. Build relationships with key opinion leaders, support clinical demonstrations, and represent ImplantTech at major dental congresses.',
    requirements: ['Dental industry sales experience', 'Fluent in German and English', 'Willingness to travel 60%', 'Knowledge of implant systems'],
    contactEmail: 'talent@implanttech.com',
    website: 'https://implanttech.com',
    isFeatured: false,
    isActive: true,
    postedAt: '2026-03-03',
    expiresAt: '2026-04-20',
    views: 231,
    applications: 12,
  },
  {
    id: 'job-5',
    title: 'Postdoctoral Researcher \u2013 Biomaterials',
    company: 'University of Zurich \u2013 Center of Dental Medicine',
    location: 'Zurich, Switzerland',
    country: 'Switzerland',
    lat: 47.38,
    lng: 8.54,
    type: 'contract',
    category: 'academic',
    salary: 'CHF 80,000 \u2013 95,000/year',
    description: 'Two-year postdoctoral position in the Biomaterials & Technology Research Center. Focus on novel ceramic and polymer-based materials for dental implants. Collaborate with international teams and publish in high-impact journals.',
    requirements: ['PhD in Dental Materials, Bioengineering, or related', 'Publication track record', 'Experience with SEM, XRD, or mechanical testing', 'English fluency required; German a plus'],
    contactEmail: 'research@zzm.uzh.ch',
    website: 'https://zzm.uzh.ch',
    isFeatured: false,
    isActive: true,
    postedAt: '2026-02-20',
    expiresAt: '2026-05-31',
    views: 145,
    applications: 8,
  },
  {
    id: 'job-6',
    title: 'Locum Dental Hygienist',
    company: 'TempDent Staffing',
    location: 'Toronto, Canada',
    country: 'Canada',
    lat: 43.65,
    lng: -79.38,
    type: 'locum',
    category: 'clinical',
    salary: 'CAD 55 \u2013 70/hour',
    description: 'Flexible locum opportunities across the Greater Toronto Area. Choose your schedule and work in top-rated practices. We handle credentialing, malpractice, and placement.',
    requirements: ['CDHO registered', 'Current CPR certification', 'Min 1 year clinical experience', 'Own transportation preferred'],
    contactEmail: 'locum@tempdent.ca',
    website: 'https://tempdent.ca',
    isFeatured: false,
    isActive: true,
    postedAt: '2026-03-06',
    expiresAt: '2026-06-06',
    views: 98,
    applications: 22,
  },
];

export function getStoredJobs(): JobListing[] {
  try {
    const stored = localStorage.getItem('admin-jobs');
    if (stored) {
      const parsed = JSON.parse(stored) as JobListing[];
      // If stored data is missing lat/lng (old format), replace with fresh defaults
      if (parsed.length > 0 && parsed[0].lat == null) {
        localStorage.removeItem('admin-jobs');
        return MOCK_JOBS;
      }
      return parsed;
    }
  } catch {}
  return MOCK_JOBS;
}

export function saveStoredJobs(jobs: JobListing[]) {
  localStorage.setItem('admin-jobs', JSON.stringify(jobs));
}
