import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileJson, FileSpreadsheet, X, AlertCircle, CheckCircle2, ChevronDown } from 'lucide-react';
import { DentalEvent, EventCategory } from '@/data/events';

interface ImportEventsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (events: DentalEvent[]) => void;
  existingEventIds?: string[];
}

const VALID_CATEGORIES: EventCategory[] = [
  'Orthodontics', 'Implants', 'Cosmetic', 'Endodontics',
  'Pediatric', 'Surgery', 'Radiology', 'General',
];

const CARD_TYPES = ['holographic', 'liquid', 'portal'] as const;

function generateId() {
  return `imp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeCategory(cat: string): EventCategory {
  const match = VALID_CATEGORIES.find((c) => c.toLowerCase() === cat?.toLowerCase());
  return match ?? 'General';
}

function parseCSV(text: string): DentalEvent[] {
  const lines = text.split('\n').filter((l) => l.trim());
  if (lines.length < 2) throw new Error('CSV must have a header row and at least one data row.');

  const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
  const rows = lines.slice(1);

  return rows.map((row) => {
    // Handle quoted fields with commas
    const values: string[] = [];
    let current = '';
    let inQuotes = false;
    for (const char of row) {
      if (char === '"') { inQuotes = !inQuotes; continue; }
      if (char === ',' && !inQuotes) { values.push(current.trim()); current = ''; continue; }
      current += char;
    }
    values.push(current.trim());

    const get = (name: string) => {
      const idx = headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());
      return idx >= 0 ? values[idx] ?? '' : '';
    };

    const rawCardType = get('Card Type')?.toLowerCase();
    const cardType = CARD_TYPES.includes(rawCardType as any) ? rawCardType as typeof CARD_TYPES[number] : CARD_TYPES[Math.floor(Math.random() * CARD_TYPES.length)];

    return {
      id: get('ID') || generateId(),
      title: get('Title') || 'Untitled Event',
      description: get('Description') || '',
      date: get('Date') || new Date().toISOString().split('T')[0],
      endDate: get('End Date') || undefined,
      location: get('Location') || '',
      country: get('Country') || '',
      city: get('City') || '',
      lat: parseFloat(get('Lat')) || 0,
      lng: parseFloat(get('Lng')) || 0,
      category: normalizeCategory(get('Category')),
      tags: get('Tags') ? get('Tags').split(';').map((t) => t.trim()).filter(Boolean) : [],
      image: get('Image') || '/placeholder.svg',
      speakers: get('Speakers')
        ? get('Speakers').split(';').map((s) => {
            const match = s.trim().match(/^(.+?)\s*\((.+?)\)$/);
            return { id: generateId(), name: match?.[1] ?? s.trim(), title: match?.[2] ?? '', avatar: '' };
          })
        : [],
      attendees: parseInt(get('Attendees')) || 0,
      maxAttendees: parseInt(get('Max Attendees')) || 100,
      price: get('Price') || 'Free',
      isFeatured: get('Featured')?.toLowerCase() === 'yes',
      registrationDeadline: get('Registration Deadline') || '',
      registrationUrl: get('Registration URL') || undefined,
      gallery: get('Gallery') ? get('Gallery').split(';').map((g) => g.trim()).filter(Boolean) : [],
      cardType,
    };
  });
}

function parseJSON(text: string): DentalEvent[] {
  const data = JSON.parse(text);
  const arr = Array.isArray(data) ? data : [data];

  return arr.map((item: any) => ({
    id: generateId(),
    title: item.title || 'Untitled Event',
    description: item.description || '',
    date: item.date || new Date().toISOString().split('T')[0],
    endDate: item.endDate || undefined,
    location: item.location || '',
    country: item.country || '',
    city: item.city || '',
    lat: parseFloat(item.lat) || 0,
    lng: parseFloat(item.lng) || 0,
    category: normalizeCategory(item.category),
    tags: Array.isArray(item.tags) ? item.tags : [],
    image: item.image || '/placeholder.svg',
    speakers: Array.isArray(item.speakers)
      ? item.speakers.map((s: any) => ({
          id: generateId(),
          name: s.name || '',
          title: s.title || '',
          avatar: s.avatar || '',
        }))
      : [],
    attendees: parseInt(item.attendees) || 0,
    maxAttendees: parseInt(item.maxAttendees) || 100,
    price: item.price || 'Free',
    isFeatured: !!item.isFeatured,
    registrationDeadline: item.registrationDeadline || '',
    registrationUrl: item.registrationUrl || undefined,
    cardType: CARD_TYPES[Math.floor(Math.random() * CARD_TYPES.length)],
  }));
}

const ImportEventsModal = ({ isOpen, onClose, onImport, existingEventIds = [] }: ImportEventsModalProps) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [parsed, setParsed] = useState<DentalEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [duplicateIds, setDuplicateIds] = useState<string[]>([]);
  const [skippedIds, setSkippedIds] = useState<Set<string>>(new Set());

  const reset = () => {
    setParsed(null);
    setError(null);
    setFileName('');
    setDuplicateIds([]);
    setSkippedIds(new Set());
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleFile = async (file: File) => {
    reset();
    setFileName(file.name);

    const text = await file.text();
    try {
      const events = file.name.endsWith('.json') ? parseJSON(text) : parseCSV(text);
      if (events.length === 0) throw new Error('No valid events found in the file.');
      
      // Detect duplicates against existing events
      const dupes = events.filter((e) => existingEventIds.includes(e.id)).map((e) => e.id);
      setDuplicateIds(dupes);
      setSkippedIds(new Set(dupes)); // skip all duplicates by default
      
      setParsed(events);
    } catch (e: any) {
      setError(e.message || 'Failed to parse file.');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleConfirm = () => {
    if (parsed) {
      const toImport = parsed.filter((e) => !skippedIds.has(e.id));
      if (toImport.length === 0) {
        setError('All events are duplicates. Nothing to import.');
        return;
      }
      onImport(toImport);
      reset();
      onClose();
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} />
          <motion.div
            className="relative w-full max-w-lg rounded-2xl border border-border/50 bg-card p-6 shadow-2xl"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
          >
            <button onClick={handleClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-display font-bold text-foreground mb-1">Import Events</h2>
            <p className="text-sm text-muted-foreground mb-5">Upload a CSV or JSON file exported from this dashboard.</p>

            {/* Drop zone */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-border/60 bg-muted/20 p-8 cursor-pointer hover:border-primary/50 hover:bg-muted/40 transition-colors"
            >
              <Upload className="w-8 h-8 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Drag & drop or <span className="text-primary font-medium">browse</span>
              </span>
              <span className="text-xs text-muted-foreground/60 flex items-center gap-3">
                <span className="flex items-center gap-1"><FileSpreadsheet className="w-3.5 h-3.5" /> CSV</span>
                <span className="flex items-center gap-1"><FileJson className="w-3.5 h-3.5" /> JSON</span>
              </span>
            </div>

            <input
              ref={fileRef}
              type="file"
              accept=".csv,.json"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />

            {/* Status */}
            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-destructive/10 border border-destructive/30 p-3 text-sm text-destructive">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {parsed && (
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-primary/10 border border-primary/30 p-3 text-sm text-foreground">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
                <span>
                  <strong>{parsed.length}</strong> event{parsed.length !== 1 ? 's' : ''} found in <span className="font-mono text-xs">{fileName}</span>
                </span>
              </div>
            )}

            {/* Duplicate warning */}
            {parsed && duplicateIds.length > 0 && (
              <div className="mt-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30 p-3 text-sm">
                <div className="flex items-start gap-2 text-yellow-600 dark:text-yellow-400">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>
                    <strong>{duplicateIds.length}</strong> duplicate event{duplicateIds.length !== 1 ? 's' : ''} found (IDs already exist).
                  </span>
                </div>

                {/* Collapsible duplicate list with per-event controls */}
                <details className="mt-2 ml-6" open>
                  <summary className="flex items-center gap-1 text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors select-none [&>svg]:open:rotate-180">
                    <ChevronDown className="w-3.5 h-3.5 transition-transform duration-200" />
                    Manage duplicates
                  </summary>
                  <div className="mt-1.5">
                    <div className="flex items-center gap-2 mb-1.5">
                      <button
                        type="button"
                        onClick={() => setSkippedIds(new Set(duplicateIds))}
                        className="text-[10px] font-medium text-primary hover:underline"
                      >
                        Skip All
                      </button>
                      <span className="text-muted-foreground/40 text-[10px]">|</span>
                      <button
                        type="button"
                        onClick={() => setSkippedIds(new Set())}
                        className="text-[10px] font-medium text-primary hover:underline"
                      >
                        Overwrite All
                      </button>
                      <span className="ml-auto text-[10px] text-muted-foreground/60">
                        {skippedIds.size} skipped · {duplicateIds.length - skippedIds.size} overwriting
                      </span>
                    </div>
                    <ul className="space-y-0.5 text-xs text-muted-foreground max-h-32 overflow-y-auto">
                      {parsed.filter((e) => duplicateIds.includes(e.id)).map((e) => (
                        <li key={e.id} className="flex items-center gap-1.5 py-0.5">
                          <input
                            type="checkbox"
                            checked={skippedIds.has(e.id)}
                            onChange={() => {
                              setSkippedIds((prev) => {
                                const next = new Set(prev);
                                next.has(e.id) ? next.delete(e.id) : next.add(e.id);
                                return next;
                              });
                            }}
                            className="rounded border-border accent-primary w-3 h-3 shrink-0"
                          />
                          <span className="truncate">{e.title}</span>
                          <span className="font-mono text-[10px] text-muted-foreground/60 shrink-0">
                            {skippedIds.has(e.id) ? 'skip' : 'overwrite'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={handleClose} className="px-4 py-2 rounded-full text-sm text-muted-foreground hover:text-foreground transition-colors">
                Cancel
              </button>
              <motion.button
                onClick={handleConfirm}
                disabled={!parsed}
                className="px-5 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
                whileHover={parsed ? { scale: 1.03 } : {}}
                whileTap={parsed ? { scale: 0.97 } : {}}
              >
                Import {parsed
                  ? `${parsed.length - skippedIds.size} Event${(parsed.length - skippedIds.size) !== 1 ? 's' : ''}`
                  : ''
                }
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ImportEventsModal;
