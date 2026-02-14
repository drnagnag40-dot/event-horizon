import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, Megaphone, ExternalLink, Eye, EyeOff, BarChart3 } from 'lucide-react';
import { SponsoredAd, AD_SLOT_OPTIONS } from '@/data/sponsoredAds';
import { getAdAnalytics } from '@/components/AdBanner';
import AdAnalyticsCharts from './AdAnalyticsCharts';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import SponsoredAdFormModal from './SponsoredAdFormModal';
import DeleteConfirmDialog from './DeleteConfirmDialog';

interface Props {
  ads: SponsoredAd[];
  onUpdate: (ads: SponsoredAd[]) => void;
}

const LAYOUT_BADGES: Record<string, { label: string; className: string }> = {
  banner: { label: 'Banner', className: 'bg-blue-500/15 text-blue-400 border-blue-500/20' },
  split: { label: 'Split', className: 'bg-violet-500/15 text-violet-400 border-violet-500/20' },
  showcase: { label: 'Showcase', className: 'bg-amber-500/15 text-amber-400 border-amber-500/20' },
};

const TYPE_BADGES: Record<string, { label: string; className: string }> = {
  custom: { label: 'Custom', className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' },
  adsense: { label: 'AdSense', className: 'bg-red-500/15 text-red-400 border-red-500/20' },
};

export default function SponsoredContentManager({ ads, onUpdate }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editingAd, setEditingAd] = useState<SponsoredAd | null>(null);
  const [deletingAd, setDeletingAd] = useState<SponsoredAd | null>(null);
  const [showCharts, setShowCharts] = useState(true);

  const analytics = getAdAnalytics();

  const getClickCount = (slotId: string) =>
    analytics.clicks.filter((c: { slotId: string }) => c.slotId === slotId).length;
  const getImpressionCount = (slotId: string) =>
    analytics.impressions.filter((i: { slotId: string }) => i.slotId === slotId).length;

  const handleAdd = () => {
    setEditingAd(null);
    setShowForm(true);
  };

  const handleEdit = (ad: SponsoredAd) => {
    setEditingAd(ad);
    setShowForm(true);
  };

  const handleSave = (ad: SponsoredAd) => {
    if (editingAd) {
      onUpdate(ads.map((a) => (a.id === ad.id ? ad : a)));
      toast({ title: 'Ad updated', description: `"${ad.headline}" has been updated.` });
    } else {
      onUpdate([ad, ...ads]);
      toast({ title: 'Ad created', description: `"${ad.headline}" has been created.` });
    }
  };

  const handleDelete = () => {
    if (!deletingAd) return;
    onUpdate(ads.filter((a) => a.id !== deletingAd.id));
    toast({ title: 'Ad deleted', description: `"${deletingAd.headline}" removed.`, variant: 'destructive' });
    setDeletingAd(null);
  };

  const toggleActive = (ad: SponsoredAd) => {
    onUpdate(ads.map((a) => (a.id === ad.id ? { ...a, isActive: !a.isActive } : a)));
    toast({ title: ad.isActive ? 'Ad paused' : 'Ad activated', description: `"${ad.headline}" is now ${ad.isActive ? 'paused' : 'active'}.` });
  };

  const slotLabel = (slotId: string) => AD_SLOT_OPTIONS.find((s) => s.value === slotId)?.label ?? slotId;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Megaphone className="w-5 h-5 text-primary" />
          <h2 className="font-display text-base sm:text-lg font-bold text-foreground">Sponsored Content</h2>
          <span className="text-xs text-muted-foreground px-2.5 py-1 rounded-full bg-muted/50 border border-border/50">
            {ads.length} ads
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCharts(!showCharts)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${showCharts ? 'border-primary/30 bg-primary/10 text-primary' : 'border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/30'}`}
          >
            <BarChart3 className="w-4 h-4" />
            <span className="hidden sm:inline">Analytics</span>
          </button>
          <motion.button
            onClick={handleAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Ad</span>
          </motion.button>
        </div>
      </div>

      {/* Analytics Charts or Stats */}
      {showCharts ? (
        <AdAnalyticsCharts />
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total Ads', value: ads.length },
            { label: 'Active', value: ads.filter((a) => a.isActive).length },
            { label: 'Total Clicks', value: analytics.clicks.length },
          ].map((s, i) => (
            <div key={i} className="glass rounded-xl p-3 text-center">
              <p className="text-lg font-bold text-foreground">{s.value}</p>
              <p className="text-[10px] tracking-wider uppercase text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      <div className="border border-border/50 rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead className="text-xs">Status</TableHead>
              <TableHead className="text-xs">Headline</TableHead>
              <TableHead className="text-xs hidden md:table-cell">Slot</TableHead>
              <TableHead className="text-xs hidden sm:table-cell">Layout</TableHead>
              <TableHead className="text-xs hidden lg:table-cell text-center">Clicks</TableHead>
              <TableHead className="text-xs hidden lg:table-cell text-center">Duration</TableHead>
              <TableHead className="text-xs text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ads.map((ad) => {
              const badge = LAYOUT_BADGES[ad.layout];
              return (
                <TableRow key={ad.id} className="group">
                  <TableCell>
                    <button
                      onClick={() => toggleActive(ad)}
                      className={`p-1.5 rounded-full transition-colors ${ad.isActive ? 'text-emerald-400 hover:bg-emerald-500/10' : 'text-muted-foreground hover:bg-muted/30'}`}
                      title={ad.isActive ? 'Click to pause' : 'Click to activate'}
                    >
                      {ad.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                  </TableCell>
                  <TableCell>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate max-w-[200px]">{ad.headline}</p>
                      <p className="text-[11px] text-muted-foreground truncate max-w-[200px]">{ad.subtitle}</p>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <span className="text-xs text-muted-foreground">{slotLabel(ad.slotId)}</span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badge.className}`}>
                        {badge.label}
                      </span>
                      {(() => { const tb = TYPE_BADGES[ad.adType ?? 'custom']; return tb ? <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${tb.className}`}>{tb.label}</span> : null; })()}
                    </div>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell text-center">
                    <span className="text-xs font-mono text-muted-foreground">{getClickCount(ad.slotId)}</span>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell text-center">
                    <span className="text-xs font-mono text-muted-foreground">{ad.displayDuration ?? 8}s · {ad.transition ?? 'fade'} · {ad.transitionSpeed ?? 'normal'}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {ad.href && (
                        <a href={ad.href} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-lg hover:bg-muted/50 transition-colors text-muted-foreground hover:text-foreground">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button onClick={() => handleEdit(ad)} className="p-1.5 rounded-lg hover:bg-muted/50 transition-colors text-muted-foreground hover:text-foreground">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setDeletingAd(ad)} className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
            {ads.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                  <Megaphone className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No sponsored content yet</p>
                  <button onClick={handleAdd} className="text-xs text-primary hover:underline mt-1">Create your first ad</button>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <SponsoredAdFormModal
        key={editingAd?.id ?? 'new'}
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingAd(null); }}
        onSave={handleSave}
        editAd={editingAd}
      />

      {deletingAd && (
        <DeleteConfirmDialog
          event={{ title: deletingAd.headline } as any}
          onConfirm={handleDelete}
          onCancel={() => setDeletingAd(null)}
        />
      )}
    </div>
  );
}
