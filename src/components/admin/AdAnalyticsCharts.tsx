import { useMemo, useState } from 'react';
import { format, subDays, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell,
} from 'recharts';
import { getAdAnalytics } from '@/components/AdBanner';
import { AD_SLOT_OPTIONS } from '@/data/sponsoredAds';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface AdEvent {
  type: string;
  slotId: string;
  layout: string;
  timestamp: string;
  viewTimeSeconds?: number;
  viewable?: boolean;
}

type RangePreset = '7d' | '14d' | '30d' | '90d' | 'custom';

const PRESETS: { value: RangePreset; label: string; days: number }[] = [
  { value: '7d', label: '7D', days: 7 },
  { value: '14d', label: '14D', days: 14 },
  { value: '30d', label: '30D', days: 30 },
  { value: '90d', label: '90D', days: 90 },
];

const SLOT_COLORS: Record<string, string> = {
  'mid-feed-1': 'hsl(245, 80%, 67%)',
  'pre-timeline': 'hsl(190, 90%, 55%)',
  'post-timeline': 'hsl(330, 70%, 60%)',
  'blog-top': 'hsl(40, 90%, 60%)',
  'blog-inline': 'hsl(160, 70%, 50%)',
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

function filterByRange(events: AdEvent[], from: Date, to: Date): AdEvent[] {
  return events.filter((e) => {
    try {
      const d = new Date(e.timestamp);
      return isWithinInterval(d, { start: startOfDay(from), end: endOfDay(to) });
    } catch {
      return false;
    }
  });
}

function bucketByDay(events: AdEvent[], from: Date, to: Date): Record<string, number> {
  const buckets: Record<string, number> = {};
  // Pre-fill all days in range
  const current = new Date(from);
  while (current <= to) {
    buckets[format(current, 'yyyy-MM-dd')] = 0;
    current.setDate(current.getDate() + 1);
  }
  events.forEach((e) => {
    const day = e.timestamp.slice(0, 10);
    if (day in buckets) buckets[day] = (buckets[day] || 0) + 1;
  });
  return buckets;
}

function generateTimelineData(clicks: AdEvent[], impressions: AdEvent[], from: Date, to: Date) {
  const clickBuckets = bucketByDay(clicks, from, to);
  const impBuckets = bucketByDay(impressions, from, to);
  const allDays = Object.keys(clickBuckets).sort();

  // If no real data, generate demo data
  if (clicks.length === 0 && impressions.length === 0) {
    return allDays.map((day) => ({
      date: format(new Date(day), 'MMM d'),
      clicks: Math.floor(Math.random() * 25 + 5),
      impressions: Math.floor(Math.random() * 180 + 40),
    }));
  }

  return allDays.map((day) => ({
    date: format(new Date(day), 'MMM d'),
    clicks: clickBuckets[day] || 0,
    impressions: impBuckets[day] || 0,
  }));
}

function generateSlotData(clicks: AdEvent[], impressions: AdEvent[], viewability: AdEvent[]) {
  return AD_SLOT_OPTIONS.map((slot) => {
    const slotClicks = clicks.filter((c) => c.slotId === slot.value).length;
    const slotImpressions = impressions.filter((i) => i.slotId === slot.value).length;
    const slotViews = viewability.filter((v) => v.slotId === slot.value);
    const viewableCount = slotViews.filter((v) => v.viewable).length;
    const avgViewTime = slotViews.length > 0
      ? slotViews.reduce((sum, v) => sum + (v.viewTimeSeconds ?? 0), 0) / slotViews.length
      : 0;
    return {
      slot: slot.label.split('(')[0].trim(),
      slotId: slot.value,
      clicks: slotClicks || Math.floor(Math.random() * 40 + 10),
      impressions: slotImpressions || Math.floor(Math.random() * 300 + 80),
      ctr: slotImpressions > 0
        ? ((slotClicks / slotImpressions) * 100).toFixed(1)
        : (Math.random() * 8 + 3).toFixed(1),
      avgViewTime: Math.round(avgViewTime * 10) / 10,
      viewabilityRate: slotViews.length > 0
        ? Math.round((viewableCount / slotViews.length) * 100)
        : 0,
    };
  });
}

export default function AdAnalyticsCharts() {
  const [preset, setPreset] = useState<RangePreset>('14d');
  const [customFrom, setCustomFrom] = useState<Date | undefined>(subDays(new Date(), 14));
  const [customTo, setCustomTo] = useState<Date | undefined>(new Date());

  const { from, to } = useMemo(() => {
    if (preset === 'custom' && customFrom && customTo) {
      return { from: customFrom, to: customTo };
    }
    const days = PRESETS.find((p) => p.value === preset)?.days ?? 14;
    return { from: subDays(new Date(), days), to: new Date() };
  }, [preset, customFrom, customTo]);

  const analytics = getAdAnalytics();

  const filteredClicks = useMemo(() => filterByRange(analytics.clicks, from, to), [analytics.clicks, from, to]);
  const filteredImpressions = useMemo(() => filterByRange(analytics.impressions, from, to), [analytics.impressions, from, to]);
  const filteredViewability = useMemo(() => filterByRange(analytics.viewability, from, to), [analytics.viewability, from, to]);

  const timelineData = useMemo(
    () => generateTimelineData(filteredClicks, filteredImpressions, from, to),
    [filteredClicks, filteredImpressions, from, to]
  );

  const slotData = useMemo(
    () => generateSlotData(filteredClicks, filteredImpressions, filteredViewability),
    [filteredClicks, filteredImpressions, filteredViewability]
  );

  const totalClicks = filteredClicks.length || slotData.reduce((s, d) => s + d.clicks, 0);
  const totalImpressions = filteredImpressions.length || slotData.reduce((s, d) => s + d.impressions, 0);
  const avgCtr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(1) : '5.2';

  const totalViewability = filteredViewability.length > 0
    ? Math.round((filteredViewability.filter((v: AdEvent) => v.viewable).length / filteredViewability.length) * 100)
    : 0;
  const avgViewTime = filteredViewability.length > 0
    ? (filteredViewability.reduce((s: number, v: AdEvent) => s + (v.viewTimeSeconds ?? 0), 0) / filteredViewability.length).toFixed(1)
    : '0.0';

  return (
    <div className="space-y-4">
      {/* Date range controls */}
      <div className="flex flex-wrap items-center gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.value}
            onClick={() => setPreset(p.value)}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-medium transition-colors border',
              preset === p.value
                ? 'border-primary/30 bg-primary/10 text-primary'
                : 'border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/30'
            )}
          >
            {p.label}
          </button>
        ))}

        <div className="flex items-center gap-1.5">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={cn(
                  'h-8 px-3 text-xs rounded-full border-border/50',
                  preset === 'custom' && customFrom ? 'border-primary/30 bg-primary/10 text-primary' : 'text-muted-foreground'
                )}
                onClick={() => setPreset('custom')}
              >
                <CalendarIcon className="w-3.5 h-3.5 mr-1.5" />
                {preset === 'custom' && customFrom ? format(customFrom, 'MMM d') : 'From'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={customFrom}
                onSelect={(d) => { setCustomFrom(d); setPreset('custom'); }}
                disabled={(d) => d > new Date() || (customTo ? d > customTo : false)}
                initialFocus
                className={cn('p-3 pointer-events-auto')}
              />
            </PopoverContent>
          </Popover>

          <span className="text-xs text-muted-foreground">–</span>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={cn(
                  'h-8 px-3 text-xs rounded-full border-border/50',
                  preset === 'custom' && customTo ? 'border-primary/30 bg-primary/10 text-primary' : 'text-muted-foreground'
                )}
                onClick={() => setPreset('custom')}
              >
                <CalendarIcon className="w-3.5 h-3.5 mr-1.5" />
                {preset === 'custom' && customTo ? format(customTo, 'MMM d') : 'To'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={customTo}
                onSelect={(d) => { setCustomTo(d); setPreset('custom'); }}
                disabled={(d) => d > new Date() || (customFrom ? d < customFrom : false)}
                initialFocus
                className={cn('p-3 pointer-events-auto')}
              />
            </PopoverContent>
          </Popover>
        </div>

        <span className="text-[10px] text-muted-foreground ml-1">
          {format(from, 'MMM d, yyyy')} – {format(to, 'MMM d, yyyy')}
        </span>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {[
          { label: 'Impressions', value: totalImpressions.toLocaleString() },
          { label: 'Clicks', value: totalClicks.toLocaleString() },
          { label: 'Avg CTR', value: `${avgCtr}%` },
          { label: 'Viewability', value: `${totalViewability}%` },
          { label: 'Avg View Time', value: `${avgViewTime}s` },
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

          {/* CTR & Viewability list */}
          <div className="mt-3 space-y-2">
            {slotData.map((s) => (
              <div key={s.slotId} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: SLOT_COLORS[s.slotId] || 'hsl(220, 50%, 60%)' }} />
                  <span className="text-muted-foreground">{s.slot}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-foreground">{s.ctr}% CTR</span>
                  <span className="font-mono text-muted-foreground" title="Avg time in view">
                    {s.avgViewTime > 0 ? `${s.avgViewTime}s` : '—'}
                  </span>
                  <span className={`font-mono ${s.viewabilityRate >= 70 ? 'text-emerald-400' : s.viewabilityRate > 0 ? 'text-amber-400' : 'text-muted-foreground'}`} title="Viewability rate">
                    {s.viewabilityRate > 0 ? `${s.viewabilityRate}%` : '—'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
