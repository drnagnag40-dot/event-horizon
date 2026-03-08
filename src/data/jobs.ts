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
    title: 'Orthodontist – Clear Aligner Specialist',
    company: 'Western Dental & Orthodontics',
    location: 'Los Angeles, CA',
    country: 'United States',
    lat: 34.05,
    lng: -118.24,
    type: 'full-time',
    category: 'clinical',
    salary: '$280,000 – $400,000/year',
    description: 'Join one of California\'s largest dental groups. Perform a variety of orthodontic procedures on children and adult patients. In addition to Twin Brackets, patients have the option of clear aligners with our brand, Clear Arc®. Full benefits package, malpractice coverage, and CE allowance included.',
    requirements: ['Board-certified or board-eligible Orthodontist', 'State dental license in CA', 'Clear aligner experience preferred', 'Strong patient communication skills'],
    contactEmail: 'careers@westerndental.com',
    website: 'https://westerndental.com',
    isFeatured: true,
    isActive: true,
    postedAt: '2026-03-01',
    expiresAt: '2026-04-30',
    views: 1247,
    applications: 89,
  },
  {
    id: 'job-2',
    title: 'Periodontist – Implant Center',
    company: 'Bedi Dental Group',
    location: 'Worcester, MA',
    country: 'United States',
    lat: 42.26,
    lng: -71.80,
    type: 'full-time',
    category: 'clinical',
    salary: '$300,000 – $450,000/year',
    description: 'Seeking an experienced Periodontist to join our multi-specialty group practice. Focus on implant placement, guided bone regeneration, and soft-tissue grafting. State-of-the-art CBCT, digital workflow, and a dedicated surgical suite await. Mentorship opportunities available for recent graduates.',
    requirements: ['ADA-recognized periodontics residency', 'Board-certified or board-eligible', 'Implant placement experience (Nobel, Straumann, or similar)', 'MA dental license or eligibility'],
    contactEmail: 'hr@bedidental.com',
    website: 'https://bedidental.com',
    isFeatured: true,
    isActive: true,
    postedAt: '2026-02-20',
    expiresAt: '2026-04-15',
    views: 834,
    applications: 52,
  },
  {
    id: 'job-3',
    title: 'Endodontist',
    company: 'Sonrava Health (Perfect Teeth)',
    location: 'Loveland, CO',
    country: 'United States',
    lat: 40.40,
    lng: -105.07,
    type: 'full-time',
    category: 'clinical',
    salary: '$250,000 – $350,000/year',
    description: 'Sonrava Health is seeking a Board-Eligible or Board-Certified Endodontist. Enjoy a flexible schedule at one of our modern practices with advanced microscopy and CBCT technology. We offer competitive compensation, full benefits, malpractice insurance, and CE reimbursement up to $3,000/year.',
    requirements: ['Endodontics residency completion', 'Proficiency with rotary instrumentation & microscope', 'CO dental license or eligibility', '2+ years clinical endo experience preferred'],
    contactEmail: 'talent@sonravahealth.com',
    website: 'https://sonravahealth.com',
    isFeatured: false,
    isActive: true,
    postedAt: '2026-03-04',
    expiresAt: '2026-05-15',
    views: 562,
    applications: 31,
  },
  {
    id: 'job-4',
    title: 'Registered Dental Hygienist',
    company: 'Cleveland Clinic Abu Dhabi',
    location: 'Abu Dhabi, UAE',
    country: 'United Arab Emirates',
    lat: 24.45,
    lng: 54.65,
    type: 'full-time',
    category: 'clinical',
    salary: '$55,000 – $75,000/year (tax-free)',
    description: 'Cleveland Clinic Abu Dhabi is hiring Registered Dental Hygienists. Work in a world-class JCI-accredited facility. Tax-free salary, furnished accommodation, annual flights home, health insurance, and 30 days paid leave. Treat a diverse international patient base in a state-of-the-art dental department.',
    requirements: ['Dental Hygiene degree from accredited institution', '3+ years clinical experience', 'Current CPR/BLS certification', 'DOH Abu Dhabi license or eligibility'],
    contactEmail: 'recruitment@clevelandclinicabudhabi.ae',
    website: 'https://clevelandclinicabudhabi.ae',
    isFeatured: true,
    isActive: true,
    postedAt: '2026-02-28',
    expiresAt: '2026-05-31',
    views: 2103,
    applications: 148,
  },
  {
    id: 'job-5',
    title: 'Associate Dentist – General Practice',
    company: 'Dental Care Group',
    location: 'Sydney, Australia',
    country: 'Australia',
    lat: -33.87,
    lng: 151.21,
    type: 'full-time',
    category: 'clinical',
    salary: 'AUD 150,000 – 250,000/year',
    description: 'Multi-location dental group across greater Sydney is seeking a motivated associate dentist. Modern practices with CEREC, digital scanners, and CBCT. Supportive team environment, mentorship from experienced practitioners, and clear pathway to partnership. Visa sponsorship available for qualified candidates.',
    requirements: ['AHPRA registered or eligible', '2+ years post-grad clinical experience', 'Proficient in composite restorations & molar endo', 'Strong commitment to patient-centered care'],
    contactEmail: 'jobs@dentalcaregroup.com.au',
    website: 'https://dentalcaregroup.com.au',
    isFeatured: false,
    isActive: true,
    postedAt: '2026-03-05',
    expiresAt: '2026-05-05',
    views: 678,
    applications: 42,
  },
  {
    id: 'job-6',
    title: 'Dental Associate – NHS & Private',
    company: 'Dental Jobs Group',
    location: 'Birmingham, UK',
    country: 'United Kingdom',
    lat: 52.48,
    lng: -1.89,
    type: 'full-time',
    category: 'clinical',
    salary: '£80,000 – £130,000/year',
    description: 'Mixed NHS and private dental practice in Birmingham seeking an enthusiastic associate. Well-established patient list with high private uptake. Itero scanner, digital X-rays, and on-site lab. Supportive principal and experienced nursing team. Excellent transport links and free parking.',
    requirements: ['GDC registered', 'NHS performer number', '1+ years UK clinical experience', 'Interest in cosmetic & restorative dentistry'],
    contactEmail: 'recruitment@dentaljobsgroup.co.uk',
    website: 'https://dentaljobsgroup.co.uk',
    isFeatured: false,
    isActive: true,
    postedAt: '2026-03-06',
    expiresAt: '2026-04-20',
    views: 445,
    applications: 28,
  },
  {
    id: 'job-7',
    title: 'Dental Implant Sales Manager – DACH Region',
    company: 'Straumann Group',
    location: 'Basel, Switzerland',
    country: 'Switzerland',
    lat: 47.56,
    lng: 7.59,
    type: 'full-time',
    category: 'equipment',
    salary: 'CHF 110,000 – 140,000 + bonus',
    description: 'Lead the sales strategy for premium implant and digital solutions across Germany, Austria, and Switzerland. Build relationships with key opinion leaders, drive congress engagement, and manage a team of 8 field representatives. Join the global leader in implant dentistry.',
    requirements: ['5+ years dental industry sales experience', 'Proven team leadership', 'Fluent German and English', 'Willingness to travel 50%'],
    contactEmail: 'careers@straumann.com',
    website: 'https://straumann.com',
    isFeatured: false,
    isActive: true,
    postedAt: '2026-03-02',
    expiresAt: '2026-04-30',
    views: 389,
    applications: 19,
  },
  {
    id: 'job-8',
    title: 'Postdoctoral Researcher – Digital Dentistry',
    company: 'Charité – Universitätsmedizin Berlin',
    location: 'Berlin, Germany',
    country: 'Germany',
    lat: 52.52,
    lng: 13.41,
    type: 'contract',
    category: 'academic',
    salary: '€58,000 – €72,000/year (TV-L E13)',
    description: 'Two-year postdoctoral position in the Department of Prosthodontics, focusing on CAD/CAM workflows, 3D-printed dental prostheses, and AI-assisted treatment planning. Access to cutting-edge lab facilities and collaboration with international research partners. Opportunity to pursue Habilitation.',
    requirements: ['PhD in Dental Sciences, Bioengineering, or related field', 'Publication record in peer-reviewed journals', 'Experience with CAD/CAM or 3D printing', 'English required; German a plus'],
    contactEmail: 'dental-research@charite.de',
    website: 'https://charite.de',
    isFeatured: false,
    isActive: true,
    postedAt: '2026-02-15',
    expiresAt: '2026-05-31',
    views: 231,
    applications: 14,
  },
  {
    id: 'job-9',
    title: 'Practice Manager – Multi-Site DSO',
    company: 'Great Expressions Dental Centers',
    location: 'Atlanta, GA',
    country: 'United States',
    lat: 33.75,
    lng: -84.39,
    type: 'full-time',
    category: 'management',
    salary: '$75,000 – $95,000/year + bonus',
    description: 'Oversee day-to-day operations across 3 dental offices in the greater Atlanta metro. Manage scheduling, billing, staff coordination, compliance, and patient experience KPIs. Report directly to the Regional VP. Great Expressions is one of the largest DSOs in the US with 300+ locations.',
    requirements: ['3+ years dental office management experience', 'Experience with Dentrix or Eaglesoft', 'Strong leadership & P&L awareness', 'AADOM membership preferred'],
    contactEmail: 'careers@greatexpressions.com',
    website: 'https://greatexpressions.com',
    isFeatured: false,
    isActive: true,
    postedAt: '2026-03-07',
    expiresAt: '2026-04-30',
    views: 312,
    applications: 37,
  },
  {
    id: 'job-10',
    title: 'Locum Dental Hygienist',
    company: 'Dental In Jobs',
    location: 'Vancouver, Canada',
    country: 'Canada',
    lat: 49.28,
    lng: -123.12,
    type: 'locum',
    category: 'clinical',
    salary: 'CAD 55 – 75/hour',
    description: 'Flexible locum hygienist opportunities across Metro Vancouver and the Fraser Valley. Choose your schedule — day, evening, or weekend shifts available. We match you with top-rated practices. Credentialing, malpractice insurance, and placement are all handled for you.',
    requirements: ['CDHBC registered in good standing', 'Current CPR certification', 'Minimum 1 year clinical experience', 'Own transportation preferred'],
    contactEmail: 'locum@dentalinjobs.com',
    website: 'https://dentalinjobs.com',
    isFeatured: false,
    isActive: true,
    postedAt: '2026-03-06',
    expiresAt: '2026-06-06',
    views: 198,
    applications: 44,
  },
  {
    id: 'job-11',
    title: 'Pediatric Dentist',
    company: 'Benevis (Allington Dental & Braces)',
    location: 'Houston, TX',
    country: 'United States',
    lat: 29.76,
    lng: -95.37,
    type: 'full-time',
    category: 'clinical',
    salary: '$220,000 – $320,000/year',
    description: 'Work for a company truly making the world a happier place, one smile at a time. Benevis creates over a million smiles a year in underserved communities. Seeking a compassionate pediatric dentist to provide comprehensive care for children. Full malpractice, 401k match, and $20k sign-on bonus.',
    requirements: ['Pediatric Dentistry residency completion', 'TX state dental license', 'Experience with sedation dentistry preferred', 'Bilingual (Spanish) a plus'],
    contactEmail: 'recruiting@benevis.com',
    website: 'https://benevis.com',
    isFeatured: true,
    isActive: true,
    postedAt: '2026-02-25',
    expiresAt: '2026-04-30',
    views: 956,
    applications: 63,
  },
  {
    id: 'job-12',
    title: 'Cosmetic Dentist – Veneer Specialist',
    company: 'The Smilist Management',
    location: 'New York, NY',
    country: 'United States',
    lat: 40.71,
    lng: -74.01,
    type: 'full-time',
    category: 'clinical',
    salary: '$200,000 – $350,000/year',
    description: 'High-end cosmetic practice in Manhattan seeking a skilled veneer and smile design specialist. Patients travel from across the US and internationally. Full digital workflow with DSD, intraoral scanners, and in-house lab. Marketing team drives patient acquisition — you focus on the artistry.',
    requirements: ['5+ years cosmetic dentistry experience', 'DSD or similar smile design certification', 'Portfolio of veneer cases required', 'NY dental license'],
    contactEmail: 'talent@thesmilist.com',
    website: 'https://thesmilist.com',
    isFeatured: false,
    isActive: true,
    postedAt: '2026-03-03',
    expiresAt: '2026-05-15',
    views: 723,
    applications: 35,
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
