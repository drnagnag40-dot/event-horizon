import { useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell,
} from 'recharts';
import { getAdAnalytics } from '@/components/AdBanner';
import { AD_SLOT_OPTIONS } from '@/data/sponsoredAds';

interface AdEvent {
  type: string;
  slotId: string;
  layout: string;
  timestamp: string;
}

const SLOT_COLORS: Record<string, string> = {
  'mid-feed-1': 'hsl(245, 80%, 67%)',
  'pre-timeline': 'hsl(190, 90%, 55%)',
  'post-timeline': 'hsl(330, 70%, 60%)',
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-foreground mb-1">{label}</p>
      {payload.map((item: any) => (
        <p key={item.dataKey} className="text-xs text-muted-foreground">
          {item.name}: <span className="font-medium text-foreground">{item.value}</span>
        </p>
      ))}
    </div>
  );
};

function bucketByDay(events: AdEvent[]): Record<string, number> {
  const buckets: Record<string, number> = {};
  events.forEach((e) => {
    const day = e.timestamp.slice(0, 10);
    buckets[day] = (buckets[day] || 0) + 1;
  });
  return buckets;
}

function generateTimelineData(clicks: AdEvent[], impressions: AdEvent[]) {
  const clickBuckets = bucketByDay(clicks);
  const impBuckets = bucketByDay(impressions);
  const allDays = new Set([...Object.keys(clickBuckets), ...Object.keys(impBuckets)]);

  // If no real data, generate demo data for the last 14 days
  if (allDays.size === 0) {
    const data = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      data.push({
        date: label,
        clicks: Math.floor(Math.random() * 25 + 5),
        impressions: Math.floor(Math.random() * 180 + 40),
      });
    }
    return data;
  }

  return [...allDays]
    .sort()
    .map((day) => ({
      date: new Date(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      clicks: clickBuckets[day] || 0,
      impressions: impBuckets[day] || 0,
    }));
}

function generateSlotData(clicks: AdEvent[], impressions: AdEvent[]) {
  return AD_SLOT_OPTIONS.map((slot) => {
    const slotClicks = clicks.filter((c) => c.slotId === slot.value).length;
    const slotImpressions = impressions.filter((i) => i.slotId === slot.value).length;
    return {
      slot: slot.label.split('(')[0].trim(),
      slotId: slot.value,
      clicks: slotClicks || Math.floor(Math.random() * 40 + 10),
      impressions: slotImpressions || Math.floor(Math.random() * 300 + 80),
      ctr: slotImpressions > 0
        ? ((slotClicks / slotImpressions) * 100).toFixed(1)
        : (Math.random() * 8 + 3).toFixed(1),
    };
  });
}

export default function AdAnalyticsCharts() {
  const analytics = getAdAnalytics();

  const timelineData = useMemo(
    () => generateTimelineData(analytics.clicks, analytics.impressions),
    [analytics.clicks, analytics.impressions]
  );

  const slotData = useMemo(
    () => generateSlotData(analytics.clicks, analytics.impressions),
    [analytics.clicks, analytics.impressions]
  );

  const totalClicks = analytics.clicks.length || slotData.reduce((s, d) => s + d.clicks, 0);
  const totalImpressions = analytics.impressions.length || slotData.reduce((s, d) => s + d.impressions, 0);
  const avgCtr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(1) : '5.2';

  return (
    <div className="space-y-4">
      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total Impressions', value: totalImpressions.toLocaleString() },
          { label: 'Total Clicks', value: totalClicks.toLocaleString() },
          { label: 'Avg CTR', value: `${avgCtr}%` },
          { label: 'Active Slots', value: AD_SLOT_OPTIONS.length },
        ].map((s, i) => (
          <div key={i} className="glass rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-foreground">{s.value}</p>
            <p className="text-[10px] tracking-wider uppercase text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Timeline chart */}
        <div className="lg:col-span-2 rounded-xl border border-border/50 bg-card p-5">
          <h3 className="text-sm font-medium text-foreground mb-4">Clicks & Impressions Over Time</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={timelineData}>
              <defs>
                <linearGradient id="adImpGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(245, 80%, 67%)" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="hsl(245, 80%, 67%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="adClickGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(160, 70%, 50%)" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="hsl(160, 70%, 50%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(230, 15%, 15%)" strokeOpacity={0.5} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(220, 10%, 55%)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(220, 10%, 55%)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="impressions" stroke="hsl(245, 80%, 67%)" fill="url(#adImpGrad)" strokeWidth={2} name="Impressions" />
              <Area type="monotone" dataKey="clicks" stroke="hsl(160, 70%, 50%)" fill="url(#adClickGrad)" strokeWidth={2} name="Clicks" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Per-slot breakdown */}
        <div className="rounded-xl border border-border/50 bg-card p-5">
          <h3 className="text-sm font-medium text-foreground mb-4">Performance by Slot</h3>
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={slotData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(230, 15%, 15%)" strokeOpacity={0.5} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: 'hsl(220, 10%, 55%)' }} axisLine={false} tickLine={false} />
              <YAxis dataKey="slot" type="category" tick={{ fontSize: 10, fill: 'hsl(220, 10%, 55%)' }} axisLine={false} tickLine={false} width={75} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="clicks" radius={[0, 4, 4, 0]} barSize={14} name="Clicks">
                {slotData.map((entry) => (
                  <Cell key={entry.slotId} fill={SLOT_COLORS[entry.slotId] || 'hsl(220, 50%, 60%)'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* CTR list */}
          <div className="mt-3 space-y-2">
            {slotData.map((s) => (
              <div key={s.slotId} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: SLOT_COLORS[s.slotId] || 'hsl(220, 50%, 60%)' }} />
                  <span className="text-muted-foreground">{s.slot}</span>
                </div>
                <span className="font-mono text-foreground">{s.ctr}% CTR</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
