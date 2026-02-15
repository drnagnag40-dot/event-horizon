import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Handshake, Plus, Trash2, ExternalLink, Image as ImageIcon, X, Pencil } from 'lucide-react';
import { Partner, DEFAULT_PARTNERS } from '@/data/partners';
import { toast } from '@/hooks/use-toast';

interface Props {
  partners: Partner[];
  onUpdate: (partners: Partner[]) => void;
}

export default function PartnersManager({ partners, onUpdate }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [logo, setLogo] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setName('');
    setUrl('');
    setLogo('');
    setEditingPartner(null);
    setShowForm(false);
  };

  const openAdd = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (p: Partner) => {
    setEditingPartner(p);
    setName(p.name);
    setUrl(p.url || '');
    setLogo(p.logo);
    setShowForm(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: 'Too large', description: 'Logo must be under 2 MB.', variant: 'destructive' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setLogo(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    if (!name.trim()) return;

    if (editingPartner) {
      const updated = partners.map((p) =>
        p.id === editingPartner.id
          ? { ...p, name: name.trim(), logo, url: url.trim() || undefined }
          : p
      );
      onUpdate(updated);
      toast({ title: 'Partner updated', description: `"${name.trim()}" has been updated.` });
    } else {
      const newPartner: Partner = {
        id: `p-${Date.now()}`,
        name: name.trim(),
        logo,
        url: url.trim() || undefined,
      };
      onUpdate([...partners, newPartner]);
      toast({ title: 'Partner added', description: `"${newPartner.name}" has been added.` });
    }
    resetForm();
  };

  const [deleteTarget, setDeleteTarget] = useState<Partner | null>(null);

  const confirmDelete = () => {
    if (!deleteTarget) return;
    onUpdate(partners.filter((x) => x.id !== deleteTarget.id));
    toast({ title: 'Partner removed', description: `"${deleteTarget.name}" has been removed.`, variant: 'destructive' });
    setDeleteTarget(null);
  };

  return (
    <div className="glass-heavy rounded-2xl border border-border/50 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Handshake className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-display font-bold text-foreground">Trusted Partners</h2>
          <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">{partners.length}</span>
        </div>
        <motion.button
          onClick={openAdd}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          <Plus className="w-4 h-4" />
          Add Partner
        </motion.button>
      </div>

      {/* Partner list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {partners.map((p) => (
          <div key={p.id} className="flex items-center gap-3 p-4 rounded-xl border border-border/30 bg-card/30">
            <div className="w-14 h-14 rounded-lg border border-border/30 bg-muted/20 flex items-center justify-center overflow-hidden flex-shrink-0">
              {p.logo ? (
                <img src={p.logo} alt={p.name} className="max-w-full max-h-full object-contain" />
              ) : (
                <ImageIcon className="w-5 h-5 text-muted-foreground/30" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground truncate">{p.name}</p>
              {p.url && (
                <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1 truncate">
                  <ExternalLink className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">{p.url}</span>
                </a>
              )}
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <button onClick={() => openEdit(p)} className="p-1.5 rounded-full hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors" aria-label="Edit partner">
                <Pencil className="w-4 h-4" />
              </button>
              <button onClick={() => setDeleteTarget(p)} className="p-1.5 rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors" aria-label="Delete partner">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {partners.length === 0 && (
        <p className="text-center text-muted-foreground text-sm py-8">No partners yet. Click "Add Partner" to get started.</p>
      )}

      {/* Add / Edit Partner Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={resetForm} />
            <motion.div className="relative w-full max-w-md glass-heavy rounded-2xl border border-border/50 p-6 shadow-2xl" initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}>
              <button onClick={resetForm} className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-muted/50 text-muted-foreground" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
              <h3 className="font-display text-lg font-bold mb-4">{editingPartner ? 'Edit Partner' : 'Add Partner'}</h3>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Name *</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background/50 text-sm text-foreground" placeholder="Company name" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Website URL</label>
                  <input value={url} onChange={(e) => setUrl(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background/50 text-sm text-foreground" placeholder="https://..." />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Logo</label>
                  <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  {logo ? (
                    <div className="relative w-full h-20 rounded-lg border border-border/30 bg-muted/10 flex items-center justify-center">
                      <img src={logo} alt="Preview" className="max-h-16 object-contain" />
                      <button onClick={() => setLogo('')} className="absolute top-1 right-1 p-1 rounded-full bg-background/80 text-muted-foreground hover:text-foreground">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => fileRef.current?.click()} className="w-full py-4 rounded-lg border border-dashed border-border/50 text-sm text-muted-foreground hover:border-primary/50 hover:text-foreground transition-colors">
                      <ImageIcon className="w-5 h-5 mx-auto mb-1" />
                      Click to upload logo
                    </button>
                  )}
                </div>
                <motion.button
                  onClick={handleSubmit}
                  disabled={!name.trim()}
                  className="w-full py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {editingPartner ? 'Save Changes' : 'Add Partner'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={() => setDeleteTarget(null)} />
            <motion.div className="relative w-full max-w-sm glass-heavy rounded-2xl border border-border/50 p-6 shadow-2xl" initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}>
              <h3 className="font-display text-lg font-bold text-foreground mb-2">Delete Partner</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Are you sure you want to remove <span className="font-semibold text-foreground">"{deleteTarget.name}"</span>? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <motion.button
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 py-2.5 rounded-full border border-border/50 text-sm font-medium text-foreground"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  onClick={confirmDelete}
                  className="flex-1 py-2.5 rounded-full bg-destructive text-destructive-foreground text-sm font-medium"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Delete
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
