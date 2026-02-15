import { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Facebook, BarChart3, Save, ExternalLink } from 'lucide-react';
import { getTrackingConfig, saveTrackingConfig, TrackingConfig } from '@/components/TrackingPixels';
import { toast } from '@/hooks/use-toast';

export default function TrackingPixelsManager() {
  const [config, setConfig] = useState<TrackingConfig>(getTrackingConfig);

  const handleSave = () => {
    saveTrackingConfig(config);
    toast({ title: 'Tracking pixels saved', description: 'Changes will take effect on the next page load.' });
  };

  const fields: {
    key: keyof TrackingConfig;
    label: string;
    placeholder: string;
    icon: React.ReactNode;
    color: string;
    helpUrl: string;
    helpLabel: string;
  }[] = [
    {
      key: 'facebookPixelId',
      label: 'Facebook Pixel ID',
      placeholder: 'e.g. 123456789012345',
      icon: <Facebook className="w-4 h-4" />,
      color: 'hsl(221 44% 41%)',
      helpUrl: 'https://business.facebook.com/events_manager2/list/pixel/',
      helpLabel: 'Get Pixel ID from Meta Events Manager',
    },
    {
      key: 'tiktokPixelId',
      label: 'TikTok Pixel ID',
      placeholder: 'e.g. CXXXXXXXXXXXXXXX',
      icon: <Activity className="w-4 h-4" />,
      color: 'hsl(348 83% 47%)',
      helpUrl: 'https://ads.tiktok.com/help/article/get-started-pixel',
      helpLabel: 'Get Pixel ID from TikTok Ads Manager',
    },
    {
      key: 'googleAnalyticsId',
      label: 'Google Analytics Measurement ID',
      placeholder: 'e.g. G-XXXXXXXXXX',
      icon: <BarChart3 className="w-4 h-4" />,
      color: 'hsl(45 93% 47%)',
      helpUrl: 'https://support.google.com/analytics/answer/9539598',
      helpLabel: 'Find your Measurement ID in GA4',
    },
  ];

  return (
    <div className="glass rounded-2xl border border-border/50 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-xl bg-primary/10">
          <BarChart3 className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">Tracking & Analytics</h2>
          <p className="text-xs text-muted-foreground">Connect Facebook Pixel, TikTok Pixel, and Google Analytics</p>
        </div>
      </div>

      <div className="space-y-5">
        {fields.map((f) => (
          <div key={f.key} className="space-y-2">
            <div className="flex items-center gap-2">
              <span style={{ color: f.color }}>{f.icon}</span>
              <label className="text-sm font-medium text-foreground">{f.label}</label>
              {config[f.key] && (
                <span className="ml-auto text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-accent/15 text-accent">
                  Active
                </span>
              )}
            </div>
            <input
              type="text"
              value={config[f.key]}
              onChange={(e) => setConfig((prev) => ({ ...prev, [f.key]: e.target.value.trim() }))}
              placeholder={f.placeholder}
              className="w-full px-4 py-2.5 rounded-xl bg-muted/30 border border-border/50 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            />
            <a
              href={f.helpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              {f.helpLabel}
            </a>
          </div>
        ))}
      </div>

      <motion.button
        onClick={handleSave}
        className="mt-6 w-full flex items-center justify-center gap-2 py-3 rounded-full bg-primary text-primary-foreground text-sm font-semibold"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Save className="w-4 h-4" />
        Save Tracking Settings
      </motion.button>
    </div>
  );
}
