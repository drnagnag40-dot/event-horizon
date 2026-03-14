import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { JobListing, JobType, JobCategory } from '@/data/jobs';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onImport: (jobs: JobListing[]) => void;
  existingJobIds?: string[];
}

const VALID_TYPES: JobType[] = ['full-time', 'part-time', 'contract', 'locum'];
const VALID_CATEGORIES: JobCategory[] = ['clinical', 'management', 'academic', 'industry', 'equipment', 'other'];

function normalizeType(t: string): JobType {
  const lower = t.toLowerCase().trim().replace(/\s+/g, '-');
  return VALID_TYPES.includes(lower as JobType) ? (lower as JobType) : 'full-time';
}

function normalizeCategory(c: string): JobCategory {
  const lower = c.toLowerCase().trim();
  return VALID_CATEGORIES.includes(lower as JobCategory) ? (lower as JobCategory) : 'other';
}

function parseCSV(text: string): JobListing[] {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/[^a-z0-9]/g, ''));
  const results: JobListing[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;
    for (const ch of lines[i]) {
      if (ch === '"') { inQuotes = !inQuotes; continue; }
      if (ch === ',' && !inQuotes) { values.push(current.trim()); current = ''; continue; }
      current += ch;
    }
    values.push(current.trim());

    const row: Record<string, string> = {};
    headers.forEach((h, idx) => { row[h] = values[idx] || ''; });

    const now = new Date().toISOString().split('T')[0];
    const expires = new Date(Date.now() + 60 * 86400000).toISOString().split('T')[0];

    results.push({
      id: row.id || `job-import-${Date.now()}-${i}`,
      title: row.title || 'Untitled',
      company: row.company || '',
      location: row.location || '',
      country: row.country || '',
      lat: parseFloat(row.lat || row.latitude || '0') || 0,
      lng: parseFloat(row.lng || row.longitude || '0') || 0,
      type: normalizeType(row.type || row.jobtype || ''),
      category: normalizeCategory(row.category || row.jobcategory || ''),
      salary: row.salary || '',
      description: row.description || '',
      requirements: (row.requirements || '').split(';').map(r => r.trim()).filter(Boolean),
      contactEmail: row.contactemail || row.email || '',
      contactPhone: row.contactphone || row.phone || '',
      website: row.website || '',
      logo: row.logo || '',
      isFeatured: ['true', '1', 'yes'].includes((row.isfeatured || row.featured || '').toLowerCase()),
      isActive: row.isactive ? ['true', '1', 'yes'].includes(row.isactive.toLowerCase()) : true,
      postedAt: row.postedat || now,
      expiresAt: row.expiresat || expires,
      views: parseInt(row.views || '0') || 0,
      applications: parseInt(row.applications || '0') || 0,
    });
  }
  return results;
}

export default function ImportJobsModal({ isOpen, onClose, onImport, existingJobIds = [] }: Props) {
  const [parsed, setParsed] = useState<JobListing[]>([]);
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');
  const [duplicateIds, setDuplicateIds] = useState<string[]>([]);
  const [skippedIds, setSkippedIds] = useState<Set<string>>(new Set());
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = () => { setParsed([]); setError(''); setFileName(''); setDuplicateIds([]); setSkippedIds(new Set()); };

  const handleFile = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      setError('Please upload a CSV file.');
      return;
    }
    setError('');
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const jobs = parseCSV(e.target?.result as string);
        if (jobs.length === 0) { setError('No valid job rows found.'); return; }
        setParsed(jobs);
        const dupes = jobs.filter(j => existingJobIds.includes(j.id)).map(j => j.id);
        setDuplicateIds(dupes);
        setSkippedIds(new Set(dupes));
      } catch {
        setError('Failed to parse CSV file.');
      }
    };
    reader.readAsText(file);
  };

  const handleConfirm = () => {
    const toImport = parsed.filter(j => !skippedIds.has(j.id));
    if (toImport.length === 0) { setError('No jobs to import after skipping duplicates.'); return; }
    onImport(toImport);
    reset();
    onClose();
  };

  const handleClose = () => { reset(); onClose(); };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={handleClose} />
          <motion.div className="relative w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl z-10 p-6" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}>
            <button onClick={handleClose} className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted/50">
              <X className="w-4 h-4 text-muted-foreground" />
            </button>

            <h3 className="font-display font-bold text-lg text-foreground mb-1">Import Jobs from CSV</h3>
            <p className="text-xs text-muted-foreground mb-5">
              CSV headers: title, company, location, country, lat, lng, type, category, salary, description, requirements (semicolon-separated), contactEmail, website, isFeatured, isActive
            </p>

            {parsed.length === 0 ? (
              <div
                className="border-2 border-dashed border-border rounded-xl p-10 text-center cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => fileRef.current?.click()}
                onDragOver={e => e.preventDefault()}
                onDrop={e => { e.preventDefault(); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); }}
              >
                <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">Drop CSV file here or click to browse</p>
                <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm">
                  <FileText className="w-4 h-4 text-primary" />
                  <span className="font-medium text-foreground">{fileName}</span>
                  <span className="text-muted-foreground">— {parsed.length} job{parsed.length !== 1 ? 's' : ''} found</span>
                </div>

                {duplicateIds.length > 0 && (
                  <div className="p-3 rounded-xl bg-secondary/10 border border-secondary/20 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5 font-medium text-secondary mb-2">
                      <AlertCircle className="w-3.5 h-3.5" /> {duplicateIds.length} duplicate{duplicateIds.length !== 1 ? 's' : ''} found
                    </div>
                    {duplicateIds.map(id => {
                      const job = parsed.find(j => j.id === id);
                      return (
                        <label key={id} className="flex items-center gap-2 py-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={skippedIds.has(id)}
                            onChange={() => setSkippedIds(prev => {
                              const next = new Set(prev);
                              next.has(id) ? next.delete(id) : next.add(id);
                              return next;
                            })}
                            className="accent-primary"
                          />
                          <span>Skip "{job?.title}"</span>
                        </label>
                      );
                    })}
                  </div>
                )}

                <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                  {parsed.filter(j => !skippedIds.has(j.id)).map((job, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs p-2 rounded-lg bg-muted/30 border border-border/50">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                      <span className="font-medium text-foreground truncate">{job.title}</span>
                      <span className="text-muted-foreground">— {job.company}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button onClick={reset} className="flex-1 px-4 py-2.5 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:bg-muted/30 transition-colors">
                    Clear
                  </button>
                  <motion.button onClick={handleConfirm} className="flex-1 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium" whileTap={{ scale: 0.97 }}>
                    Import {parsed.length - skippedIds.size} Job{parsed.length - skippedIds.size !== 1 ? 's' : ''}
                  </motion.button>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 flex items-center gap-2 text-xs text-destructive">
                <AlertCircle className="w-3.5 h-3.5" /> {error}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
