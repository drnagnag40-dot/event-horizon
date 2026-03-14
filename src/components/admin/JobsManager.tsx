import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Briefcase, Eye, EyeOff, Pencil, Trash2, Star, MapPin, DollarSign, X, Navigation, Upload } from 'lucide-react';
import { JobListing, JobType, JobCategory, JOB_TYPE_LABELS, JOB_CATEGORY_LABELS, JOB_CATEGORY_COLORS } from '@/data/jobs';
import { searchCities, type CityCoord } from '@/data/cityCoordinates';
import DeleteConfirmDialog from './DeleteConfirmDialog';
import ImportJobsModal from './ImportJobsModal';
import { toast } from '@/hooks/use-toast';

interface Props {
  jobs: JobListing[];
  onUpdate: (jobs: JobListing[]) => void;
}

const EMPTY_JOB: Partial<JobListing> = {
  title: '', company: '', location: '', country: '', type: 'full-time', category: 'clinical',
  salary: '', description: '', requirements: [], contactEmail: '', contactPhone: '', website: '',
  isFeatured: false, isActive: true, views: 0, applications: 0,
};

export default function JobsManager({ jobs, onUpdate }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editing, setEditing] = useState<JobListing | null>(null);
  const [deleting, setDeleting] = useState<JobListing | null>(null);
  const [form, setForm] = useState<Partial<JobListing>>(EMPTY_JOB);
  const [reqInput, setReqInput] = useState('');
  const [citySuggestions, setCitySuggestions] = useState<CityCoord[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const locationRef = useRef<HTMLDivElement>(null);

  // Close suggestions on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (locationRef.current && !locationRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const openNew = () => { setEditing(null); setForm({ ...EMPTY_JOB }); setReqInput(''); setShowForm(true); };
  const openEdit = (job: JobListing) => { setEditing(job); setForm({ ...job }); setReqInput(''); setShowForm(true); };

  const handleSave = () => {
    if (!form.title || !form.company || !form.contactEmail) {
      toast({ title: 'Missing fields', description: 'Title, company, and contact email are required.', variant: 'destructive' });
      return;
    }
    const now = new Date().toISOString().split('T')[0];
    const expires = new Date(Date.now() + 60 * 86400000).toISOString().split('T')[0];
    const job: JobListing = {
      id: editing?.id || `job-${Date.now()}`,
      title: form.title!,
      company: form.company!,
      location: form.location || '',
      country: form.country || '',
      lat: form.lat || 0,
      lng: form.lng || 0,
      type: form.type || 'full-time',
      category: form.category || 'clinical',
      salary: form.salary || '',
      description: form.description || '',
      requirements: form.requirements || [],
      contactEmail: form.contactEmail!,
      contactPhone: form.contactPhone || '',
      website: form.website || '',
      logo: form.logo || '',
      isFeatured: form.isFeatured || false,
      isActive: form.isActive ?? true,
      postedAt: editing?.postedAt || now,
      expiresAt: form.expiresAt || editing?.expiresAt || expires,
      views: editing?.views || 0,
      applications: editing?.applications || 0,
    };
    if (editing) {
      onUpdate(jobs.map(j => j.id === job.id ? job : j));
      toast({ title: 'Job updated', description: `"${job.title}" saved.` });
    } else {
      onUpdate([job, ...jobs]);
      toast({ title: 'Job created', description: `"${job.title}" added to the board.` });
    }
    setShowForm(false);
  };

  const handleDelete = () => {
    if (!deleting) return;
    onUpdate(jobs.filter(j => j.id !== deleting.id));
    toast({ title: 'Job deleted', description: `"${deleting.title}" removed.`, variant: 'destructive' });
    setDeleting(null);
  };

  const toggleActive = (job: JobListing) => {
    onUpdate(jobs.map(j => j.id === job.id ? { ...j, isActive: !j.isActive } : j));
  };

  const handleImport = (imported: JobListing[]) => {
    onUpdate([...imported, ...jobs]);
    toast({ title: 'Jobs imported', description: `${imported.length} job${imported.length !== 1 ? 's' : ''} added to the board.` });
  };

  const toggleFeatured = (job: JobListing) => {
    onUpdate(jobs.map(j => j.id === job.id ? { ...j, isFeatured: !j.isFeatured } : j));
  };

  const addRequirement = () => {
    const trimmed = reqInput.trim();
    if (!trimmed) return;
    setForm(f => ({ ...f, requirements: [...(f.requirements || []), trimmed] }));
    setReqInput('');
  };

  const removeRequirement = (idx: number) => {
    setForm(f => ({ ...f, requirements: (f.requirements || []).filter((_, i) => i !== idx) }));
  };

  const inputClass = "w-full px-4 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors";

  return (
    <div className="rounded-2xl border border-border bg-card/50 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Briefcase className="w-5 h-5 text-primary" />
          <h2 className="font-display text-lg font-bold text-foreground">Job Board</h2>
          <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-full bg-muted/50 border border-border/50">
            {jobs.length} listings
          </span>
        </div>
        <div className="flex items-center gap-2">
          <motion.button onClick={() => setShowImport(true)} className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-border text-sm font-medium text-muted-foreground hover:bg-muted/30 transition-colors" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Upload className="w-4 h-4" /> Import CSV
          </motion.button>
          <motion.button onClick={openNew} className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Plus className="w-4 h-4" /> New Job
          </motion.button>
        </div>
      </div>

      {/* Job list */}
      <div className="space-y-3">
        {jobs.length === 0 && <p className="text-center text-muted-foreground py-8">No job listings yet. Click "New Job" to create one.</p>}
        {jobs.map(job => (
          <div key={job.id} className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${job.isActive ? 'border-border bg-card' : 'border-border/50 bg-muted/20 opacity-60'}`}>
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold shrink-0"
              style={{ backgroundColor: JOB_CATEGORY_COLORS[job.category] + '22', color: JOB_CATEGORY_COLORS[job.category] }}>
              {job.company.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm text-foreground truncate">{job.title}</span>
                {job.isFeatured && <Star className="w-3 h-3 text-secondary fill-secondary" />}
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                <span>{job.company}</span>
                <span className="flex items-center gap-0.5"><MapPin className="w-2.5 h-2.5" /> {job.location}</span>
                <span>{JOB_TYPE_LABELS[job.type]}</span>
                {job.salary && <span className="flex items-center gap-0.5"><DollarSign className="w-2.5 h-2.5" /> {job.salary}</span>}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => toggleFeatured(job)} className="p-2 rounded-lg hover:bg-muted/50 transition-colors" title="Toggle featured">
                <Star className={`w-4 h-4 ${job.isFeatured ? 'text-secondary fill-secondary' : 'text-muted-foreground'}`} />
              </button>
              <button onClick={() => toggleActive(job)} className="p-2 rounded-lg hover:bg-muted/50 transition-colors" title="Toggle active">
                {job.isActive ? <Eye className="w-4 h-4 text-accent" /> : <EyeOff className="w-4 h-4 text-muted-foreground" />}
              </button>
              <button onClick={() => openEdit(job)} className="p-2 rounded-lg hover:bg-muted/50 transition-colors"><Pencil className="w-4 h-4 text-muted-foreground" /></button>
              <button onClick={() => setDeleting(job)} className="p-2 rounded-lg hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4 text-destructive" /></button>
            </div>
          </div>
        ))}
      </div>

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div className="fixed inset-0 z-50 flex items-start justify-center pt-16 pb-8 px-4 overflow-y-auto" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setShowForm(false)} />
            <motion.div className="relative w-full max-w-xl bg-card border border-border rounded-2xl shadow-2xl z-10 p-6" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}>
              <button onClick={() => setShowForm(false)} className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted/50"><X className="w-4 h-4 text-muted-foreground" /></button>
              <h3 className="font-display font-bold text-lg text-foreground mb-5">{editing ? 'Edit Job' : 'New Job Listing'}</h3>

              <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-2">
                <input value={form.title || ''} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Job title *" className={inputClass} />
                <input value={form.company || ''} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} placeholder="Company name *" className={inputClass} />

                <div className="relative" ref={locationRef}>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      value={form.location || ''}
                      onChange={e => {
                        const val = e.target.value;
                        setForm(f => ({ ...f, location: val }));
                        const matches = searchCities(val);
                        setCitySuggestions(matches);
                        setShowSuggestions(matches.length > 0);
                      }}
                      onFocus={() => {
                        const matches = searchCities(form.location || '');
                        setCitySuggestions(matches);
                        setShowSuggestions(matches.length > 0);
                      }}
                      placeholder="Location (e.g. London, UK)"
                      className={inputClass}
                    />
                    <input value={form.country || ''} onChange={e => setForm(f => ({ ...f, country: e.target.value }))} placeholder="Country" className={inputClass} />
                  </div>
                  <AnimatePresence>
                    {showSuggestions && citySuggestions.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="absolute left-0 right-0 top-full mt-1 z-20 bg-card border border-border rounded-xl shadow-lg overflow-hidden"
                      >
                        {citySuggestions.map((c, i) => (
                          <button
                            key={i}
                            type="button"
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left hover:bg-muted/50 transition-colors"
                            onMouseDown={e => {
                              e.preventDefault();
                              setForm(f => ({
                                ...f,
                                location: `${c.city}, ${c.country}`,
                                country: c.country,
                                lat: c.lat,
                                lng: c.lng,
                              }));
                              setShowSuggestions(false);
                            }}
                          >
                            <Navigation className="w-3.5 h-3.5 text-primary shrink-0" />
                            <span className="font-medium text-foreground">{c.city}</span>
                            <span className="text-muted-foreground">{c.country}</span>
                            <span className="ml-auto text-xs text-muted-foreground/60">{c.lat}, {c.lng}</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input type="number" step="any" value={form.lat ?? ''} onChange={e => setForm(f => ({ ...f, lat: parseFloat(e.target.value) || 0 }))} placeholder="Latitude (e.g. 51.51)" className={inputClass} />
                  <input type="number" step="any" value={form.lng ?? ''} onChange={e => setForm(f => ({ ...f, lng: parseFloat(e.target.value) || 0 }))} placeholder="Longitude (e.g. -0.13)" className={inputClass} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <select value={form.type || 'full-time'} onChange={e => setForm(f => ({ ...f, type: e.target.value as JobType }))} className={inputClass}>
                    {Object.entries(JOB_TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                  <select value={form.category || 'clinical'} onChange={e => setForm(f => ({ ...f, category: e.target.value as JobCategory }))} className={inputClass}>
                    {Object.entries(JOB_CATEGORY_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>

                <input value={form.salary || ''} onChange={e => setForm(f => ({ ...f, salary: e.target.value }))} placeholder="Salary (e.g. $80,000–$120,000)" className={inputClass} />
                <textarea value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Job description" rows={4} className={inputClass + ' resize-none'} />

                {/* Requirements */}
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Requirements</p>
                  <div className="flex gap-2 mb-2">
                    <input value={reqInput} onChange={e => setReqInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addRequirement())} placeholder="Add a requirement…" className={inputClass + ' flex-1'} />
                    <button onClick={addRequirement} className="px-3 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium">Add</button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(form.requirements || []).map((r, i) => (
                      <span key={i} className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-muted/50 border border-border text-foreground">
                        {r}
                        <button onClick={() => removeRequirement(i)} className="hover:text-destructive"><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                </div>

                <input value={form.contactEmail || ''} onChange={e => setForm(f => ({ ...f, contactEmail: e.target.value }))} placeholder="Contact email *" className={inputClass} />
                <input value={form.website || ''} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} placeholder="Website URL (optional)" className={inputClass} />

                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                    <input type="checkbox" checked={form.isFeatured || false} onChange={e => setForm(f => ({ ...f, isFeatured: e.target.checked }))} className="accent-primary" />
                    Featured (paid)
                  </label>
                  <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                    <input type="checkbox" checked={form.isActive ?? true} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} className="accent-primary" />
                    Active
                  </label>
                </div>
              </div>

              <div className="flex gap-3 mt-5">
                <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:bg-muted/30 transition-colors">Cancel</button>
                <motion.button onClick={handleSave} className="flex-1 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium" whileTap={{ scale: 0.97 }}>
                  {editing ? 'Save Changes' : 'Create Job'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {deleting && (
        <DeleteConfirmDialog
          event={{ title: deleting.title } as any}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}

      <ImportJobsModal
        isOpen={showImport}
        onClose={() => setShowImport(false)}
        onImport={handleImport}
        existingJobIds={jobs.map(j => j.id)}
      />
    </div>
  );
}
