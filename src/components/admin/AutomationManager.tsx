import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, RefreshCw, ShieldCheck, Trash2, Play, Loader2, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import DiscoverySchedulePicker from "@/components/admin/DiscoverySchedulePicker";

type Settings = {
  enabled: boolean;
  moderation_required: boolean;
  max_per_run: number;
  sources: string[];
};

type Run = {
  id: string;
  started_at: string;
  finished_at: string | null;
  status: string;
  trigger: string;
  events_found: number;
  jobs_found: number;
  events_published: number;
  jobs_published: number;
  events_queued: number;
  jobs_queued: number;
  error: string | null;
};

type Item = {
  id: string;
  title: string;
  status: string;
  confidence: number | null;
  source_url: string | null;
  created_at: string;
  // Event-only
  start_date?: string | null;
  city?: string | null;
  country?: string | null;
  category?: string | null;
  // Job-only
  company?: string | null;
  job_type?: string | null;
};

const AutomationManager = () => {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [runs, setRuns] = useState<Run[]>([]);
  const [events, setEvents] = useState<Item[]>([]);
  const [jobs, setJobs] = useState<Item[]>([]);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sourcesText, setSourcesText] = useState("");

  const load = async () => {
    const [{ data: s }, { data: r }, { data: e }, { data: j }] = await Promise.all([
      supabase.from("automation_settings").select("*").eq("id", 1).single(),
      supabase.from("automation_runs").select("*").order("started_at", { ascending: false }).limit(10),
      supabase.from("discovered_events").select("*").order("created_at", { ascending: false }).limit(50),
      supabase.from("discovered_jobs").select("*").order("created_at", { ascending: false }).limit(50),
    ]);
    if (s) {
      setSettings(s as any);
      setSourcesText((s.sources as string[] ?? []).join("\n"));
    }
    if (r) setRuns(r as any);
    if (e) setEvents(e as any);
    if (j) setJobs(j as any);
  };

  useEffect(() => { load(); }, []);

  const runNow = async () => {
    setRunning(true);
    try {
      const { data, error } = await supabase.functions.invoke("auto-discover", {
        body: { trigger: "manual" },
      });
      if (error) throw error;
      toast({ title: "Discovery run complete", description: `Found ${data?.events_found ?? 0} events and ${data?.jobs_found ?? 0} jobs.` });
      await load();
    } catch (err: any) {
      toast({ title: "Run failed", description: err?.message ?? "Unknown error", variant: "destructive" });
    } finally {
      setRunning(false);
    }
  };

  const saveSettings = async (patch: Partial<Settings>) => {
    if (!settings) return;
    setSaving(true);
    const next = { ...settings, ...patch };
    setSettings(next);
    const { error } = await supabase
      .from("automation_settings")
      .update(patch as any)
      .eq("id", 1);
    setSaving(false);
    if (error) toast({ title: "Save failed", description: error.message, variant: "destructive" });
  };

  const saveSources = async () => {
    const list = sourcesText.split("\n").map((s) => s.trim()).filter(Boolean);
    await saveSettings({ sources: list });
    toast({ title: "Sources saved", description: `${list.length} URLs.` });
  };

  const removeItem = async (kind: "event" | "job", id: string) => {
    const table = kind === "event" ? "discovered_events" : "discovered_jobs";
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
      return;
    }
    if (kind === "event") setEvents((prev) => prev.filter((x) => x.id !== id));
    else setJobs((prev) => prev.filter((x) => x.id !== id));
  };

  const setStatus = async (kind: "event" | "job", id: string, status: string) => {
    const table = kind === "event" ? "discovered_events" : "discovered_jobs";
    const { error } = await supabase.from(table).update({ status }).eq("id", id);
    if (error) return toast({ title: "Update failed", description: error.message, variant: "destructive" });
    if (kind === "event") setEvents((prev) => prev.map((x) => x.id === id ? { ...x, status } : x));
    else setJobs((prev) => prev.map((x) => x.id === id ? { ...x, status } : x));
  };

  if (!settings) {
    return (
      <section className="glass glass-card rounded-2xl p-6 mb-8">
        <Loader2 className="w-5 h-5 animate-spin" />
      </section>
    );
  }

  return (
    <section className="glass glass-card rounded-2xl p-6 mb-8">
      <header className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-primary" />
          <h2 className="font-display text-2xl">AI Automation</h2>
          <Badge variant={settings.enabled ? "default" : "secondary"}>
            {settings.enabled ? "Active" : "Paused"}
          </Badge>
          {settings.moderation_required && (
            <Badge variant="outline"><ShieldCheck className="w-3 h-3 mr-1" />Moderation on</Badge>
          )}
        </div>
        <Button onClick={runNow} disabled={running} size="sm">
          {running ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
          Run discovery now
        </Button>
      </header>

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <label className="flex items-center justify-between glass rounded-xl p-4">
          <div>
            <div className="font-medium">Automation enabled</div>
            <p className="text-xs text-muted-foreground">Runs on the schedule set below.</p>
          </div>
          <Switch checked={settings.enabled} onCheckedChange={(v) => saveSettings({ enabled: v })} disabled={saving} />
        </label>
        <label className="flex items-center justify-between glass rounded-xl p-4">
          <div>
            <div className="font-medium">Require moderation</div>
            <p className="text-xs text-muted-foreground">New items land as queued instead of going live.</p>
          </div>
          <Switch checked={settings.moderation_required} onCheckedChange={(v) => saveSettings({ moderation_required: v })} disabled={saving} />
        </label>
        <label className="glass rounded-xl p-4 flex flex-col gap-2">
          <span className="font-medium">Max items per run</span>
          <Input
            type="number"
            min={1}
            max={50}
            value={settings.max_per_run}
            onChange={(e) => saveSettings({ max_per_run: parseInt(e.target.value) || 17 })}
          />
        </label>
        <div className="md:col-span-3">
          <DiscoverySchedulePicker />
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-medium">Trusted sources to scrape (one URL per line)</h3>
          <Button onClick={saveSources} size="sm" variant="outline">Save sources</Button>
        </div>
        <Textarea
          rows={5}
          value={sourcesText}
          onChange={(e) => setSourcesText(e.target.value)}
          placeholder="https://www.ada.org/events"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div>
          <h3 className="font-medium mb-2 flex items-center gap-2">
            <RefreshCw className="w-4 h-4" /> Recent runs
          </h3>
          <div className="space-y-2 max-h-72 overflow-auto">
            {runs.length === 0 && <p className="text-sm text-muted-foreground">No runs yet.</p>}
            {runs.map((r) => (
              <div key={r.id} className="glass rounded-lg p-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{new Date(r.started_at).toLocaleString()}</span>
                  <Badge variant={r.status === "success" ? "default" : r.status === "error" ? "destructive" : "secondary"}>
                    {r.status}
                  </Badge>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {r.trigger} · {r.events_published}/{r.events_found} events · {r.jobs_published}/{r.jobs_found} jobs
                  {(r.events_queued + r.jobs_queued) > 0 && ` · ${r.events_queued + r.jobs_queued} queued`}
                </div>
                {r.error && <div className="text-xs text-destructive mt-1">{r.error}</div>}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-2">Discovered events</h3>
          <ItemList items={events} kind="event" onDelete={removeItem} onStatus={setStatus} />
          <h3 className="font-medium mt-4 mb-2">Discovered jobs</h3>
          <ItemList items={jobs} kind="job" onDelete={removeItem} onStatus={setStatus} />
        </div>
      </div>
    </section>
  );
};

const ItemList = ({
  items,
  kind,
  onDelete,
  onStatus,
}: {
  items: Item[];
  kind: "event" | "job";
  onDelete: (k: "event" | "job", id: string) => void;
  onStatus: (k: "event" | "job", id: string, s: string) => void;
}) => (
  <div className="space-y-2 max-h-60 overflow-auto">
    {items.length === 0 && <p className="text-sm text-muted-foreground">Nothing yet.</p>}
    {items.map((it) => (
      <motion.div
        key={it.id}
        layout
        className="glass rounded-lg p-3 text-sm flex items-start justify-between gap-2"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium truncate">{it.title}</span>
            <Badge variant={it.status === "published" ? "default" : it.status === "queued" ? "secondary" : "outline"}>
              {it.status}
            </Badge>
            {it.confidence !== null && it.confidence !== undefined && (
              <span className="text-xs text-muted-foreground">conf {Math.round((it.confidence ?? 0) * 100)}%</span>
            )}
          </div>
          <div className="text-xs text-muted-foreground truncate">
            {kind === "event"
              ? [it.start_date, it.city, it.country, it.category].filter(Boolean).join(" · ")
              : [it.company, it.job_type].filter(Boolean).join(" · ")}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {it.source_url && (
            <a href={it.source_url} target="_blank" rel="noopener noreferrer" className="p-1 hover:text-primary">
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          {it.status !== "published" ? (
            <Button size="sm" variant="ghost" onClick={() => onStatus(kind, it.id, "published")}>Publish</Button>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => onStatus(kind, it.id, "queued")}>Queue</Button>
          )}
          <Button size="icon" variant="ghost" onClick={() => onDelete(kind, it.id)}>
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </motion.div>
    ))}
  </div>
);

export default AutomationManager;
