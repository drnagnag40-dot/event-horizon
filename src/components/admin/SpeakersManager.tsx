import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Trash2, Pencil, X, Linkedin, Twitter, Globe as GlobeIcon, Search } from 'lucide-react';
import { SpeakerProfile, SPEAKER_PROFILES, getAllSpecialties } from '@/data/speakers';
import { CATEGORY_COLORS, EventCategory } from '@/data/events';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';

const ALL_SPECIALTIES: EventCategory[] = [
  'Orthodontics', 'Implants', 'Cosmetic', 'Endodontics',
  'Pediatric', 'Surgery', 'Radiology', 'General',
];

interface Props {
  speakers: SpeakerProfile[];
  onUpdate: (speakers: SpeakerProfile[]) => void;
}

export default function SpeakersManager({ speakers, onUpdate }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<SpeakerProfile | null>(null);
  const [search, setSearch] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [bio, setBio] = useState('');
  const [specialty, setSpecialty] = useState<EventCategory>('General');
  const [topics, setTopics] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [twitter, setTwitter] = useState('');
  const [website, setWebsite] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [avatar, setAvatar] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setName(''); setTitle(''); setBio(''); setSpecialty('General');
    setTopics(''); setLinkedin(''); setTwitter(''); setWebsite('');
    setIsFeatured(false); setAvatar(''); setEditing(null); setShowForm(false);
  };

  const openAdd = () => { resetForm(); setShowForm(true); };

  const openEdit = (s: SpeakerProfile) => {
    setEditing(s);
    setName(s.name); setTitle(s.title); setBio(s.bio);
    setSpecialty(s.specialty); setTopics(s.topics.join(', '));
    setLinkedin(s.socialLinks.linkedin || '');
    setTwitter(s.socialLinks.twitter || '');
    setWebsite(s.socialLinks.website || '');
    setIsFeatured(s.isFeatured); setAvatar(s.avatar);
    setShowForm(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: 'Too large', description: 'Photo must be under 2 MB.', variant: 'destructive' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!name.trim()) {
      toast({ title: 'Name required', variant: 'destructive' });
      return;
    }
    const profile: SpeakerProfile = {
      id: editing?.id || `sp-${Date.now()}`,
      name: name.trim(),
      title: title.trim(),
      avatar,
      bio: bio.trim(),
      specialty,
      topics: topics.split(',').map(t => t.trim()).filter(Boolean),
      socialLinks: {
        ...(linkedin ? { linkedin } : {}),
        ...(twitter ? { twitter } : {}),
        ...(website ? { website } : {}),
      },
      isFeatured,
    };

    if (editing) {
      onUpdate(speakers.map(s => s.id === editing.id ? profile : s));
      toast({ title: 'Speaker updated', description: `"${profile.name}" has been updated.` });
    } else {
      onUpdate([profile, ...speakers]);
      toast({ title: 'Speaker added', description: `"${profile.name}" has been created.` });
    }
    resetForm();
  };

  const handleDelete = (id: string) => {
    const s = speakers.find(sp => sp.id === id);
    onUpdate(speakers.filter(sp => sp.id !== id));
    toast({ title: 'Speaker removed', description: `"${s?.name}" has been deleted.`, variant: 'destructive' });
  };

  const filtered = speakers.filter(s =>
    search === '' || s.name.toLowerCase().includes(search.toLowerCase()) || s.specialty.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          <h2 className="font-display font-bold text-lg text-foreground">Speakers Directory</h2>
          <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-full bg-muted">{speakers.length}</span>
        </div>
        <motion.button
          onClick={openAdd}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-medium"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          <Plus className="w-3.5 h-3.5" /> Add Speaker
        </motion.button>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search speakers…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-xl bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Speaker list */}
      <div className="space-y-2 max-h-[400px] overflow-y-auto">
        {filtered.map(speaker => {
          const color = CATEGORY_COLORS[speaker.specialty];
          return (
            <div key={speaker.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors group">
              {speaker.avatar ? (
                <img src={speaker.avatar} alt={speaker.name} className="w-10 h-10 rounded-lg object-cover shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold text-primary-foreground shrink-0" style={{ background: color }}>
                  {speaker.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-foreground truncate">{speaker.name}</p>
                  {speaker.isFeatured && <span className="text-[9px] px-1.5 py-0.5 rounded bg-secondary/20 text-secondary">Featured</span>}
                </div>
                <p className="text-[11px] text-muted-foreground truncate">{speaker.title}</p>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full shrink-0" style={{ background: `${color}20`, color }}>{speaker.specialty}</span>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(speaker)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                  <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
                <button onClick={() => handleDelete(speaker.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors">
                  <Trash2 className="w-3.5 h-3.5 text-destructive" />
                </button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-8">No speakers found.</p>
        )}
      </div>

      {/* Add/Edit Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={resetForm} />
            <motion.div
              className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl p-6"
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display font-bold text-foreground">{editing ? 'Edit Speaker' : 'Add Speaker'}</h3>
                <button onClick={resetForm} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Avatar */}
                <div>
                  <Label className="text-xs text-muted-foreground">Photo</Label>
                  <div className="flex items-center gap-3 mt-1">
                    {avatar ? (
                      <img src={avatar} alt="avatar" className="w-14 h-14 rounded-xl object-cover" />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center">
                        <Users className="w-5 h-5 text-muted-foreground" />
                      </div>
                    )}
                    <button
                      onClick={() => fileRef.current?.click()}
                      className="text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted transition-colors text-muted-foreground"
                    >
                      Upload Photo
                    </button>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Name *</Label>
                    <Input value={name} onChange={e => setName(e.target.value)} placeholder="Full name" className="bg-muted/30 border-border/50 text-sm mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Title / Role</Label>
                    <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Professor, University of…" className="bg-muted/30 border-border/50 text-sm mt-1" />
                  </div>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Bio</Label>
                  <Textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="Brief biography…" className="bg-muted/30 border-border/50 text-sm mt-1 min-h-[80px]" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Specialty</Label>
                    <select
                      value={specialty}
                      onChange={e => setSpecialty(e.target.value as EventCategory)}
                      className="w-full mt-1 px-3 py-2 rounded-lg bg-muted/30 border border-border/50 text-sm text-foreground"
                    >
                      {ALL_SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Topics (comma-separated)</Label>
                    <Input value={topics} onChange={e => setTopics(e.target.value)} placeholder="e.g. Biomechanics, AI" className="bg-muted/30 border-border/50 text-sm mt-1" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1"><Linkedin className="w-3 h-3" /> LinkedIn</Label>
                    <Input value={linkedin} onChange={e => setLinkedin(e.target.value)} placeholder="URL" className="bg-muted/30 border-border/50 text-sm mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1"><Twitter className="w-3 h-3" /> Twitter</Label>
                    <Input value={twitter} onChange={e => setTwitter(e.target.value)} placeholder="URL" className="bg-muted/30 border-border/50 text-sm mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1"><GlobeIcon className="w-3 h-3" /> Website</Label>
                    <Input value={website} onChange={e => setWebsite(e.target.value)} placeholder="URL" className="bg-muted/30 border-border/50 text-sm mt-1" />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input type="checkbox" checked={isFeatured} onChange={e => setIsFeatured(e.target.checked)} className="rounded" />
                  <Label className="text-xs text-muted-foreground">Featured speaker (shown on homepage)</Label>
                </div>

                <div className="flex gap-2 pt-2">
                  <button onClick={resetForm} className="flex-1 py-2.5 rounded-xl bg-muted text-sm font-medium text-foreground hover:bg-muted/80 transition-colors">
                    Cancel
                  </button>
                  <button onClick={handleSave} className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
                    {editing ? 'Update Speaker' : 'Add Speaker'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
