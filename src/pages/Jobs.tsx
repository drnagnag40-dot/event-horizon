import { useState, useMemo, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Search, MapPin, Briefcase, Clock, Star, X, ExternalLink, Mail, Building2, DollarSign, ChevronRight, ArrowLeft, Globe, Heart } from 'lucide-react';
import { getStoredJobs, JobListing, JobType, JobCategory, JOB_TYPE_LABELS, JOB_CATEGORY_LABELS, JOB_CATEGORY_COLORS } from '@/data/jobs';
import { useDiscoveredJobs } from '@/hooks/useDiscoveredContent';
import { jobPostingJsonLd, breadcrumbJsonLd, collectionPageJsonLd } from '@/components/SEO';
import { JOB_CATEGORY_THUMBNAILS } from '@/data/jobThumbnails';
import { useJobFavorites } from '@/hooks/useJobFavorites';
import SavedJobsPanel from '@/components/SavedJobsPanel';
import SEO from '@/components/SEO';
import Navbar from '@/components/Navbar';
import CinematicFooter from '@/components/CinematicFooter';
import Breadcrumbs from '@/components/Breadcrumbs';

const JobsGlobeView = lazy(() => import('@/components/JobsGlobeView'));

export default function Jobs() {
  const discovered = useDiscoveredJobs();
  const jobs = useMemo(() => [...getStoredJobs(), ...discovered].filter(j => j.isActive), [discovered]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<JobCategory | 'all'>('all');
  const [selectedType, setSelectedType] = useState<JobType | 'all'>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'featured'>('newest');
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null);
  const [globeOpen, setGlobeOpen] = useState(false);
  const [savedPanelOpen, setSavedPanelOpen] = useState(false);

  const { toggleFavorite, isFavorite, count: favCount } = useJobFavorites();

  const countries = useMemo(() => {
    const set = new Set<string>();
    jobs.forEach(j => j.country && set.add(j.country));
    return Array.from(set).sort();
  }, [jobs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = jobs.filter(j => {
      const matchSearch = !q || j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q) || j.location.toLowerCase().includes(q) || j.country.toLowerCase().includes(q);
      const matchCategory = selectedCategory === 'all' || j.category === selectedCategory;
      const matchType = selectedType === 'all' || j.type === selectedType;
      const matchCountry = selectedCountry === 'all' || j.country === selectedCountry;
      return matchSearch && matchCategory && matchType && matchCountry;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'featured') return Number(b.isFeatured) - Number(a.isFeatured) || new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
      return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
    });
  }, [jobs, search, selectedCategory, selectedType, selectedCountry, sortBy]);

  const featuredJobs = filtered.filter(j => j.isFeatured);
  const regularJobs = filtered.filter(j => !j.isFeatured);

  const savedJobs = useMemo(() => jobs.filter(j => isFavorite(j.id)), [jobs, isFavorite]);

  return (
    <>
      <SEO
        title="Dental Jobs — Find Dental Careers Worldwide"
        description="Browse 100+ dental job opportunities: clinical positions, practice management, academic research, and industry roles across 30+ countries."
        canonical="https://eventadent.lovable.app/jobs"
        keywords="dental jobs, dentist careers, dental hygienist jobs, dental practice manager, dental industry careers, orthodontist positions"
        jsonLd={[
          collectionPageJsonLd({ name: 'Dental Job Board', description: 'Find dental careers worldwide', url: 'https://eventadent.lovable.app/jobs', itemCount: jobs.length }),
          breadcrumbJsonLd([{ name: 'Home', url: 'https://eventadent.lovable.app' }, { name: 'Jobs', url: 'https://eventadent.lovable.app/jobs' }]),
          ...(featuredJobs.slice(0, 5).map(j => jobPostingJsonLd(j))),
        ]}
      />
      <Navbar onSearchClick={() => {}} onMapClick={() => {}} />

      <div className="min-h-screen bg-background pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Header */}
          <motion.div className="text-center mb-10" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to Events
            </Link>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-3">
              Dental Job Board
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Find your next opportunity in dentistry — from clinical positions to research, management, and industry roles worldwide.
            </p>
            <div className="mt-4 flex items-center justify-center gap-3 text-sm text-muted-foreground flex-wrap">
              <span className="px-3 py-1 rounded-full bg-muted/50 border border-border/50">{jobs.length} active listings</span>
              <span className="px-3 py-1 rounded-full bg-secondary/20 border border-secondary/30 text-secondary-foreground">
                <Star className="w-3 h-3 inline mr-1" />{featuredJobs.length} featured
              </span>
              <motion.button
                onClick={() => setSavedPanelOpen(true)}
                className="px-4 py-1.5 rounded-full bg-destructive/10 border border-destructive/30 text-destructive text-sm font-medium flex items-center gap-1.5 hover:bg-destructive/20 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Heart className="w-3.5 h-3.5" fill={favCount > 0 ? 'currentColor' : 'none'} />
                {favCount} Saved
              </motion.button>
              <motion.button
                onClick={() => setGlobeOpen(true)}
                className="px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-primary text-sm font-medium flex items-center gap-1.5 hover:bg-primary/20 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Globe className="w-3.5 h-3.5" /> Globe View
              </motion.button>
            </div>
          </motion.div>

          {/* Search & Filters */}
          <motion.div className="mb-8 space-y-4 glass-card rounded-2xl p-4 sm:p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by title, company, or location…"
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors"
              />
              {search && (
                <button onClick={() => setSearch('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted/50">
                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="text-xs text-muted-foreground self-center mr-1">Category:</span>
              {(['all', ...Object.keys(JOB_CATEGORY_LABELS)] as (JobCategory | 'all')[]).map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${selectedCategory === cat ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-muted-foreground hover:border-primary/50'}`}
                >
                  {cat === 'all' ? 'All' : JOB_CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="text-xs text-muted-foreground self-center mr-1">Type:</span>
              {(['all', ...Object.keys(JOB_TYPE_LABELS)] as (JobType | 'all')[]).map(type => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${selectedType === type ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-muted-foreground hover:border-primary/50'}`}
                >
                  {type === 'all' ? 'All' : JOB_TYPE_LABELS[type]}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="text-xs text-muted-foreground self-center mr-1">Country:</span>
              <button
                onClick={() => setSelectedCountry('all')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${selectedCountry === 'all' ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-muted-foreground hover:border-primary/50'}`}
              >
                All
              </button>
              {countries.map(country => (
                <button
                  key={country}
                  onClick={() => setSelectedCountry(country)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${selectedCountry === country ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-muted-foreground hover:border-primary/50'}`}
                >
                  {country}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-3 flex-wrap pt-1 border-t border-border/40">
              <p className="text-xs text-muted-foreground">
                {filtered.length} {filtered.length === 1 ? 'job' : 'jobs'} found
              </p>
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                Sort by
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value as 'newest' | 'featured')}
                  className="px-2.5 py-1.5 rounded-lg bg-card border border-border text-foreground text-xs outline-none focus:border-primary/50 transition-colors"
                >
                  <option value="newest">Newest first</option>
                  <option value="featured">Featured first</option>
                </select>
              </label>
            </div>
          </motion.div>

          {/* Job Listings */}
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-lg">No jobs match your criteria.</p>
              <p className="text-sm">Try adjusting your filters or search terms.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {featuredJobs.length > 0 && (
                <h2 className="font-display text-xl font-semibold text-foreground sr-only">Featured jobs</h2>
              )}
              {featuredJobs.map((job, i) => (
                <JobCard key={job.id} job={job} index={i} onSelect={setSelectedJob} featured isFavorite={isFavorite(job.id)} onToggleFavorite={toggleFavorite} />
              ))}
              <h2 className="font-display text-xl font-semibold text-foreground sr-only">All open positions</h2>
              {regularJobs.map((job, i) => (
                <JobCard key={job.id} job={job} index={i + featuredJobs.length} onSelect={setSelectedJob} isFavorite={isFavorite(job.id)} onToggleFavorite={toggleFavorite} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Job Detail Modal */}
      <AnimatePresence>
        {selectedJob && (
          <JobDetailModal
            job={selectedJob}
            onClose={() => setSelectedJob(null)}
            isFavorite={isFavorite(selectedJob.id)}
            onToggleFavorite={toggleFavorite}
          />
        )}
      </AnimatePresence>

      {/* Globe View */}
      <AnimatePresence>
        {globeOpen && (
          <Suspense fallback={<div className="fixed inset-0 z-30 bg-background flex items-center justify-center"><div className="text-muted-foreground">Loading globe...</div></div>}>
            <JobsGlobeView
              jobs={jobs}
              onClose={() => setGlobeOpen(false)}
              onJobSelect={(job) => { setGlobeOpen(false); setSelectedJob(job); }}
            />
          </Suspense>
        )}
      </AnimatePresence>

      {/* Saved Jobs Panel */}
      <SavedJobsPanel
        open={savedPanelOpen}
        onOpenChange={setSavedPanelOpen}
        savedJobs={savedJobs}
        onRemove={toggleFavorite}
        onSelect={(job) => setSelectedJob(job)}
      />

      <CinematicFooter />
    </>
  );
}

function JobCard({ job, index, onSelect, featured, isFavorite, onToggleFavorite }: {
  job: JobListing; index: number; onSelect: (j: JobListing) => void; featured?: boolean;
  isFavorite: boolean; onToggleFavorite: (id: string, title?: string) => void;
}) {
  const catColor = JOB_CATEGORY_COLORS[job.category];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      onClick={() => onSelect(job)}
      className={`group cursor-pointer rounded-2xl border p-5 sm:p-6 transition-all hover:shadow-lg ${featured ? 'border-secondary/40 bg-secondary/5 hover:border-secondary/60' : 'border-border bg-card hover:border-primary/30'}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
         <div
            className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 overflow-hidden border border-border/40 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:border-primary/40"
            style={{ backgroundColor: catColor + '18' }}
          >
            <img src={JOB_CATEGORY_THUMBNAILS[job.category]} alt={JOB_CATEGORY_LABELS[job.category]} className="w-10 h-10 object-contain drop-shadow-md transition-transform duration-300 group-hover:rotate-6" />
          </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-display font-semibold text-foreground group-hover:text-primary transition-colors">
                  {job.title}
                </h3>
                {featured && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-secondary/20 text-secondary border border-secondary/30">
                    ★ FEATURED
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">{job.company}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <motion.button
                onClick={(e) => { e.stopPropagation(); onToggleFavorite(job.id, job.title); }}
                className="p-2 rounded-full hover:bg-destructive/10 transition-colors"
                whileTap={{ scale: 0.8 }}
                title={isFavorite ? 'Remove from saved' : 'Save job'}
                aria-label={isFavorite ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
                aria-pressed={isFavorite}
              >
                <Heart
                  className={`w-4 h-4 transition-colors ${isFavorite ? 'text-destructive fill-destructive' : 'text-muted-foreground'}`}
                />
              </motion.button>
              <ChevronRight className="w-4 h-4 text-muted-foreground mt-0.5 group-hover:text-primary transition-colors" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location}</span>
            <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" /> {JOB_TYPE_LABELS[job.type]}</span>
            <span className="px-2 py-0.5 rounded-full border border-border" style={{ borderColor: catColor + '44', color: catColor }}>
              {JOB_CATEGORY_LABELS[job.category]}
            </span>
            {job.salary && <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" /> {job.salary}</span>}
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(job.postedAt).toLocaleDateString()}</span>
          </div>

          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{job.description}</p>
        </div>
      </div>
    </motion.div>
  );
}

function JobDetailModal({ job, onClose, isFavorite, onToggleFavorite }: {
  job: JobListing; onClose: () => void; isFavorite: boolean; onToggleFavorite: (id: string, title?: string) => void;
}) {
  const catColor = JOB_CATEGORY_COLORS[job.category];

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 pb-8 px-4 overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl z-10"
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.97 }}
        transition={{ duration: 0.3 }}
      >
        <div className="p-6 sm:p-8">
          {/* Top actions */}
          <div className="absolute top-4 right-4 flex items-center gap-1">
            <motion.button
              onClick={() => onToggleFavorite(job.id, job.title)}
              className="p-2 rounded-full hover:bg-destructive/10 transition-colors"
              whileTap={{ scale: 0.8 }}
              title={isFavorite ? 'Remove from saved' : 'Save job'}
              aria-label={isFavorite ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
              aria-pressed={isFavorite}
            >
              <Heart className={`w-5 h-5 transition-colors ${isFavorite ? 'text-destructive fill-destructive' : 'text-muted-foreground'}`} />
            </motion.button>
            <button onClick={onClose} aria-label="Close job details" className="p-2 rounded-full hover:bg-muted/50 transition-colors">
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>

          {/* Breadcrumb */}
          <Breadcrumbs
            items={[
              { label: 'Jobs', href: '/jobs' },
              { label: JOB_CATEGORY_LABELS[job.category] },
              { label: job.title },
            ]}
            className="mb-4"
          />

          {/* Header */}
          <div className="flex items-start gap-4 mb-6">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 overflow-hidden border border-border/40"
              style={{ backgroundColor: catColor + '18' }}
            >
              <img src={JOB_CATEGORY_THUMBNAILS[job.category]} alt={JOB_CATEGORY_LABELS[job.category]} className="w-10 h-10 object-contain drop-shadow-md" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-xl font-bold text-foreground">{job.title}</h2>
                {job.isFeatured && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-secondary/20 text-secondary border border-secondary/30">★ FEATURED</span>
                )}
              </div>
              <p className="text-muted-foreground">{job.company}</p>
            </div>
          </div>

          {/* Meta */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {[
              { icon: MapPin, label: 'Location', value: job.location },
              { icon: Briefcase, label: 'Type', value: JOB_TYPE_LABELS[job.type] },
              { icon: Building2, label: 'Category', value: JOB_CATEGORY_LABELS[job.category] },
              { icon: DollarSign, label: 'Salary', value: job.salary || 'Negotiable' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="p-3 rounded-xl bg-muted/30 border border-border/50">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                  <Icon className="w-3 h-3" /> {label}
                </div>
                <p className="text-sm font-medium text-foreground">{value}</p>
              </div>
            ))}
          </div>

          {/* Description */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-foreground mb-2">About the Role</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{job.description}</p>
          </div>

          {/* Requirements */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-foreground mb-2">Requirements</h3>
            <ul className="space-y-1.5">
              {job.requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: catColor }} />
                  {req}
                </li>
              ))}
            </ul>
          </div>

          {/* Meta footer */}
          <div className="flex flex-wrap gap-3 mb-6 text-xs text-muted-foreground">
            <span>Posted: {new Date(job.postedAt).toLocaleDateString()}</span>
            <span>•</span>
            <span>Expires: {new Date(job.expiresAt).toLocaleDateString()}</span>
            <span>•</span>
            <span>{job.views} views</span>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={`mailto:${job.contactEmail}?subject=Application: ${encodeURIComponent(job.title)}`}
              className="flex-1 btn-magnetic text-primary-foreground px-6 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2"
            >
              <Mail className="w-4 h-4" /> Apply via Email
            </a>
            {job.website && (
              <a
                href={job.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 px-6 py-3 rounded-xl text-sm font-medium border border-border text-foreground hover:bg-muted/30 transition-colors flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4" /> Visit Website
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
