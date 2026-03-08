import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Briefcase, MapPin, DollarSign, Star, ArrowRight } from 'lucide-react';
import { getStoredJobs, JOB_TYPE_LABELS, JOB_CATEGORY_LABELS, JOB_CATEGORY_COLORS } from '@/data/jobs';
import { JOB_CATEGORY_THUMBNAILS } from '@/data/jobThumbnails';

export default function FeaturedJobs() {
  const jobs = useMemo(() => {
    const all = getStoredJobs().filter(j => j.isActive);
    const featured = all.filter(j => j.isFeatured);
    const rest = all.filter(j => !j.isFeatured);
    return [...featured, ...rest].slice(0, 4);
  }, []);

  if (jobs.length === 0) return null;

  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Briefcase className="w-5 h-5 text-primary" />
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">Careers</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
              Latest Dental Jobs
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              Opportunities from top practices and organizations worldwide
            </p>
          </div>
          <Link
            to="/jobs"
            className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
          >
            View all jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Job Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job, i) => {
            const catColor = JOB_CATEGORY_COLORS[job.category];
            return (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
              >
                <Link
                  to="/jobs"
                  className="group block rounded-2xl border p-5 transition-all hover:shadow-lg no-underline"
                  style={{
                    borderColor: job.isFeatured ? 'hsl(47 81% 56% / 0.3)' : undefined,
                    backgroundColor: job.isFeatured ? 'hsl(47 81% 56% / 0.04)' : undefined,
                  }}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                       className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 overflow-hidden border border-border/40 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:border-primary/40"
                       style={{ backgroundColor: catColor + '18' }}
                     >
                       <img src={JOB_CATEGORY_THUMBNAILS[job.category]} alt={JOB_CATEGORY_LABELS[job.category]} className="w-9 h-9 object-contain drop-shadow-md transition-transform duration-300 group-hover:rotate-6" />
                     </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display font-semibold text-sm text-foreground group-hover:text-primary transition-colors truncate">
                          {job.title}
                        </h3>
                        {job.isFeatured && (
                          <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-secondary/20 text-secondary border border-secondary/30 shrink-0">
                            ★ FEATURED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{job.company}</p>
                      <div className="flex flex-wrap items-center gap-2.5 mt-2 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3" /> {job.location}</span>
                        <span className="px-1.5 py-0.5 rounded-full border border-border">{JOB_TYPE_LABELS[job.type]}</span>
                        {job.salary && <span className="flex items-center gap-0.5"><DollarSign className="w-3 h-3" /> {job.salary}</span>}
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Mobile CTA */}
        <div className="sm:hidden mt-6 text-center">
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
          >
            View all jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
