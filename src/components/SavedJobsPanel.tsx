import { Heart, MapPin, Briefcase, DollarSign, X, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { JobListing, JOB_TYPE_LABELS, JOB_CATEGORY_LABELS, JOB_CATEGORY_COLORS } from '@/data/jobs';
import { JOB_CATEGORY_THUMBNAILS } from '@/data/jobThumbnails';

interface SavedJobsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  savedJobs: JobListing[];
  onRemove: (jobId: string, title?: string) => void;
  onSelect: (job: JobListing) => void;
}

export default function SavedJobsPanel({ open, onOpenChange, savedJobs, onRemove, onSelect }: SavedJobsPanelProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md bg-card border-border overflow-y-auto">
        <SheetHeader className="pb-4 border-b border-border">
          <SheetTitle className="flex items-center gap-2 text-foreground">
            <Heart className="w-5 h-5 text-destructive fill-destructive" />
            Saved Jobs
          </SheetTitle>
          <SheetDescription>
            {savedJobs.length === 0
              ? 'No saved jobs yet. Tap the heart icon on any listing to save it.'
              : `${savedJobs.length} saved job${savedJobs.length !== 1 ? 's' : ''}`}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 space-y-3">
          <AnimatePresence mode="popLayout">
            {savedJobs.map((job) => {
              const catColor = JOB_CATEGORY_COLORS[job.category];
              return (
                <motion.div
                  key={job.id}
                  layout
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.25 }}
                  className="group relative rounded-xl border border-border bg-muted/20 p-4 cursor-pointer hover:border-primary/40 transition-colors"
                  onClick={() => {
                    onOpenChange(false);
                    onSelect(job);
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div
                       className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0 overflow-hidden border border-border/40"
                       style={{ backgroundColor: catColor + '18' }}
                     >
                       <img src={JOB_CATEGORY_THUMBNAILS[job.category]} alt={JOB_CATEGORY_LABELS[job.category]} className="w-8 h-8 object-contain drop-shadow-md" />
                     </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm text-foreground truncate group-hover:text-primary transition-colors">
                        {job.title}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-0.5">{job.company}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-3 h-3" /> {JOB_TYPE_LABELS[job.type]}
                        </span>
                        {job.salary && (
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-3 h-3" /> {job.salary}
                          </span>
                        )}
                      </div>
                      <span
                        className="inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] border"
                        style={{ borderColor: catColor + '44', color: catColor }}
                      >
                        {JOB_CATEGORY_LABELS[job.category]}
                      </span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemove(job.id, job.title);
                      }}
                      className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors shrink-0"
                      title="Remove from saved"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {savedJobs.length === 0 && (
            <div className="text-center py-12">
              <Heart className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">Your saved jobs will appear here</p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
