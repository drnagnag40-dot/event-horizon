import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Pencil, Link, Type, Image as ImageIcon, Megaphone } from 'lucide-react';
import { SponsoredAd, AdLayout, AdType, AdTransition, AdTransitionSpeed, AD_SLOT_OPTIONS, AD_TRANSITION_OPTIONS, AD_TRANSITION_SPEED_OPTIONS } from '@/data/sponsoredAds';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { SingleImageUpload } from './ImageUpload';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const LAYOUT_OPTIONS: { value: AdLayout; label: string }[] = [
  { value: 'banner', label: 'Banner (slim horizontal)' },
  { value: 'split', label: 'Split (image + copy)' },
  { value: 'showcase', label: 'Showcase (full image overlay)' },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (ad: SponsoredAd) => void;
  editAd?: SponsoredAd | null;
}

export default function SponsoredAdFormModal({ isOpen, onClose, onSave, editAd }: Props) {
  const isEdit = !!editAd;
  const [headline, setHeadline] = useState(editAd?.headline ?? '');
  const [subtitle, setSubtitle] = useState(editAd?.subtitle ?? '');
  const [cta, setCta] = useState(editAd?.cta ?? '');
  const [href, setHref] = useState(editAd?.href ?? '');
  const [slotId, setSlotId] = useState(editAd?.slotId ?? AD_SLOT_OPTIONS[0].value);
  const [layout, setLayout] = useState<AdLayout>(editAd?.layout ?? 'banner');
  const [adType, setAdType] = useState<AdType>(editAd?.adType ?? 'custom');
  const [adsenseClient, setAdsenseClient] = useState(editAd?.adsenseClient ?? '');
  const [adsenseSlot, setAdsenseSlot] = useState(editAd?.adsenseSlot ?? '');
  const [adsenseFormat, setAdsenseFormat] = useState(editAd?.adsenseFormat ?? 'auto');
  const [imageUrl, setImageUrl] = useState<string | undefined>(editAd?.imageUrl);
  const [isActive, setIsActive] = useState(editAd?.isActive ?? true);
  const [displayDuration, setDisplayDuration] = useState(editAd?.displayDuration ?? 8);
  const [transition, setTransition] = useState<AdTransition>(editAd?.transition ?? 'fade');
  const [transitionSpeed, setTransitionSpeed] = useState<AdTransitionSpeed>(editAd?.transitionSpeed ?? 'normal');
  const [startDate, setStartDate] = useState(editAd?.startDate ?? '');
  const [endDate, setEndDate] = useState(editAd?.endDate ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (adType === 'adsense') {
      if (!adsenseClient.trim()) errs.adsenseClient = 'Required';
      if (!adsenseSlot.trim()) errs.adsenseSlot = 'Required';
    } else {
      if (!headline.trim()) errs.headline = 'Required';
      if (!subtitle.trim()) errs.subtitle = 'Required';
      if (!cta.trim()) errs.cta = 'Required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSave({
      id: editAd?.id ?? `ad-${Date.now()}`,
      slotId,
      layout,
      adType,
      adsenseClient: adsenseClient.trim() || undefined,
      adsenseSlot: adsenseSlot.trim() || undefined,
      adsenseFormat: adsenseFormat || 'auto',
      headline: headline.trim(),
      subtitle: subtitle.trim(),
      cta: cta.trim(),
      href: href.trim(),
      imageUrl,
      isActive,
      displayDuration,
      transition,
      transitionSpeed,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      createdAt: editAd?.createdAt ?? new Date().toISOString().split('T')[0],
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[5vh] sm:pt-[8vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div className="absolute inset-0 bg-background/80 backdrop-blur-xl" onClick={onClose} />

          <motion.div
            className="relative z-10 w-full max-w-lg mx-4 max-h-[85vh] bg-card border border-border/50 rounded-2xl overflow-hidden flex flex-col"
            initial={{ opacity: 0, y: -30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
                  {isEdit ? <Pencil className="w-4 h-4 text-primary" /> : <Plus className="w-4 h-4 text-primary" />}
                </div>
                <h2 className="font-display text-lg font-bold text-foreground">
                  {isEdit ? 'Edit Sponsored Content' : 'New Sponsored Content'}
                </h2>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted/50 transition-colors">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Form */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Ad Type & Placement */}
              <div className="space-y-3">
                <h3 className="text-xs tracking-[0.2em] uppercase text-muted-foreground flex items-center gap-2">
                  <Megaphone className="w-3.5 h-3.5" /> Type & Placement
                </h3>
                <div>
                  <Label className="text-xs text-muted-foreground">Ad Type</Label>
                  <Select value={adType} onValueChange={(v) => setAdType(v as AdType)}>
                    <SelectTrigger className="mt-1 bg-muted/30 border-border/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="custom">Custom (self-managed)</SelectItem>
                      <SelectItem value="adsense">Google AdSense</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Ad Slot</Label>
                    <Select value={slotId} onValueChange={setSlotId}>
                      <SelectTrigger className="mt-1 bg-muted/30 border-border/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {AD_SLOT_OPTIONS.map((s) => (
                          <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {adType === 'custom' && (
                    <div>
                      <Label className="text-xs text-muted-foreground">Layout</Label>
                      <Select value={layout} onValueChange={(v) => setLayout(v as AdLayout)}>
                        <SelectTrigger className="mt-1 bg-muted/30 border-border/50">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LAYOUT_OPTIONS.map((l) => (
                            <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <Switch checked={isActive} onCheckedChange={setIsActive} />
                  <Label className="text-xs text-muted-foreground">Active</Label>
                </div>
              </div>

              {/* Google AdSense fields */}
              {adType === 'adsense' && (
                <div className="space-y-3">
                  <h3 className="text-xs tracking-[0.2em] uppercase text-muted-foreground flex items-center gap-2">
                    📊 Google AdSense
                  </h3>
                  <div>
                    <Label className="text-xs text-muted-foreground">Publisher ID (ca-pub-…) *</Label>
                    <Input value={adsenseClient} onChange={(e) => setAdsenseClient(e.target.value)} placeholder="ca-pub-XXXXXXXXXXXXXXXX" className="mt-1 bg-muted/30 border-border/50" />
                    {errors.adsenseClient && <p className="text-[11px] text-destructive mt-1">{errors.adsenseClient}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">Ad Slot ID *</Label>
                      <Input value={adsenseSlot} onChange={(e) => setAdsenseSlot(e.target.value)} placeholder="1234567890" className="mt-1 bg-muted/30 border-border/50" />
                      {errors.adsenseSlot && <p className="text-[11px] text-destructive mt-1">{errors.adsenseSlot}</p>}
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Format</Label>
                      <Select value={adsenseFormat} onValueChange={setAdsenseFormat}>
                        <SelectTrigger className="mt-1 bg-muted/30 border-border/50">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="auto">Auto</SelectItem>
                          <SelectItem value="rectangle">Rectangle</SelectItem>
                          <SelectItem value="horizontal">Horizontal</SelectItem>
                          <SelectItem value="vertical">Vertical</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}

              {/* Copy (custom ads only) */}
              {adType === 'custom' && (
              <div className="space-y-3">
                <h3 className="text-xs tracking-[0.2em] uppercase text-muted-foreground flex items-center gap-2">
                  <Type className="w-3.5 h-3.5" /> Content
                </h3>
                <div>
                  <Label className="text-xs text-muted-foreground">Headline *</Label>
                  <Input value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="e.g. Elevate Your Practice" className="mt-1 bg-muted/30 border-border/50" maxLength={80} />
                  {errors.headline && <p className="text-[11px] text-destructive mt-1">{errors.headline}</p>}
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Subtitle *</Label>
                  <Textarea value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Brief description..." className="mt-1 bg-muted/30 border-border/50 min-h-[60px]" maxLength={200} />
                  {errors.subtitle && <p className="text-[11px] text-destructive mt-1">{errors.subtitle}</p>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">CTA Button *</Label>
                    <Input value={cta} onChange={(e) => setCta(e.target.value)} placeholder="Learn More" className="mt-1 bg-muted/30 border-border/50" maxLength={30} />
                    {errors.cta && <p className="text-[11px] text-destructive mt-1">{errors.cta}</p>}
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1"><Link className="w-3 h-3" /> URL</Label>
                    <Input value={href} onChange={(e) => setHref(e.target.value)} placeholder="https://..." className="mt-1 bg-muted/30 border-border/50" maxLength={500} />
                  </div>
                </div>
              </div>
              )}

              {/* Schedule & Duration */}
              <div className="space-y-3">
                <h3 className="text-xs tracking-[0.2em] uppercase text-muted-foreground flex items-center gap-2">
                  ⏱ Timing
                </h3>
                <div>
                  <Label className="text-xs text-muted-foreground">Display Duration (seconds)</Label>
                  <div className="flex items-center gap-3 mt-1">
                    <Input
                      type="number"
                      min={3}
                      max={60}
                      value={displayDuration}
                      onChange={(e) => setDisplayDuration(Math.max(3, Math.min(60, parseInt(e.target.value) || 8)))}
                      className="w-24 bg-muted/30 border-border/50"
                    />
                    <span className="text-xs text-muted-foreground">
                      How long this ad shows before rotating to the next (3–60s)
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Transition Effect</Label>
                    <Select value={transition} onValueChange={(v) => setTransition(v as AdTransition)}>
                      <SelectTrigger className="mt-1 bg-muted/30 border-border/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {AD_TRANSITION_OPTIONS.map((t) => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Speed</Label>
                    <Select value={transitionSpeed} onValueChange={(v) => setTransitionSpeed(v as AdTransitionSpeed)}>
                      <SelectTrigger className="mt-1 bg-muted/30 border-border/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {AD_TRANSITION_SPEED_OPTIONS.map((s) => (
                          <SelectItem key={s.value} value={s.value}>{s.label} ({s.seconds}s)</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Start Date</Label>
                    <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-1 bg-muted/30 border-border/50" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">End Date</Label>
                    <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="mt-1 bg-muted/30 border-border/50" />
                  </div>
                </div>
              </div>

              {/* Image (custom only) */}
              {adType === 'custom' && (
              <div className="space-y-3">
                <h3 className="text-xs tracking-[0.2em] uppercase text-muted-foreground flex items-center gap-2">
                  <ImageIcon className="w-3.5 h-3.5" /> Creative
                </h3>
                <SingleImageUpload label="Ad Image" value={imageUrl} onChange={setImageUrl} />
              </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-border/50 bg-muted/20">
              <button onClick={onClose} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Cancel
              </button>
              <motion.button
                onClick={handleSubmit}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {isEdit ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {isEdit ? 'Save Changes' : 'Create Ad'}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
